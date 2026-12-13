const CHUNK_LENGTH = 800;
const CHUNK_OVERLAP = 100;

export async function extractPdfNotes(file) {
  const [{ getDocument, GlobalWorkerOptions }, { default: workerUrl }] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  GlobalWorkerOptions.workerSrc = workerUrl;
  const task = getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });

  try {
    const pdf = await task.promise;
    const chunks = [];
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number += 1) {
      const page = await pdf.getPage(number);
      const { items } = await page.getTextContent();
      const text = items.map(item => item.str ?? '').join(' ').replace(/\s+/g, ' ').trim();
      pages.push({ number, text });
      let start = 0;
      while (start < text.length) {
        const limit = start + CHUNK_LENGTH;
        const lastSpace = text.lastIndexOf(' ', limit);
        const end = limit >= text.length || lastSpace < start + CHUNK_LENGTH / 2
          ? Math.min(limit, text.length)
          : lastSpace;
        chunks.push(text.slice(start, end));
        if (end === text.length) break;
        const overlapBoundary = text.indexOf(' ', end - CHUNK_OVERLAP);
        start = overlapBoundary < end && overlapBoundary >= 0 ? overlapBoundary + 1 : end - CHUNK_OVERLAP;
      }
      page.cleanup();
    }
    return { chunks, pages };
  } finally {
    await task.destroy();
  }
}

const stopWords = new Set('a an and are about can could do explain for from how i in is it of on or please summarize tell the to was what when where which who why with would'.split(' '));

function terms(text) {
  return new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter(word => !stopWords.has(word)));
}

export function findRelevantNotes(chunks, prompt) {
  const keywords = [...terms(prompt)];
  return chunks.map(chunk => {
    const words = terms(chunk);
    const score = keywords.filter(word => words.has(word)).length;
    return { chunk, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ chunk }) => chunk)
    .join('\n\n');
}
