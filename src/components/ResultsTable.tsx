// import React from "react";
// import Dropdown from "./Dropdown";

// const results = [
//   {
//     code: "CS101",
//     title: "Introduction to Programming",
//     semester: "Semester 1",
//     year: "2023",
//     marks: 85,
//     grade: "A",
//     upload: "15/10/2025",
//     gradeColor: "success",
//   },
//   {
//     code: "CS102",
//     title: "Data Structures",
//     semester: "Semester 2",
//     year: "2024",
//     marks: 78,
//     grade: "B+",
//     upload: "18/10/2025",
//     gradeColor: "info",
//   },
//   {
//     code: "CS201",
//     title: "Object-Oriented Programming",
//     semester: "Semester 3",
//     year: "2024",
//     marks: 92,
//     grade: "A+",
//     upload: "20/10/2025",
//     gradeColor: "success",
//   },
// ];

// const ResultsTable: React.FC = () => (
//   <section className="results-container">
//     <div className="results-header">
//       <div>
//         <div className="results-title">My Results</div>
//         <div className="results-subtitle">View your academic performance</div>
//       </div>
//       <div className="results-filters">
//         <Dropdown options={["All Semesters", "Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"]} />
//         <Dropdown options={["All Modules", "CS101", "CS102", "CS201","CS202","CS203","CS304","CS305","CS406","CS407","CS508"]} />
//       </div>
//     </div>
//     <div className="results-table-wrapper">
//       <table className="results-table">
//         <thead>
//           <tr>
//             <th>Module Code</th>
//             <th>Module Title</th>
//             <th>Semester</th>
//             <th>Year</th>
//             <th>Marks</th>
//             <th>Grade</th>
//             <th>Upload Date</th>
//           </tr>
//         </thead>
//         <tbody>
//           {results.map((row) => (
//             <tr key={row.code}>
//               <td><span className="module-chip">{row.code}</span></td>
//               <td>{row.title}</td>
//               <td>{row.semester}</td>
//               <td>{row.year}</td>
//               <td>
//                 <span className={row.marks >= 85 ? "marks-green" : "marks-blue"}>
//                   {row.marks}%
//                 </span>
//               </td>
//               <td>
//                 <span className={`grade-chip grade-${row.gradeColor}`}>{row.grade}</span>
//               </td>
//               <td>{row.upload}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   </section>
// );

// export default ResultsTable;


import React, { useState, useMemo } from "react";
import Dropdown from "./Dropdown";

interface Result {
  code: string;
  title: string;
  semester: string;
  year: string;
  marks: number;
  grade: string;
  upload: string;
  gradeColor: string;
}

const results: Result[] = [
  {
    code: "CS101",
    title: "Introduction to Programming",
    semester: "Semester 1",
    year: "2023",
    marks: 85,
    grade: "A",
    upload: "15/10/2025",
    gradeColor: "success",
  },
  {
    code: "CS102",
    title: "Data Structures",
    semester: "Semester 2",
    year: "2024",
    marks: 78,
    grade: "B+",
    upload: "18/10/2025",
    gradeColor: "info",
  },
  {
    code: "CS201",
    title: "Object-Oriented Programming",
    semester: "Semester 3",
    year: "2024",
    marks: 92,
    grade: "A+",
    upload: "20/10/2025",
    gradeColor: "success",
  },
];

const ResultsTable: React.FC = () => {
  const [selectedSemester, setSelectedSemester] = useState("All Semesters");
  const [selectedModule, setSelectedModule] = useState("All Modules");

  const filteredResults = useMemo(() => {
    return results.filter(result => {
      const semesterMatch = selectedSemester === "All Semesters" || result.semester === selectedSemester;
      const moduleMatch = selectedModule === "All Modules" || result.code === selectedModule;
      return semesterMatch && moduleMatch;
    });
  }, [selectedSemester, selectedModule]);

  const semesterOptions = ["All Semesters", "Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"];
  const moduleOptions = ["All Modules", "CS101", "CS102", "CS201", "CS202", "CS203", "CS304", "CS305", "CS406", "CS407", "CS508"];

  return (
    <section className="results-container" aria-labelledby="results-title">
      <div className="results-header">
        <div>
          <h1 id="results-title" className="results-title">My Results</h1>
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
          <p>No results found for the selected filters.</p>
        </div>
      ) : (
        <div className="results-table-wrapper">
          <table className="results-table" aria-label="Academic results">
            <thead>
              <tr>
                <th scope="col">Module Code</th>
                <th scope="col">Module Title</th>
                <th scope="col">Semester</th>
                <th scope="col">Year</th>
                <th scope="col">Marks</th>
                <th scope="col">Grade</th>
                <th scope="col">Upload Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((row) => (
                <tr key={row.code}>
                  <td>
                    <span className="module-chip" aria-label={`Module code ${row.code}`}>
                      {row.code}
                    </span>
                  </td>
                  <td>{row.title}</td>
                  <td>{row.semester}</td>
                  <td>{row.year}</td>
                  <td>
                    <span 
                      className={row.marks >= 85 ? "marks-green" : "marks-blue"}
                      aria-label={`Marks: ${row.marks} percent`}
                    >
                      {row.marks}%
                    </span>
                  </td>
                  <td>
                    <span 
                      className={`grade-chip grade-${row.gradeColor}`}
                      aria-label={`Grade: ${row.grade}`}
                    >
                      {row.grade}
                    </span>
                  </td>
                  <td>{row.upload}</td>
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

export default ResultsTable;