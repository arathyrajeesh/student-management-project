import { useState, useEffect } from 'react';
import {
  GraduationCap,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Sun,
  Moon,
  Users,
  BookOpen,
  Mail,
  Phone,
  Calendar,
  Award,
  X,
  User,
  RotateCcw,
} from 'lucide-react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api/students';

const initialFormState = {
  studentId: '',
  name: '',
  age: '',
  gender: 'Male',
  course: '',
  phone: '',
  email: '',
  grade: '',
};

function App() {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // UI state
  const [editStudent, setEditStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [formData, setFormData] = useState(initialFormState);

  // Apply theme class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Fetch all students (handles search as well)
  const fetchStudents = async (search = '') => {
    setLoading(true);
    setError(null);
    try {
      const url = search ? `${API_BASE_URL}?search=${encodeURIComponent(search)}` : API_BASE_URL;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch student records');
      }
      const data = await response.ok ? await response.json() : [];
      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search effect
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchStudents(searchQuery);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Handle auto-clearing success messages
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // Handle auto-clearing error messages
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditClick = (student) => {
    setEditStudent(student);
    setFormData({
      studentId: student.studentId,
      name: student.name,
      age: student.age,
      gender: student.gender,
      course: student.course,
      phone: student.phone,
      email: student.email,
      grade: student.grade,
    });
    // Scroll to form on mobile
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditStudent(null);
    setFormData(initialFormState);
  };

  // Form submission: Add or Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Frontend validation
    if (!formData.studentId.trim()) return setError('Student ID is required');
    if (!formData.name.trim()) return setError('Name is required');
    if (!formData.age || formData.age <= 0) return setError('Age must be a positive number');
    if (!formData.course.trim()) return setError('Course/Class is required');
    if (!formData.phone.trim()) return setError('Phone number is required');
    if (!formData.email.trim()) return setError('Email is required');
    if (!formData.grade.trim()) return setError('Marks/Grade is required');

    try {
      if (editStudent) {
        // PUT Request
        const response = await fetch(`${API_BASE_URL}/${editStudent._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to update student details');
        }

        setSuccess(`Student "${data.name}" updated successfully!`);
        setEditStudent(null);
        setFormData(initialFormState);
      } else {
        // POST Request
        const response = await fetch(API_BASE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to register new student');
        }

        setSuccess(`Student "${data.name}" registered successfully!`);
        setFormData(initialFormState);
      }
      
      // Refresh list
      fetchStudents(searchQuery);
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete handler
  const handleDeleteClick = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete the record of "${name}"?`)) {
      try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to delete student record');
        }
        setSuccess(`Student record deleted successfully.`);
        fetchStudents(searchQuery);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  // Helper for grade pill colors
  const getGradeClass = (grade) => {
    if (!grade) return 'grade-pill-other';
    const cleanGrade = grade.trim().toUpperCase();
    if (cleanGrade.startsWith('A') || cleanGrade === 'EXCELLENT' || parseInt(cleanGrade) >= 85) {
      return 'grade-pill-a';
    }
    if (cleanGrade.startsWith('B') || cleanGrade === 'GOOD' || (parseInt(cleanGrade) >= 70 && parseInt(cleanGrade) < 85)) {
      return 'grade-pill-b';
    }
    if (cleanGrade.startsWith('C') || cleanGrade === 'AVERAGE' || (parseInt(cleanGrade) >= 50 && parseInt(cleanGrade) < 70)) {
      return 'grade-pill-c';
    }
    if (cleanGrade.startsWith('D') || cleanGrade.startsWith('F') || cleanGrade === 'FAIL' || parseInt(cleanGrade) < 50) {
      return 'grade-pill-d';
    }
    return 'grade-pill-other';
  };

  // Calculate statistics
  const totalStudents = students.length;
  const uniqueCourses = new Set(students.map((s) => s.course.toLowerCase())).size;
  const maleCount = students.filter((s) => s.gender === 'Male').length;
  const femaleCount = students.filter((s) => s.gender === 'Female').length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* App Header */}
      <header className="app-header">
        <div className="header-container">
          <div className="logo">
            <GraduationCap size={28} />
            <span>EduRecord</span>
          </div>

          <div className="flex items-center gap-4" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="theme-toggle-btn"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="app-container animate-fade-in">
        {/* Page Title & Subtitle */}
        <div className="page-header">
          <div className="page-title-group">
            <h1>Student Record Dashboard</h1>
          </div>
          <p className="page-subtitle">Manage, view, and organize student records efficiently.</p>
        </div>

        {/* Stats Row */}
        <section className="stats-container">
          <div className="stat-card">
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary-color)' }}>
              <Users size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{totalStudents}</span>
              <span className="stat-label">Total Records</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-color)' }}>
              <BookOpen size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{uniqueCourses}</span>
              <span className="stat-label">Classes/Courses</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent-color)' }}>
              <User size={24} style={{ color: '#0891b2' }} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{maleCount}</span>
              <span className="stat-label">Male Students</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(236, 72, 153, 0.1)', color: '#ec4899' }}>
              <User size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{femaleCount}</span>
              <span className="stat-label">Female Students</span>
            </div>
          </div>
        </section>

        {/* Alerts */}
        {success && (
          <div className="alert alert-success animate-scale-in">
            <span>{success}</span>
          </div>
        )}
        {error && (
          <div className="alert alert-error animate-scale-in">
            <span>{error}</span>
          </div>
        )}

        {/* Dashboard Grid */}
        <div className="dashboard-grid">
          {/* Left Column: Form */}
          <aside className="card">
            <h2 className="card-title">
              <GraduationCap size={20} className="text-primary" />
              {editStudent ? 'Edit Student Details' : 'Register New Student'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input
                  type="text"
                  name="studentId"
                  className="form-control"
                  placeholder="e.g. STU1001"
                  value={formData.studentId}
                  onChange={handleInputChange}
                  disabled={!!editStudent}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input
                    type="number"
                    name="age"
                    className="form-control"
                    placeholder="e.g. 20"
                    value={formData.age}
                    onChange={handleInputChange}
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select
                    name="gender"
                    className="form-control"
                    value={formData.gender}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Course / Class</label>
                <input
                  type="text"
                  name="course"
                  className="form-control"
                  placeholder="e.g. Computer Science"
                  value={formData.course}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="e.g. john@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  placeholder="e.g. +1 555-0199"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <label className="form-label">Marks / Grade</label>
                <input
                  type="text"
                  name="grade"
                  className="form-control"
                  placeholder="e.g. A+, 92%, 4.0"
                  value={formData.grade}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary btn-block">
                  {editStudent ? 'Update Record' : 'Register Student'}
                </button>
                {editStudent && (
                  <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </aside>

          {/* Right Column: List */}
          <section className="card" style={{ minHeight: '500px' }}>
            <div className="list-actions-bar">
              <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, border: 'none', padding: 0 }}>
                Student Directory
              </h2>
              
              <div className="search-wrapper">
                <Search className="search-icon" size={18} />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search by ID or Name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="btn btn-secondary btn-icon"
                  title="Reset Search"
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>

            {loading && students.length === 0 ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '4rem 0' }}>
                <div style={{ border: '3px solid var(--border-color)', borderTop: '3px solid var(--primary-color)', borderRadius: '50%', width: '32px', height: '32px', animation: 'spin 1s linear infinite' }} />
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
              </div>
            ) : students.length === 0 ? (
              <div className="empty-state">
                <Users className="empty-state-icon" />
                <h3 className="empty-state-title">No student records found</h3>
                <p className="empty-state-desc">
                  {searchQuery ? 'Try modifying your search criteria or register a new student.' : 'Start by adding a student using the registration form on the left.'}
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Course / Class</th>
                      <th>Grade</th>
                      <th>Gender</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student._id} className="animate-fade-in">
                        <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{student.studentId}</td>
                        <td style={{ fontWeight: '500' }}>{student.name}</td>
                        <td>{student.course}</td>
                        <td>
                          <span className={`grade-pill ${getGradeClass(student.grade)}`}>
                            {student.grade}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-gender-${student.gender.toLowerCase()}`}>
                            {student.gender}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                            <button
                              onClick={() => setViewStudent(student)}
                              className="btn btn-secondary btn-icon"
                              title="View Full Profile"
                              style={{ padding: '0.4rem' }}
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              onClick={() => handleEditClick(student)}
                              className="btn btn-secondary btn-icon"
                              title="Edit Record"
                              style={{ padding: '0.4rem' }}
                            >
                              <Edit size={15} />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(student._id, student.name)}
                              className="btn btn-danger btn-icon"
                              title="Delete Record"
                              style={{ padding: '0.4rem' }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* View Modal */}
      {viewStudent && (
        <div className="modal-overlay animate-fade-in" onClick={() => setViewStudent(null)}>
          <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem' }}>
                <GraduationCap size={22} style={{ color: 'var(--primary-color)' }} />
                Student Profile Details
              </h3>
              <button className="close-btn" onClick={() => setViewStudent(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-item">
                  <span className="details-label">Student ID</span>
                  <span className="details-value">{viewStudent.studentId}</span>
                </div>
                <div className="details-item">
                  <span className="details-label">Full Name</span>
                  <span className="details-value">{viewStudent.name}</span>
                </div>
                
                <div className="details-item">
                  <span className="details-label">Age</span>
                  <span className="details-value" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={14} className="text-muted" />
                    {viewStudent.age} years
                  </span>
                </div>
                <div className="details-item">
                  <span className="details-label">Gender</span>
                  <span className="details-value">
                    <span className={`badge badge-gender-${viewStudent.gender.toLowerCase()}`}>
                      {viewStudent.gender}
                    </span>
                  </span>
                </div>

                <div className="details-item details-full">
                  <span className="details-label">Course / Class</span>
                  <span className="details-value">{viewStudent.course}</span>
                </div>

                <div className="details-item">
                  <span className="details-label">Email Address</span>
                  <span className="details-value" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', wordBreak: 'break-all' }}>
                    <Mail size={14} className="text-muted" />
                    {viewStudent.email}
                  </span>
                </div>
                <div className="details-item">
                  <span className="details-label">Phone Number</span>
                  <span className="details-value" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Phone size={14} className="text-muted" />
                    {viewStudent.phone}
                  </span>
                </div>

                <div className="details-item details-full" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <span className="details-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Award size={14} /> Marks & Academic Grade
                  </span>
                  <span className="details-value" style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>
                    <span className={`grade-pill ${getGradeClass(viewStudent.grade)}`} style={{ fontSize: '1rem', padding: '0.35rem 0.75rem' }}>
                      {viewStudent.grade}
                    </span>
                  </span>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setViewStudent(null)}>
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
