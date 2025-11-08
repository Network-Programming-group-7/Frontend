import React from "react";

const LoadingSpinner: React.FC = () => (
  <div className="loading-spinner" aria-label="Loading">
    <div className="spinner"></div>
    <p>Loading your academic information...</p>
  </div>
);

export default LoadingSpinner;