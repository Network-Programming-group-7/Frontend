import React, { useState } from "react";
import { apiService } from "../services/api.service";
import { FaDownload, FaFileAlt, FaPrint, FaFileDownload } from "react-icons/fa";

const TranscriptPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [transcript, setTranscript] = useState<string>("");
  const [showPreview, setShowPreview] = useState(false);

  const handleDownload = async () => {
    try {
      setLoading(true);
      setError("");

      const transcriptData = await apiService.downloadTranscript();
      setTranscript(transcriptData);
      setShowPreview(true);
    } catch (err) {
      console.error("Error downloading transcript:", err);
      setError(
        err instanceof Error ? err.message : "Failed to download transcript"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToFile = () => {
    if (!transcript) return;

    // Create blob and download
    const blob = new Blob([transcript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Transcript_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!transcript) return;

    const printWindow = window.open("", "", "height=600,width=800");
    if (printWindow) {
      printWindow.document.write(
        "<html><head><title>Academic Transcript</title>"
      );
      printWindow.document.write(
        "<style>body { font-family: monospace; white-space: pre-wrap; padding: 20px; }</style>"
      );
      printWindow.document.write("</head><body>");
      printWindow.document.write(transcript);
      printWindow.document.write("</body></html>");
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="transcript-page">
      <div className="transcript-header">
        <div className="header-content">
          <div className="header-icon">
            <FaFileAlt />
          </div>
          <div className="header-text">
            <h1>Academic Transcript</h1>
            <p>Generate and download your official academic record</p>
          </div>
        </div>
      </div>

      <div className="transcript-container">
        {!showPreview ? (
          <div className="transcript-welcome">
            <div className="welcome-card">
              <div className="welcome-icon">
                <FaFileAlt size={80} />
              </div>

              <h2>Official Academic Transcript</h2>
              <p className="welcome-description">
                Generate your complete academic transcript including all
                completed modules, grades, GPA calculations, and classification
                details.
              </p>

              <div className="feature-grid">
                <div className="feature-card">
                  <div className="feature-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <span>Complete Module History</span>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <span>GPA Calculation</span>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <span>Classification Details</span>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <span>Instant Download</span>
                </div>
              </div>

              {error && (
                <div className="error-banner">
                  <p>{error}</p>
                  <button onClick={() => setError("")} className="dismiss-btn">
                    Dismiss
                  </button>
                </div>
              )}

              <button
                onClick={handleDownload}
                className="generate-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="btn-spinner"></span>
                    Generating Transcript...
                  </>
                ) : (
                  <>
                    <FaFileDownload />
                    Generate Transcript
                  </>
                )}
              </button>

              <p className="transcript-note">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="16"
                  height="16"
                >
                  <path d="M13 9h-2V7h2m0 10h-2v-6h2m-1-9A10 10 0 002 12a10 10 0 0010 10 10 10 0 0010-10A10 10 0 0012 2z" />
                </svg>
                This is an official computer-generated document. No physical
                signature required.
              </p>
            </div>
          </div>
        ) : (
          <div className="transcript-preview">
            <div className="preview-header">
              <h2>Your Transcript</h2>
              <div className="action-buttons">
                <button
                  onClick={handleSaveToFile}
                  className="action-btn primary"
                >
                  <FaDownload />
                  Save as TXT
                </button>
                <button onClick={handlePrint} className="action-btn primary">
                  <FaPrint />
                  Print / PDF
                </button>
                <button
                  onClick={() => {
                    setShowPreview(false);
                    setTranscript("");
                  }}
                  className="action-btn secondary"
                >
                  Generate New
                </button>
              </div>
            </div>

            <div className="document-wrapper">
              <div className="document-container">
                <pre className="transcript-content">{transcript}</pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TranscriptPage;
