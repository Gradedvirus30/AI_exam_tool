import { useState } from 'react';
import { extractPdfNotes } from '../pdfNotes';

export default function Upload({ notes, onLoad }) {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function readNotes(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const { chunks, pages } = await extractPdfNotes(file);
      if (chunks.length === 0) {
        setMessage('No readable text found. Try a PDF with selectable text.');
        return;
      }
      onLoad({ name: file.name, chunks, pages });
      setMessage('PDF ready. Pick a study mode to continue.');
    } catch {
      setMessage('Could not read this PDF. Try an unlocked PDF with selectable text.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h3>Upload Notes</h3>
      <form onSubmit={readNotes}>
        <input
          aria-label="Choose a PDF"
          type="file"
          accept=".pdf,application/pdf"
          disabled={loading}
          onChange={event => {
            setFile(event.target.files[0] ?? null);
            setMessage('');
          }}
        />
        <button disabled={!file || loading}>{loading ? 'Reading PDF…' : '📤 Upload'}</button>
      </form>
      {notes && <p>📄 Current PDF: <b>{notes.name}</b></p>}
      <p role="status">{message}</p>
    </div>
  );
}
