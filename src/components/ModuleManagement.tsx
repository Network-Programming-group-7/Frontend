import React, { useState } from 'react';
import type { Module } from '../types';

const mockModules: Module[] = [
  {
    code: 'CS101',
    name: 'Introduction to Programming',
    lecturer: 'Dr. Sarah Johnson',
    semester: 1,
    credits: 4,
    description: 'Fundamental programming concepts using Java',
  },
  {
    code: 'CS102',
    name: 'Data Structures',
    lecturer: 'Prof. Michael Chen',
    semester: 2,
    credits: 4,
    description: 'Linear and non-linear data structures',
  },
  {
    code: 'CS201',
    name: 'Object-Oriented Programming',
    lecturer: 'Dr. Sarah Johnson',
    semester: 3,
    credits: 3,
    description: 'Advanced OOP concepts and design patterns',
  },
  {
    code: 'CS301',
    name: 'Computer Networks',
    lecturer: 'Prof. Michael Chen',
    semester: 5,
    credits: 3,
    description: 'Network protocols, TCP/IP, socket programming',
  },
  {
    code: 'EE101',
    name: 'Circuit Analysis',
    lecturer: 'Dr. Jennifer Lee',
    semester: 1,
    credits: 4,
    description: 'Basic electrical circuit analysis',
  },
];

const ModuleManagement: React.FC = () => {
  const [modules, setModules] = useState<Module[]>(mockModules);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    credits: 3,
    lecturer: '',
    semester: 1,
    description: '',
  });

  const filteredModules = modules.filter(
    (module) =>
      module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      module.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      module.lecturer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      credits: 3,
      lecturer: '',
      semester: 1,
      description: '',
    });
    setEditingModule(null);
  };

  const handleAddClick = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEditClick = (module: Module) => {
    setEditingModule(module);
    setFormData(module);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingModule) {
      // Update existing module
      setModules(modules.map(m => m.code === editingModule.code ? formData : m));
    } else {
      // Add new module
      setModules([...modules, formData]);
    }
    
    handleCloseModal();
  };

  const handleDelete = (code: string) => {
    if (confirm('Are you sure you want to delete this module?')) {
      setModules(modules.filter((m) => m.code !== code));
    }
  };

  return (
    <div className="management-container">
      <div className="management-header">
        <div>
          <h2 className="management-title">Module Management</h2>
          <p className="management-subtitle">Manage course modules and curricula</p>
        </div>
        <button className="add-btn" onClick={handleAddClick}>
          <span className="add-icon">+</span>
          Add Module
        </button>
      </div>

      <div className="search-container">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search modules..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Title</th>
              <th>Lecturer</th>
              <th>Semester</th>
              <th>Credits</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredModules.map((module) => (
              <tr key={module.code}>
                <td>
                  <span className="module-code-badge">{module.code}</span>
                </td>
                <td>{module.name}</td>
                <td>{module.lecturer}</td>
                <td>Semester {module.semester}</td>
                <td>{module.credits} credits</td>
                <td className="description-cell">{module.description}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="action-btn edit-btn"
                      onClick={() => handleEditClick(module)}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => handleDelete(module.code)}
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

      {/* Add/Edit Module Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingModule ? 'Edit Module' : 'Add New Module'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <p className="modal-subtitle">Enter module information below</p>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Module Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="CS101"
                    disabled={!!editingModule}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Module Title</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Introduction to Programming"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Lecturer</label>
                  <select
                    value={formData.lecturer}
                    onChange={(e) => setFormData({...formData, lecturer: e.target.value})}
                    required
                  >
                    <option value="">Select lecturer</option>
                    <option value="Dr. Sarah Johnson">Dr. Sarah Johnson</option>
                    <option value="Prof. Michael Chen">Prof. Michael Chen</option>
                    <option value="Dr. Jennifer Lee">Dr. Jennifer Lee</option>
                    <option value="Prof. Robert Williams">Prof. Robert Williams</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Semester</label>
                  <input
                    type="number"
                    value={formData.semester}
                    onChange={(e) => setFormData({...formData, semester: parseInt(e.target.value)})}
                    min="1"
                    max="8"
                    required
                  />
                </div>
                
                <div className="form-group form-group-full">
                  <label>Credits</label>
                  <input
                    type="number"
                    value={formData.credits}
                    onChange={(e) => setFormData({...formData, credits: parseInt(e.target.value)})}
                    min="1"
                    max="6"
                    required
                  />
                </div>
                
                <div className="form-group form-group-full">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Module description..."
                    rows={3}
                    required
                  />
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  {editingModule ? 'Update Module' : 'Add Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModuleManagement;
