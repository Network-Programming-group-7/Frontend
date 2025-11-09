import React, { useState } from 'react';
import type { Student } from '../types';

const mockStudents: Student[] = [
  {
    id: 'std1',
    name: 'John Smith',
    email: 'john.smith@student.university.edu',
    batch: 'CS2023A',
    phone: '+1-555-0101',
    enrollmentDate: '2023-09-01',
  },
  {
    id: 'std2',
    name: 'Emma Wilson',
    email: 'emma.wilson@student.university.edu',
    batch: 'CS2023A',
    phone: '+1-555-0102',
    enrollmentDate: '2023-09-01',
  },
  {
    id: 'std3',
    name: 'Michael Brown',
    email: 'michael.brown@student.university.edu',
    batch: 'CS2023B',
    phone: '+1-555-0103',
    enrollmentDate: '2023-09-01',
  },
  {
    id: 'std4',
    name: 'Sophia Davis',
    email: 'sophia.davis@student.university.edu',
    batch: 'EE2023A',
    phone: '+1-555-0104',
    enrollmentDate: '2023-09-01',
  },
];

const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    batch: '',
    phone: '',
    enrollmentDate: new Date().toISOString().split('T')[0],
  });

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      email: '',
      batch: '',
      phone: '',
      enrollmentDate: new Date().toISOString().split('T')[0],
    });
    setEditingStudent(null);
  };

  const handleAddClick = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEditClick = (student: Student) => {
    setEditingStudent(student);
    setFormData(student);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingStudent) {
      // Update existing student
      setStudents(students.map(s => s.id === editingStudent.id ? formData : s));
    } else {
      // Add new student
      setStudents([...students, formData]);
    }
    
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this student?')) {
      setStudents(students.filter((s) => s.id !== id));
    }
  };

  const getDepartment = (batch: string) => {
    if (batch.startsWith('CS')) return 'Computer Science';
    if (batch.startsWith('EE')) return 'Electrical Engineering';
    return 'Other';
  };

  return (
    <div className="management-container">
      <div className="management-header">
        <div>
          <h2 className="management-title">Student Management</h2>
          <p className="management-subtitle">Manage student profiles and enrollments</p>
        </div>
        <button className="add-btn" onClick={handleAddClick}>
          <span className="add-icon">+</span>
          Add Student
        </button>
      </div>

      <div className="search-container">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search students..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Batch</th>
              <th>Department</th>
              <th>Contact</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id}>
                <td>{student.id}</td>
                <td>{student.name}</td>
                <td>{student.email}</td>
                <td>{student.batch}</td>
                <td>{getDepartment(student.batch)}</td>
                <td>{student.phone}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="action-btn edit-btn"
                      onClick={() => handleEditClick(student)}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => handleDelete(student.id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Student Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingStudent ? 'Edit Student' : 'Add New Student'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <p className="modal-subtitle">Enter student information below</p>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                {!editingStudent && (
                  <div className="form-group">
                    <label>Student ID</label>
                    <input
                      type="text"
                      value={formData.id}
                      onChange={(e) => setFormData({...formData, id: e.target.value})}
                      placeholder="std1"
                      required
                    />
                  </div>
                )}
                
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="John Smith"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="john.smith@student.university.edu"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Batch</label>
                  <select
                    value={formData.batch}
                    onChange={(e) => setFormData({...formData, batch: e.target.value})}
                    required
                  >
                    <option value="">Select batch</option>
                    <option value="CS2023A">CS2023A</option>
                    <option value="CS2023B">CS2023B</option>
                    <option value="CS2024A">CS2024A</option>
                    <option value="EE2023A">EE2023A</option>
                    <option value="EE2024A">EE2024A</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    value={getDepartment(formData.batch)}
                    readOnly
                    placeholder="Computer Science"
                  />
                </div>
                
                <div className="form-group">
                  <label>Contact Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="+1-555-0101"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Enrollment Year</label>
                  <input
                    type="text"
                    value={formData.enrollmentDate.split('-')[0]}
                    onChange={(e) => setFormData({...formData, enrollmentDate: `${e.target.value}-01-01`})}
                    placeholder="2025"
                    required
                  />
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  {editingStudent ? 'Update Student' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;
