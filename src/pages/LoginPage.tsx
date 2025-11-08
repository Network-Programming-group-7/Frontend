import React, { useState } from "react";
import type { FormEvent } from "react";
import { authService } from "../services/auth.service";
import type { LoginCredentials } from "../types";
import "./LoginPage.css";

interface LoginPageProps {
  onLoginSuccess: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    username: "",
    password: "",
  });
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!credentials.username || !credentials.password) {
      setError("Please enter both username and password");
      return;
    }

    setLoading(true);

    try {
      await authService.login(credentials);
      console.log("✅ Login successful");
      onLoginSuccess();
    } catch (err) {
      console.error("❌ Login failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof LoginCredentials, value: string) => {
    setCredentials((prev) => ({ ...prev, [field]: value }));
    setError(""); // Clear error when user types
  };

  return (
    <div className="login-page">
      <div className="login-background">
        <div className="login-pattern"></div>
      </div>

      <div className="login-container">
        <div className="login-card">
          {/* Logo and Title */}
          <div className="login-header">
            <div className="login-logo">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L2 7V12C2 16.97 5.84 21.5 12 23C18.16 21.5 22 16.97 22 12V7L12 2Z"
                  fill="#2b57f4"
                />
                <path
                  d="M12 8C13.1 8 14 8.9 14 10C14 11.1 13.1 12 12 12C10.9 12 10 11.1 10 10C10 8.9 10.9 8 12 8ZM12 14C14.7 14 17.8 15.29 18 16V17H6V16C6.2 15.29 9.3 14 12 14Z"
                  fill="white"
                />
              </svg>
            </div>
            <h1 className="login-title">Student Portal</h1>
            <p className="login-subtitle">
              Sign in to access your academic records
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="login-error" role="alert">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                </svg>
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="username" className="form-label">
                Student ID
              </label>
              <input
                type="text"
                id="username"
                className="form-input"
                placeholder="e.g., S001"
                value={credentials.username}
                onChange={(e) => handleInputChange("username", e.target.value)}
                disabled={loading}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                id="password"
                className="form-input"
                placeholder="Enter your password"
                value={credentials.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                disabled={loading}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="login-footer">
            <div className="demo-credentials">
              <p className="demo-title">Demo Credentials:</p>
              <p className="demo-text">
                Student ID: <strong>S001</strong> - <strong>S005</strong>
              </p>
              <p className="demo-text">
                Password: <strong>password123</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="login-info">
          <h2>Welcome to the Student Portal</h2>
          <ul>
            <li>📊 View your academic results</li>
            <li>📚 Register for modules</li>
            <li>🎓 Calculate your GPA</li>
            <li>📄 Download transcripts</li>
            <li>🔔 Receive real-time notifications</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
