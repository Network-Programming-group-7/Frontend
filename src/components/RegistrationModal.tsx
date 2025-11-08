import React, { useState, useEffect } from "react";
import { FaTimes, FaSearch, FaSpinner, FaCheckCircle } from "react-icons/fa";
import { apiService } from "../services/api.service";
import type { Module } from "../types";

interface RegistrationModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const RegistrationModal: React.FC<RegistrationModalProps> = ({ onClose, onSuccess }) => {
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);
  const [availableModules, setAvailableModules] = useState<Module[]>([]);

  useEffect(() => {
    loadAvailableModules();
  }, []);

  const loadAvailableModules = async () => {
    try {
      setLoading(true);
      setError("");
      const modules = await apiService.getAvailableModules();
      console.log("📚 Available modules:", modules);
      setAvailableModules(Array.isArray(modules) ? modules : []);
    } catch (err) {
      console.error("❌ Failed to load modules:", err);
      setError(err instanceof Error ? err.message : "Failed to load modules");
    } finally {
      setLoading(false);
    }
  };

  const filteredModules = availableModules.filter(module =>
    module.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    module.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRegister = async () => {
    if (!selectedModule) return;

    try {
      setRegistering(true);
      setError("");
      
      await apiService.registerModule(selectedModule.code);
      
      console.log("✅ Successfully registered for:", selectedModule.code);
      setSuccess(true);
      
      // Close modal and refresh parent after a short delay
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);

    } catch (err) {
      console.error("❌ Registration failed:", err);
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="registration-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Register for Modules</h2>
            <p>Select a module to register for the current semester</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {loading ? (
          <div className="modal-loading">
            <FaSpinner className="spinner" />
            <p>Loading available modules...</p>
          </div>
        ) : success ? (
          <div className="modal-success">
            <FaCheckCircle className="success-icon" />
            <h3>Registration Successful!</h3>
            <p>You have successfully registered for {selectedModule?.code}</p>
          </div>
        ) : (
          <>
            <div className="modal-content">
              {error && (
                <div className="error-message">
                  <p>{error}</p>
                  <button onClick={loadAvailableModules} className="retry-btn-small">
                    Try Again
                  </button>
                </div>
              )}

              {/* Search Box */}
              <div className="search-box">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search modules by code or name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>

              {/* Module List */}
              <div className="available-modules">
                {filteredModules.length === 0 ? (
                  <div className="empty-state">
                    <p>
                      {searchTerm
                        ? "No modules found matching your search"
                        : "No available modules at this time"}
                    </p>
                  </div>
                ) : (
                  filteredModules.map((module) => (
                    <div
                      key={module.code}
                      className={`module-option ${
                        selectedModule?.code === module.code ? "selected" : ""
                      }`}
                      onClick={() => setSelectedModule(module)}
                    >
                      <div className="module-info">
                        <div className="module-header">
                          <span className="module-code">{module.code}</span>
                          <span className="module-credits">
                            {module.credits} credits
                          </span>
                        </div>
                        <h4 className="module-title">{module.name}</h4>
                      </div>
                      {selectedModule?.code === module.code && (
                        <div className="selected-check">✓</div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Selected Module Preview */}
              {selectedModule && (
                <div className="selected-module-preview">
                  <h3>Selected Module</h3>
                  <div className="preview-card">
                    <div className="preview-header">
                      <span className="module-code">{selectedModule.code}</span>
                      <span className="module-credits">
                        {selectedModule.credits} credits
                      </span>
                    </div>
                    <h4 className="module-title">{selectedModule.name}</h4>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button 
                className="cancel-btn" 
                onClick={onClose}
                disabled={registering}
              >
                Cancel
              </button>
              <button
                className="confirm-btn"
                onClick={handleRegister}
                disabled={!selectedModule || registering}
              >
                {registering ? (
                  <>
                    <FaSpinner className="spinner" />
                    Registering...
                  </>
                ) : (
                  "Register"
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RegistrationModal;