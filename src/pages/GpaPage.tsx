import React, { useEffect, useState } from "react";
import { apiService } from "../services/api.service";
import type { GPA, Result } from "../types";
import LoadingSpinner from "../components/LoadingSpinner";
import { FaTrophy, FaChartLine, FaCalendarAlt } from "react-icons/fa";

interface SemesterGPA {
  semester: string;
  gpa: number;
  credits: number;
  classification: string;
}

const GpaPage: React.FC = () => {
  const [gpa, setGpa] = useState<GPA | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    loadGpaData();
  }, []);

  const loadGpaData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch both GPA and results
      const [gpaData, resultsData] = await Promise.all([
        apiService.calculateGPA(),
        apiService.getMyResults(),
      ]);

      console.log("📊 GPA Data:", gpaData);
      console.log("📋 Results Data:", resultsData);
      console.log("📋 Results is array?", Array.isArray(resultsData));

      setGpa(gpaData);
      setResults(Array.isArray(resultsData) ? resultsData : []);
    } catch (err) {
      console.error("Error loading GPA:", err);
      setError(err instanceof Error ? err.message : "Failed to load GPA data");
    } finally {
      setLoading(false);
    }
  };

  const getClassification = (gpaValue: number): string => {
    if (gpaValue >= 3.7) return "First Class";
    if (gpaValue >= 3.3) return "Second Class Upper";
    if (gpaValue >= 3.0) return "Second Class Lower";
    if (gpaValue >= 2.0) return "Pass";
    return "Fail";
  };

  const getGpaColor = (gpaValue: number): string => {
    if (gpaValue >= 3.7) return "#10b981";
    if (gpaValue >= 3.0) return "#3b82f6";
    if (gpaValue >= 2.0) return "#f59e0b";
    return "#ef4444";
  };

  const calculateSemesterGPAs = (): SemesterGPA[] => {
    const semesterMap = new Map<
      string,
      { totalPoints: number; totalCredits: number }
    >();

    // Ensure results is an array
    const resultsArray = Array.isArray(results) ? results : [];

    resultsArray.forEach((result) => {
      const semester = result.semester || "Unknown";
      const gradePoint = getGradePoint(result.grade);
      const credits = result.credits || 0;

      if (!semesterMap.has(semester)) {
        semesterMap.set(semester, { totalPoints: 0, totalCredits: 0 });
      }

      const semData = semesterMap.get(semester)!;
      semData.totalPoints += gradePoint * credits;
      semData.totalCredits += credits;
    });

    const semesterGPAs: SemesterGPA[] = [];
    semesterMap.forEach((data, semester) => {
      const gpa =
        data.totalCredits > 0 ? data.totalPoints / data.totalCredits : 0;
      semesterGPAs.push({
        semester,
        gpa: Number(gpa.toFixed(2)),
        credits: data.totalCredits,
        classification: getClassification(gpa),
      });
    });

    return semesterGPAs.sort((a, b) => a.semester.localeCompare(b.semester));
  };

  const getGradePoint = (grade: string): number => {
    const gradeMap: { [key: string]: number } = {
      "A+": 4.0,
      A: 4.0,
      "A-": 3.7,
      "B+": 3.3,
      B: 3.0,
      "B-": 2.7,
      "C+": 2.3,
      C: 2.0,
      "C-": 1.7,
      "D+": 1.3,
      D: 1.0,
      F: 0.0,
    };
    return gradeMap[grade] || 0;
  };

  const countSemesters = (): number => {
    const resultsArray = Array.isArray(results) ? results : [];
    const semesters = new Set(
      resultsArray.map((r) => r.semester).filter(Boolean)
    );
    return semesters.size;
  };

  const getProgressPercentage = (semGpa: number): number => {
    return (semGpa / 4.0) * 100;
  };

  if (loading) {
    return (
      <section className="gpa-container">
        <LoadingSpinner />
      </section>
    );
  }

  if (error) {
    return (
      <section className="gpa-container">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadGpaData} className="retry-button">
            Retry
          </button>
        </div>
      </section>
    );
  }

  const semesterGPAs = calculateSemesterGPAs();
  const semesterCount = countSemesters();

  return (
    <section className="gpa-container">
      {/* Top Stats Cards */}
      <div className="gpa-stats-grid">
        <div className="gpa-stat-card">
          <div className="stat-content">
            <div className="stat-info">
              <div className="stat-label">Overall GPA</div>
              <div
                className="stat-value-large"
                style={{ color: getGpaColor(gpa?.value || 0) }}
              >
                {gpa?.value.toFixed(2) || "0.00"}
              </div>
              <div className="stat-classification">
                {getClassification(gpa?.value || 0)}
              </div>
            </div>
            <div className="stat-icon">
              <FaTrophy size={40} color={getGpaColor(gpa?.value || 0)} />
            </div>
          </div>
        </div>

        <div className="gpa-stat-card">
          <div className="stat-content">
            <div className="stat-info">
              <div className="stat-label">Total Credits</div>
              <div className="stat-value-large" style={{ color: "#a855f7" }}>
                {gpa?.totalCredits || 0}
              </div>
              <div className="stat-classification">Completed</div>
            </div>
            <div className="stat-icon">
              <FaChartLine size={40} color="#a855f7" />
            </div>
          </div>
        </div>

        <div className="gpa-stat-card">
          <div className="stat-content">
            <div className="stat-info">
              <div className="stat-label">Semesters</div>
              <div className="stat-value-large" style={{ color: "#10b981" }}>
                {semesterCount}
              </div>
              <div className="stat-classification">Completed</div>
            </div>
            <div className="stat-icon">
              <FaCalendarAlt size={40} color="#10b981" />
            </div>
          </div>
        </div>
      </div>

      {/* Semester GPA Section */}
      <div className="semester-gpa-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Semester GPA</h2>
            <p className="section-subtitle">View GPA for specific semesters</p>
          </div>
          <select className="semester-dropdown">
            <option>All Semesters</option>
            {semesterGPAs.map((sem) => (
              <option key={sem.semester}>{sem.semester}</option>
            ))}
          </select>
        </div>

        <div className="semester-list">
          <h3 className="list-title">GPA by Semester</h3>
          {semesterGPAs.map((sem, index) => (
            <div key={sem.semester} className="semester-item">
              <div className="semester-badge">S{index + 1}</div>
              <div className="semester-details">
                <div className="semester-name">{sem.semester}</div>
                <div className="semester-credits">{sem.credits} credits</div>
              </div>
              <div className="semester-gpa-display">
                <div
                  className="semester-gpa-value"
                  style={{ color: getGpaColor(sem.gpa) }}
                >
                  {sem.gpa.toFixed(2)}
                </div>
                <div className="semester-classification">
                  {sem.classification}
                </div>
              </div>
              <div className="semester-progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${getProgressPercentage(sem.gpa)}%`,
                    backgroundColor: getGpaColor(sem.gpa),
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grade Point Scale */}
      <div className="grade-scale-section">
        <h2 className="section-title">Grade Point Scale</h2>
        <p className="section-subtitle">GPA calculation reference</p>

        <div className="grade-scale-grid">
          <div className="grade-card">
            <div className="grade-label">A+/A</div>
            <div className="grade-point" style={{ color: "#10b981" }}>
              4.0
            </div>
            <div className="grade-percent">85-100%</div>
          </div>

          <div className="grade-card">
            <div className="grade-label">A-</div>
            <div className="grade-point" style={{ color: "#10b981" }}>
              3.7
            </div>
            <div className="grade-percent">80-84%</div>
          </div>

          <div className="grade-card">
            <div className="grade-label">B+</div>
            <div className="grade-point" style={{ color: "#3b82f6" }}>
              3.3
            </div>
            <div className="grade-percent">75-79%</div>
          </div>

          <div className="grade-card">
            <div className="grade-label">B</div>
            <div className="grade-point" style={{ color: "#3b82f6" }}>
              3.0
            </div>
            <div className="grade-percent">70-74%</div>
          </div>

          <div className="grade-card">
            <div className="grade-label">B-</div>
            <div className="grade-point" style={{ color: "#f59e0b" }}>
              2.7
            </div>
            <div className="grade-percent">65-69%</div>
          </div>

          <div className="grade-card">
            <div className="grade-label">C+</div>
            <div className="grade-point" style={{ color: "#f59e0b" }}>
              2.3
            </div>
            <div className="grade-percent">60-64%</div>
          </div>

          <div className="grade-card">
            <div className="grade-label">C</div>
            <div className="grade-point" style={{ color: "#f59e0b" }}>
              2.0
            </div>
            <div className="grade-percent">55-59%</div>
          </div>

          <div className="grade-card">
            <div className="grade-label">D</div>
            <div className="grade-point" style={{ color: "#ef4444" }}>
              1.0
            </div>
            <div className="grade-percent">45-54%</div>
          </div>
        </div>
      </div>

      <style>{`
        .gpa-container {
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .gpa-stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .gpa-stat-card {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
        }

        .stat-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stat-info {
          flex: 1;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #6b7280;
          margin-bottom: 0.5rem;
        }

        .stat-value-large {
          font-size: 3rem;
          font-weight: 700;
          line-height: 1;
          margin-bottom: 0.5rem;
        }

        .stat-classification {
          font-size: 0.875rem;
          color: #6b7280;
        }

        .stat-icon {
          opacity: 0.2;
        }

        .semester-gpa-section {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
          margin-bottom: 2rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
        }

        .section-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #111827;
          margin: 0 0 0.25rem 0;
        }

        .section-subtitle {
          font-size: 0.875rem;
          color: #6b7280;
          margin: 0;
        }

        .semester-dropdown {
          padding: 0.5rem 2.5rem 0.5rem 1rem;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          font-size: 0.875rem;
          color: #374151;
          background: white;
          cursor: pointer;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 0.5rem center;
          background-size: 1.25rem;
        }

        .list-title {
          font-size: 1rem;
          font-weight: 600;
          color: #111827;
          margin: 0 0 1rem 0;
        }

        .semester-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .semester-item {
          display: grid;
          grid-template-columns: auto 1fr auto;
          gap: 1rem;
          align-items: center;
          padding: 1.5rem;
          background: #f9fafb;
          border-radius: 12px;
          border: 1px solid #e5e7eb;
        }

        .semester-badge {
          width: 48px;
          height: 48px;
          background: #dbeafe;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          color: #2563eb;
          font-size: 0.875rem;
        }

        .semester-details {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .semester-name {
          font-weight: 600;
          color: #111827;
          font-size: 0.9375rem;
        }

        .semester-credits {
          font-size: 0.8125rem;
          color: #6b7280;
        }

        .semester-gpa-display {
          text-align: right;
          min-width: 140px;
        }

        .semester-gpa-value {
          font-size: 1.75rem;
          font-weight: 700;
          line-height: 1;
        }

        .semester-classification {
          font-size: 0.75rem;
          color: #6b7280;
          margin-top: 0.25rem;
        }

        .semester-progress-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: #e5e7eb;
          border-radius: 0 0 12px 12px;
          overflow: hidden;
        }

        .semester-item {
          position: relative;
          padding-bottom: 1.5rem;
        }

        .progress-fill {
          height: 100%;
          transition: width 0.3s ease;
        }

        .grade-scale-section {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
        }

        .grade-scale-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1rem;
        }

        .grade-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1.5rem;
          text-align: center;
        }

        .grade-label {
          font-weight: 600;
          color: #111827;
          font-size: 1.125rem;
          margin-bottom: 0.5rem;
        }

        .grade-point {
          font-size: 1.875rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .grade-percent {
          font-size: 0.875rem;
          color: #6b7280;
        }

        .error-message {
          text-align: center;
          padding: 3rem;
        }

        .error-message p {
          color: #ef4444;
          margin-bottom: 1rem;
        }

        .retry-button {
          background: #2563eb;
          color: white;
          border: none;
          padding: 0.625rem 1.5rem;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s;
        }

        .retry-button:hover {
          background: #1d4ed8;
        }

        @media (max-width: 768px) {
          .gpa-container {
            padding: 1rem;
          }

          .gpa-stats-grid {
            grid-template-columns: 1fr;
          }

          .semester-item {
            grid-template-columns: 1fr;
            text-align: center;
            gap: 0.75rem;
          }

          .semester-badge {
            margin: 0 auto;
          }

          .semester-gpa-display {
            text-align: center;
          }

          .section-header {
            flex-direction: column;
            gap: 1rem;
          }

          .semester-dropdown {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
};

export default GpaPage;
