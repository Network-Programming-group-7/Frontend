import React, { useEffect, useState } from "react";
import { apiService } from "../services/api.service";
import type { Result, GPA } from "../types";
import { FaTrophy, FaBook, FaStar, FaChartLine } from "react-icons/fa";

const StatsOverviewBackend: React.FC = () => {
  const [results, setResults] = useState<Result[]>([]);
  const [gpa, setGpa] = useState<GPA | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const [resultsData, gpaData] = await Promise.all([
        apiService.getMyResults(),
        apiService.calculateGPA().catch(() => null), // GPA might fail if no results
      ]);

      setResults(resultsData);
      setGpa(gpaData);
    } catch (err) {
      console.error("Error loading stats:", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const totalModules = results.length;
    const averageMarks =
      totalModules > 0
        ? results.reduce((sum, r) => sum + r.marks, 0) / totalModules
        : 0;
    const passedModules = results.filter((r) => r.marks >= 40).length;

    return {
      totalModules,
      currentGPA: gpa?.value || 0,
      averageMarks: Math.round(averageMarks),
      passedModules,
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <section className="stats-section">
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-card skeleton">
              <div className="skeleton-icon"></div>
              <div className="skeleton-text"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="stats-section">
      <div className="stats-grid">
        <StatCard
          icon={<FaTrophy />}
          label="Current GPA"
          value={stats.currentGPA.toFixed(2)}
          color="gold"
          subtitle="/ 4.00"
        />
        <StatCard
          icon={<FaBook />}
          label="Modules Completed"
          value={stats.passedModules.toString()}
          color="blue"
          subtitle={`of ${stats.totalModules}`}
        />
        <StatCard
          icon={<FaStar />}
          label="Average Marks"
          value={`${stats.averageMarks}%`}
          color="green"
          subtitle="Overall"
        />
        <StatCard
          icon={<FaChartLine />}
          label="Total Credits"
          value={gpa?.totalCredits.toString() || "0"}
          color="purple"
          subtitle="Earned"
        />
      </div>
    </section>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  subtitle?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  icon,
  label,
  value,
  color,
  subtitle,
}) => (
  <div className={`stat-card stat-card-${color}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-content">
      <div className="stat-label">{label}</div>
      <div className="stat-value">
        {value}
        {subtitle && <span className="stat-subtitle">{subtitle}</span>}
      </div>
    </div>
  </div>
);

export default StatsOverviewBackend;
