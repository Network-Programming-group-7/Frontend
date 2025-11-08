// import React from "react";
// import { FaBell } from "react-icons/fa";
// import { MdLogout } from "react-icons/md";

// const Header: React.FC = () => (
//   <header className="header">
//     <div className="header-left">
//       <div className="logo">
//         <img src="/icon-student-portal.png" alt="logo" className="logo-icon" />
//         <div>
//           <div className="portal-title">Student Portal</div>
//           <div className="portal-subtitle">Academic Information System</div>
//         </div>
//       </div>
//       <nav className="nav-tabs">
//         <button>Results</button>
//         <button>Modules</button>
//         <button>GPA</button>
//         <button>Transcript</button>
//         <button>
//           Notifications <FaBell />
//           <span className="notif-badge">2</span>
//         </button>
//       </nav>
//     </div>
//     <div className="header-right">
//       <div className="user-info">
//         <div className="user-name">John Smith</div>
//         <div className="user-email">john.smith@student.university.edu</div>
//       </div>
//       <button className="logout">
//         <MdLogout /> Logout
//       </button>
//     </div>
//   </header>
// );

// export default Header;

import React, { useState, useRef, useEffect } from "react";
import { FaBell, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { MdLogout, MdAccountCircle } from "react-icons/md";

import type { Student } from "../types";

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout?: () => void;
  user?: Student | null;
}

const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onLogout,
  user,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { id: "results", label: "Results" },
    { id: "modules", label: "Modules" },
    { id: "gpa", label: "GPA" },
    { id: "transcript", label: "Transcript" },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    console.log("Logging out...");
    setIsUserMenuOpen(false);
    if (onLogout) {
      onLogout();
    }
  };

  const handleProfile = () => {
    console.log("Navigating to profile...");
    setIsUserMenuOpen(false);
  };

  return (
    <header className="header">
      {/* Left Section - Logo and Navigation */}
      <div className="header-left">
        <div className="logo">
          <img
            src="/icon-student-portal.png"
            alt="Student Portal Logo"
            className="logo-icon"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'%3E%3Cpath fill='%232b57f4' d='M12 2L1 21h22L12 2zm0 4.5l7.5 13.5h-15L12 6.5z'/%3E%3C/svg%3E";
            }}
          />
          <div className="logo-text">
            <div className="portal-title">Student Portal</div>
            <div className="portal-subtitle">Academic Information System</div>
          </div>
        </div>

        {/* Integrated Navigation */}
        <nav className="header-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${
                activeTab === item.id ? "nav-item-active" : ""
              }`}
              onClick={() => onTabChange(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
          <button className="nav-item notification-btn" type="button">
            Notifications <FaBell />
            <span className="notif-badge" aria-label="2 unread notifications">
              2
            </span>
          </button>
        </nav>
      </div>

      {/* Right Section - User Info */}
      <div className="header-right">
        <div className="user-info-dropdown" ref={userMenuRef}>
          <button
            className="user-trigger"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            type="button"
            aria-expanded={isUserMenuOpen}
            aria-haspopup="true"
          >
            <div className="user-avatar">
              {user?.name ? Array.from(user.name)[0].toUpperCase() : "S"}
            </div>
            <div className="user-info">
              <div className="user-name">
                {user?.name || user?.id || "Student"}
              </div>
              <div className="user-email">
                {user?.email || "student@university.edu"}
              </div>
            </div>
            {isUserMenuOpen ? (
              <FaChevronUp size={14} />
            ) : (
              <FaChevronDown size={14} />
            )}
          </button>

          {isUserMenuOpen && (
            <div className="user-menu">
              <button
                onClick={handleProfile}
                type="button"
                className="menu-item"
              >
                <MdAccountCircle className="menu-icon" />
                <span>My Profile</span>
              </button>
              <button
                onClick={handleLogout}
                type="button"
                className="menu-item logout-btn"
              >
                <MdLogout className="menu-icon" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
