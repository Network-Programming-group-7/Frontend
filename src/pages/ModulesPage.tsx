import React, { useState, useEffect } from "react";
import { FaPlus, FaCheck, FaClock, FaSpinner } from "react-icons/fa";
import RegistrationModal from "../components/RegistrationModal";
import { apiService } from "../services/api.service";
import type { Module, Result } from "../types";

interface EnrichedModule extends Module {
  status: 'registered' | 'completed' | 'available';
  semester?: string;
  year?: string;
  grade?: string;
  description?: string;
}

const ModulesPage: React.FC = () => {
  const [showRegistration, setShowRegistration] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [registeredModules, setRegisteredModules] = useState<EnrichedModule[]>([]);
  const [completedModules, setCompletedModules] = useState<EnrichedModule[]>([]);

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch registered modules and results in parallel
      const [registered, results] = await Promise.all([
        apiService.getRegisteredModules(),
        apiService.getMyResults(),
      ]);

      console.log("📚 Registered modules:", registered);
      console.log("📊 Results:", results);

      // Separate completed and active registered modules
      const completed: EnrichedModule[] = [];
      const active: EnrichedModule[] = [];

      // Get completed modules from results
      const resultsArray = Array.isArray(results) ? results : [];
      resultsArray.forEach((result: Result) => {
        completed.push({
          code: result.moduleCode,
          name: result.moduleName || result.moduleCode,
          credits: result.credits || 0,
          status: 'completed',
          grade: result.grade,
          semester: result.semester,
        });
      });

      // Get active registered modules (not yet completed)
      const registeredArray = Array.isArray(registered) ? registered : [];
      const completedCodes = new Set(resultsArray.map((r: Result) => r.moduleCode));
      
      registeredArray.forEach((module: Module) => {
        if (!completedCodes.has(module.code)) {
          active.push({
            ...module,
            status: 'registered',
            semester: "Current Semester",
            year: new Date().getFullYear().toString(),
          });
        }
      });

      setRegisteredModules(active);
      setCompletedModules(completed);

    } catch (err) {
      console.error("❌ Failed to load modules:", err);
      setError(err instanceof Error ? err.message : "Failed to load modules");
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrationSuccess = () => {
    setShowRegistration(false);
    loadModules(); // Refresh the modules list
  };

  if (loading) {
    return (
      <div className="modules-container">
        <div className="loading-state">
          <FaSpinner className="spinner" />
          <p>Loading modules...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="modules-container">
        <div className="error-state">
          <p className="error-message">{error}</p>
          <button onClick={loadModules} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="modules-container">
      <div className="modules-header">
        <div>
          <h1 className="modules-title">My Modules</h1>
          <p className="modules-subtitle">
            {registeredModules.length} active · {completedModules.length} completed
          </p>
        </div>
        <button 
          className="register-btn"
          onClick={() => setShowRegistration(true)}
        >
          <FaPlus /> Register Modules
        </button>
      </div>

      <div className="modules-content">
        {/* Active Modules */}
        <section className="modules-section">
          <h2 className="section-title">
            <FaClock className="section-icon" /> Active Modules
          </h2>
          {registeredModules.length === 0 ? (
            <div className="empty-state">
              <p>No active modules. Register for modules to get started!</p>
            </div>
          ) : (
            <div className="modules-grid">
              {registeredModules.map((module) => (
                <ModuleCard key={module.code} module={module} />
              ))}
            </div>
          )}
        </section>

        {/* Completed Modules */}
        <section className="modules-section">
          <h2 className="section-title">
            <FaCheck className="section-icon" /> Completed Modules
          </h2>
          {completedModules.length === 0 ? (
            <div className="empty-state">
              <p>No completed modules yet.</p>
            </div>
          ) : (
            <div className="modules-grid compact">
              {completedModules.map((module) => (
                <ModuleCard key={module.code} module={module} compact />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Registration Modal */}
      {showRegistration && (
        <RegistrationModal 
          onClose={() => setShowRegistration(false)}
          onSuccess={handleRegistrationSuccess}
        />
      )}
    </div>
  );
};

// Module Card Component
interface ModuleCardProps {
  module: EnrichedModule;
  compact?: boolean;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ module, compact = false }) => {
  if (compact) {
    return (
      <div className="module-card compact">
        <div className="module-header">
          <span className="module-code">{module.code}</span>
          <span className={`module-grade grade-${module.grade}`}>
            {module.grade || "N/A"}
          </span>
        </div>
        <h3 className="module-title">{module.name}</h3>
        <div className="module-footer-compact">
          <span className="module-credits">{module.credits} credits</span>
          <span className="module-semester">{module.semester}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="module-card">
      <div className="module-header">
        <span className="module-code">{module.code}</span>
        <span className="module-credits">{module.credits} credits</span>
      </div>
      <h3 className="module-title">{module.name}</h3>
      {module.description && (
        <p className="module-description">{module.description}</p>
      )}
      <div className="module-footer">
        <span className="module-semester">
          {module.semester}
          {module.year && `, ${module.year}`}
        </span>
        <span className={`module-status ${module.status}`}>
          {module.status === 'registered' ? 'In Progress' : 'Completed'}
        </span>
      </div>
    </div>
  );
};

export default ModulesPage;