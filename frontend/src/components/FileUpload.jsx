import { useState, useRef } from 'react';
import { validateResumeFile } from '../utils/helpers';

/**
 * Drag-and-drop file upload zone for PDF/DOCX files.
 * @param {function} onFile   Called with the selected File object
 * @param {boolean}  loading  Show loading state
 */
export default function FileUpload({ onFile, loading = false }) {
  const [dragOver, setDragOver] = useState(false);
  const [selected, setSelected] = useState(null);
  const [error, setError]       = useState('');
  const inputRef = useRef(null);

  const handleFile = (file) => {
    const err = validateResumeFile(file);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setSelected(file);
    onFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  return (
    <div>
      <div
        id="resume-file-dropzone"
        className={`file-upload-zone${dragOver ? ' drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => !loading && inputRef.current?.click()}
        style={{ opacity: loading ? 0.7 : 1 }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={onInputChange}
          style={{ display: 'none' }}
          id="resume-file-input"
        />

        {loading ? (
          <>
            <span className="spinner spinner-dark" style={{ width: 36, height: 36, borderWidth: 3 }} />
            <p className="file-upload-title">Processing your resume…</p>
            <p className="file-upload-sub">Extracting text, please wait</p>
          </>
        ) : selected ? (
          <>
            <span className="file-upload-icon">✅</span>
            <p className="file-upload-title" style={{ color: 'var(--color-success)' }}>
              {selected.name}
            </p>
            <p className="file-upload-sub">
              {(selected.size / 1024).toFixed(0)} KB — Click to change file
            </p>
          </>
        ) : (
          <>
            <span className="file-upload-icon">📄</span>
            <p className="file-upload-title">Drop your resume here</p>
            <p className="file-upload-sub">or click to browse — PDF or DOCX, max 5MB</p>
          </>
        )}
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginTop: '10px' }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
