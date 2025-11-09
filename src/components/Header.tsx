import React from 'react';

interface HeaderProps {
  userEmail?: string;
  onLogout?: () => void;
}

const Header: React.FC<HeaderProps> = ({ userEmail = 'admin@university.edu', onLogout }) => {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo-container">
          <div className="logo-icon">🎓</div>
          <div>
            <h1 className="header-title">Admin Dashboard</h1>
            <p className="header-subtitle">University Management System</p>
          </div>
        </div>
      </div>
      <div className="header-right">
        <div className="user-info">
          <span className="user-role">System Administrator</span>
          <span className="user-email">{userEmail}</span>
        </div>
        <button className="logout-btn" onClick={onLogout}>
          <span className="logout-icon">🚪</span>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
