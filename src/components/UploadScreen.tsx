import React, { useRef, useState } from 'react';
import { receiptApi } from '../services/api';
import { ReceiptAnalysisResult } from '../types/receipt';
import './UploadScreen.css';

interface UploadScreenProps {
  onReceiptProcessed: (receiptData: ReceiptAnalysisResult) => void;
  onError: (error: string) => void;
  onSetLoading: (isLoading: boolean) => void;
  onUploadStarted: () => void;
  isLoading: boolean;
  error: string | null;
}

const CameraIcon = () => (
  <svg
    width="30"
    height="30"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13.5" r="3.5" />
  </svg>
);

const UploadScreen: React.FC<UploadScreenProps> = ({
  onReceiptProcessed,
  onError,
  onSetLoading,
  onUploadStarted,
  isLoading,
  error,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    // Immediately navigate to names screen and start loading
    onUploadStarted();

    try {
      const response = await receiptApi.processReceipt(selectedFile);

      if (response.success && response.data) {
        if (response.data.errorText) {
          // API processed but couldn't read the receipt
          onError(response.data.errorText);
        } else {
          // Successfully processed receipt
          onReceiptProcessed(response.data);
        }
      } else {
        // API error
        onError(response.error?.message || 'Failed to process receipt');
      }
    } catch (err) {
      onError('Network error. Please check your connection and try again.');
    }
  };

  const handleRetry = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="screen">
      <div className="receipt">
        <h1 className="masthead">Going Dutch</h1>
        <p className="subtitle">Upload a receipt to start splitting the bill</p>

        {error && (
          <div className="error-block">
            <p className="eyebrow">
              <span className="flag-text">Error</span>
            </p>
            <p className="error-message">{error}</p>
            <button onClick={handleRetry} className="stamp-button stamp-button--flag">
              Try a different photo
            </button>
          </div>
        )}

        {!selectedFile ? (
          <div className="upload-area">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="file-input"
              id="file-input"
            />
            <label htmlFor="file-input" className="upload-label">
              <span className="upload-icon">
                <CameraIcon />
              </span>
              <p className="upload-cta">Tap to select a receipt photo</p>
              <p className="upload-hint">JPEG, PNG, WebP, GIF, BMP, or TIFF</p>
            </label>
          </div>
        ) : (
          <div className="preview-area">
            <p className="eyebrow">
              <span>Attached</span>
            </p>
            <div className="image-preview">
              <img src={previewUrl!} alt="Receipt preview" />
            </div>
            <div className="preview-actions">
              <button onClick={handleRetry} className="stamp-button">
                Change photo
              </button>
              <button
                onClick={handleUpload}
                className="stamp-button stamp-button--primary"
                disabled={isLoading}
              >
                {isLoading ? 'Processing…' : 'Process receipt'}
              </button>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="loading-indicator">
            <div className="spinner" aria-hidden="true"></div>
            <p>Processing receipt… this may take a moment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadScreen;
