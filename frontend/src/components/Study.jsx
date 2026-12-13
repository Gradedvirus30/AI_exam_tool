import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { findRelevantNotes } from '../pdfNotes';

const modes = {
  ask: { title: 'Ask Questions', placeholder: 'Ask about your notes', button: 'Ask', filename: 'answer' },
  summary: { title: 'Summary', filename: 'summary' },
  revision: { title: 'Revision', filename: 'revision' },
  quiz: { title: 'Quiz', button: '🎯 Generate Quiz', filename: 'quiz' },
  flashcards: { title: 'Flashcards', filename: 'flashcards' },
};

export default function Study({ mode, notes }) {
  const { title, placeholder = 'Enter topic', button = 'Generate', filename } = modes[mode];
  const [prompt, setPrompt] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const answerMarker = mode === 'quiz' ? /^\s*(?:#{1,6}\s+)?\*{0,2}ANSWERS\s*:\*{0,2}\s*$/im.exec(text) : null;
  const displayedText = answerMarker ? text.slice(0, answerMarker.index).trim() : text;
  const answers = answerMarker ? text.slice(answerMarker.index + answerMarker[0].length).trim() : '';

  async function generate(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          prompt: prompt.trim(),
          context: findRelevantNotes(notes.chunks, prompt),
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || typeof result?.text !== 'string') {
        throw new Error(result?.error || 'The study service is unavailable. Try again shortly.');
      }
      setText(result.text);
      setShowAnswers(false);
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="card">
      <h3>{title}</h3>
      {!notes && <p>Upload a PDF before generating study materials.</p>}
      <form onSubmit={generate}>
        <input
          aria-label={placeholder}
          type="text"
          placeholder={placeholder}
          maxLength={1000}
          value={prompt}
          onChange={event => setPrompt(event.target.value)}
        />
        <button disabled={!notes || !prompt.trim() || loading}>{loading ? 'Generating…' : button}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {text && (
        <>
          <div className="response"><ReactMarkdown>{displayedText}</ReactMarkdown></div>
          {answers && (
            <>
              <button type="button" onClick={() => setShowAnswers(!showAnswers)}>
                {showAnswers ? 'Hide Answers' : 'Show Answers'}
              </button>
              {showAnswers && <div className="response"><ReactMarkdown>{answers}</ReactMarkdown></div>}
            </>
          )}
          <button type="button" onClick={download}>⬇ Download</button>
        </>
      )}
    </div>
  );
}
