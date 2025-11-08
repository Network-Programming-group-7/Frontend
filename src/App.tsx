// import React from "react";
// import Header from "./components/Header";
// import Navbar from "./components/Navbar";
// import StatsOverview from "./components/StatsOverview";
// import ResultsTable from "./components/ResultsTable";
// import './App.css';

// const App: React.FC = () => {
//   return (
//     <div className="app-bg">

//       <Header />
//       <Navbar />
//       {/* Main content is centered with side padding */}
//       <div className="wrapper">
//         <main className="main-content">
//           <StatsOverview />
//           <ResultsTable />
//         </main>
//       </div>
//     </div>
//   );
// };

// export default App;

import React, { Suspense, useState, useEffect } from "react";
import Header from "./components/Header";
import StatsOverview from "./components/StatsOverview";
import ResultsTable from "./components/ResultsTable";
import ModulesPage from "./pages/ModulesPage";
import GpaPage from "./pages/GpaPage";
import TranscriptPage from "./pages/TranscriptPage";
import LoginPage from "./pages/LoginPage";
import ErrorBoundary from "./components/ErrorBoundary";
import LoadingSpinner from "./components/LoadingSpinner";
import { authService } from "./services/auth.service";
import type { AuthState } from "./types";
import "./App.css";

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState("results");
  const [authState, setAuthState] = useState<AuthState>(
    authService.getAuthState()
  );

  useEffect(() => {
    // Try to restore session from localStorage
    authService.restoreSession();

    // Subscribe to auth changes
    const unsubscribe = authService.subscribe((state) => {
      setAuthState(state);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleLoginSuccess = () => {
    setAuthState(authService.getAuthState());
  };

  const handleLogout = async () => {
    await authService.logout();
    setActiveTab("results");
  };

  const renderPage = () => {
    switch (activeTab) {
      case "modules":
        return <ModulesPage />;
      case "gpa":
        return <GpaPage />;
      case "transcript":
        return <TranscriptPage />;
      case "results":
      default:
        return (
          <>
            <StatsOverview />
            <ResultsTable />
          </>
        );
    }
  };

  // Show login page if not authenticated
  if (!authState.isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-bg">
      <ErrorBoundary>
        <Header
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLogout={handleLogout}
          user={authState.user}
        />
        <div className="wrapper">
          <main className="main-content">
            <Suspense fallback={<LoadingSpinner />}>{renderPage()}</Suspense>
          </main>
        </div>
      </ErrorBoundary>
    </div>
  );
};

export default App;
