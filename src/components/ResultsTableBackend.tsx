import React, { useState, useMemo, useEffect } from "react";
import { apiService } from "../services/api.service";
import type { Result } from "../types";
import Dropdown from "./Dropdown";
import LoadingSpinner from "./LoadingSpinner";

const ResultsTableBackend: React.FC = () => {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState("All Semesters");
  const [selectedModule, setSelectedModule] = useState("All Modules");

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await apiService.getMyResults();
      setResults(data);
    } catch (err) {
      console.error("Error loading results:", err);
      setError(err instanceof Error ? err.message : "Failed to load results");
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const semesterMatch =
        selectedSemester === "All Semesters" ||
        result.semester === selectedSemester;
      const moduleMatch =
        selectedModule === "All Modules" ||
        result.moduleCode === selectedModule;
      return semesterMatch && moduleMatch;
    });
  }, [results, selectedSemester, selectedModule]);

  const semesterOptions = useMemo(() => {
    const semesters = new Set(
      results.map((r) => r.semester).filter((s): s is string => s !== undefined)
    );
    return ["All Semesters", ...Array.from(semesters).sort()];
  }, [results]);

  const moduleOptions = useMemo(() => {
    const modules = new Set(results.map((r) => r.moduleCode));
    return ["All Modules", ...Array.from(modules).sort()];
  }, [results]);

  if (loading) {
    return (
      <section className="results-container">
        <LoadingSpinner />
      </section>
    );
  }

  if (error) {
    return (
      <section className="results-container">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadResults} className="retry-button">
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="results-container" aria-labelledby="results-title">
      <div className="results-header">
        <div>
          <h1 id="results-title" className="results-title">
            My Results
          </h1>
          <div className="results-subtitle">View your academic performance</div>
        </div>
        <div className="results-filters">
          <Dropdown
            options={semesterOptions}
            value={selectedSemester}
            onChange={setSelectedSemester}
            placeholder="Select Semester"
          />
          <Dropdown
            options={moduleOptions}
            value={selectedModule}
            onChange={setSelectedModule}
            placeholder="Select Module"
          />
        </div>
      </div>

      {filteredResults.length === 0 ? (
        <div className="no-results">
          <p>
            {results.length === 0
              ? "No results available yet. Results will appear here once published by your lecturers."
              : "No results found for the selected filters."}
          </p>
        </div>
      ) : (
        <div className="results-table-wrapper">
          <table className="results-table" aria-label="Academic results">
            <thead>
              <tr>
                <th scope="col">Module Code</th>
                <th scope="col">Module Title</th>
                <th scope="col">Credits</th>
                <th scope="col">Marks</th>
                <th scope="col">Grade</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((result) => (
                <tr key={result.id}>
                  <td>
                    <span
                      className="module-chip"
                      aria-label={`Module code ${result.moduleCode}`}
                    >
                      {result.moduleCode}
                    </span>
                  </td>
                  <td>{result.moduleName || "N/A"}</td>
                  <td>{result.credits}</td>
                  <td>
                    <span
                      className={
                        result.marks >= 85
                          ? "marks-green"
                          : result.marks >= 70
                          ? "marks-blue"
                          : "marks-orange"
                      }
                      aria-label={`Marks: ${result.marks} percent`}
                    >
                      {result.marks}%
                    </span>
                  </td>
                  <td>
                    <span
                      className={`grade-chip grade-${getGradeColorClass(
                        result.grade
                      )}`}
                      aria-label={`Grade: ${result.grade}`}
                    >
                      {result.grade}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        result.marks >= 40 ? "status-pass" : "status-fail"
                      }`}
                    >
                      {result.marks >= 40 ? "✓ PASS" : "✗ FAIL"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="results-summary">
        Showing {filteredResults.length} of {results.length} results
      </div>
    </section>
  );
};

function getGradeColorClass(grade: string): string {
  if (grade === "A+" || grade === "A") return "success";
  if (grade.startsWith("B")) return "info";
  if (grade.startsWith("C")) return "warning";
  return "danger";
}

export default ResultsTableBackend;
