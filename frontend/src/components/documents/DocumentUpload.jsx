
import { useRef, useState } from "react";
import { UploadCloud, FileText, X, CheckCircle2 } from "lucide-react";
import Button from "../ui/Button";
import "./DocumentUpload.css";

const DocumentUpload = ({ onUpload, onClose }) => {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const handleFile = (selectedFile) => {
    setError("");

    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const fileName = selectedFile.name.toLowerCase();

    const hasAllowedExtension = allowedExtensions.some((extension) =>
      fileName.endsWith(extension)
    );

    const hasAllowedType =
      !selectedFile.type || allowedTypes.includes(selectedFile.type);

    if (!hasAllowedExtension || !hasAllowedType) {
      setFile(null);
      setError("Please select a valid PDF, DOC or DOCX file.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    if (selectedFile.size === 0) {
      setFile(null);
      setError("The selected file is empty.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setFile(null);
      setError("File size must not exceed 10 MB.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setFile(selectedFile);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a document first.");
      return;
    }

    onUpload?.(file);
  };

  const formatSize = (size) => {
    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <form className="pf-document-upload" onSubmit={handleSubmit}>
      <div
        className={`pf-document-upload__dropzone ${
          dragging ? "is-dragging" : ""
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          hidden
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {!file ? (
          <>
            <div className="pf-document-upload__icon">
              <UploadCloud size={25} />
            </div>

            <h3>Drop your document here</h3>
            <p>or select a file from your device</p>

            <Button
              type="button"
              variant="secondary"
              size="small"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse files
            </Button>

            <span className="pf-document-upload__hint">
              PDF, DOC or DOCX · Maximum 10 MB
            </span>
          </>
        ) : (
          <div className="pf-document-upload__selected">
            <div className="pf-document-upload__file-icon">
              <FileText size={22} />
            </div>

            <div className="pf-document-upload__file-info">
              <strong>{file.name}</strong>
              <span>{formatSize(file.size)}</span>
            </div>

            <CheckCircle2
              className="pf-document-upload__success"
              size={19}
            />

            <button
              type="button"
              className="pf-document-upload__remove"
              onClick={() => {
                setFile(null);
                setError("");

                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              aria-label="Remove selected file"
            >
              <X size={17} />
            </button>
          </div>
        )}
      </div>

      {error && (
        <p className="pf-document-upload__error" role="alert">
          {error}
        </p>
      )}

      <div className="pf-document-upload__actions">
        {onClose && (
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>
        )}

        <Button type="submit" disabled={!file}>
          <UploadCloud size={16} />
          Continue
        </Button>
      </div>
    </form>
  );
};

export default DocumentUpload;
