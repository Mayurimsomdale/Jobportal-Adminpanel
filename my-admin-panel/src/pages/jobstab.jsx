import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Admin.css';

const API_BASE_URL = "http://localhost:8083";

const JobsTab = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    salary: '',
    description: '',
    requirements: '',
    type: 'Full-time'
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = sessionStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchJobs(token);
  }, [navigate]);

  const fetchJobs = async (token) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/jobs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setJobs(res.data.jobs);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        sessionStorage.removeItem('adminToken');
        navigate('/admin/login');
      }
      setLoading(false);
    }
  };

  const handleOpenModal = (job = null) => {
    if (job) {
      setEditingJob(job);
      setFormData({
        title: job.title,
        company: job.company,
        location: job.location || '',
        salary: job.salary || '',
        description: job.description || '',
        requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : '',
        type: job.type
      });
    } else {
      setEditingJob(null);
      setFormData({
        title: '',
        company: '',
        location: '',
        salary: '',
        description: '',
        requirements: '',
        type: 'Full-time'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingJob(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = sessionStorage.getItem('adminToken');
    
    const jobData = {
      ...formData,
      requirements: formData.requirements.split('\n').filter(r => r.trim())
    };

    try {
      let res;
      if (editingJob) {
        res = await axios.put(
          `${API_BASE_URL}/api/admin/jobs/${editingJob._id}`,
          jobData,
          { headers: { Authorization: `Bearer ${token}` }}
        );
      } else {
        res = await axios.post(
          `${API_BASE_URL}/api/admin/jobs`,
          jobData,
          { headers: { Authorization: `Bearer ${token}` }}
        );
      }
      
      if (res.data.success) {
        alert(editingJob ? 'Job updated successfully' : 'Job created successfully');
        handleCloseModal();
        fetchJobs(token);
      }
    } catch (error) {
      console.error('Error saving job:', error);
      alert('Failed to save job');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }

    const token = sessionStorage.getItem('adminToken');
    try {
      const res = await axios.delete(`${API_BASE_URL}/api/admin/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setJobs(jobs.filter(job => job._id !== jobId));
        alert('Job deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting job:', error);
      alert('Failed to delete job');
    }
  };

  const handleToggleActive = async (jobId) => {
    const token = sessionStorage.getItem('adminToken');
    try {
      const res = await axios.patch(
        `${API_BASE_URL}/api/admin/jobs/${jobId}/toggle-active`,
        {},
        { headers: { Authorization: `Bearer ${token}` }}
      );
      
      if (res.data.success) {
        setJobs(jobs.map(job => 
          job._id === jobId ? res.data.job : job
        ));
      }
    } catch (error) {
      console.error('Error toggling job status:', error);
      alert('Failed to update job status');
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner-large"></div>
        <p>Loading Jobs...</p>
      </div>
    );
  }

  return (
    <>
      <header className='content-header'>
        <h1>Job Management</h1>
        <button onClick={() => handleOpenModal()} className='btn-add-job'>
          <i className="fas fa-plus"></i> Add New Job
        </button>
      </header>

      <div className='jobs-grid' style={{ maxHeight: '600px', overflowY: 'auto', padding: '10px' }}>
        {jobs.length === 0 ? (
          <div className='no-jobs'>
            <i className="fas fa-briefcase"></i>
            <p>No jobs found</p>
          </div>
        ) : (
          jobs.map(job => (
            <div key={job._id} className='job-card'>
              <div className='job-header'>
                <h3>{job.title}</h3>
                <span className={`status-badge ${job.isActive ? 'active' : 'inactive'}`}>
                  {job.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className='company'><i className="fas fa-building"></i> {job.company}</p>
              {job.location && <p className='location'><i className="fas fa-map-marker-alt"></i> {job.location}</p>}
              {job.salary && <p className='salary'><i className="fas fa-money-bill-wave"></i> {job.salary}</p>}
              <p className='type'><i className="fas fa-clock"></i> {job.type}</p>
              
              <div className='job-actions'>
                <button onClick={() => handleOpenModal(job)} className='btn-edit'>
                  <i className="fas fa-edit"></i> Edit
                </button>
                <button onClick={() => handleToggleActive(job._id)} className='btn-toggle-status'>
                  <i className={`fas fa-${job.isActive ? 'eye-slash' : 'eye'}`}></i>
                  {job.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button onClick={() => handleDeleteJob(job._id)} className='btn-delete-job'>
                  <i className="fas fa-trash"></i> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className='modal-overlay' onClick={handleCloseModal}>
          <div className='modal-content' onClick={(e) => e.stopPropagation()}>
            <div className='modal-header'>
              <h2>{editingJob ? 'Edit Job' : 'Add New Job'}</h2>
              <button onClick={handleCloseModal} className='btn-close'>
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className='job-form'>
              <div className='form-group'>
                <label>Job Title *</label>
                <input
                  type='text'
                  name='title'
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className='form-group'>
                <label>Company *</label>
                <input
                  type='text'
                  name='company'
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className='form-row'>
                <div className='form-group'>
                  <label>Location</label>
                  <input
                    type='text'
                    name='location'
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>

                <div className='form-group'>
                  <label>Salary</label>
                  <input
                    type='text'
                    name='salary'
                    value={formData.salary}
                    onChange={handleChange}
                    placeholder='e.g., $50,000 - $70,000'
                  />
                </div>
              </div>

              <div className='form-group'>
                <label>Job Type *</label>
                <select name='type' value={formData.type} onChange={handleChange} required>
                  <option value='Full-time'>Full-time</option>
                  <option value='Part-time'>Part-time</option>
                  <option value='Contract'>Contract</option>
                  <option value='Internship'>Internship</option>
                </select>
              </div>

              <div className='form-group'>
                <label>Description</label>
                <textarea
                  name='description'
                  value={formData.description}
                  onChange={handleChange}
                  rows='4'
                />
              </div>

              <div className='form-group'>
                <label>Requirements (one per line)</label>
                <textarea
                  name='requirements'
                  value={formData.requirements}
                  onChange={handleChange}
                  rows='5'
                  placeholder="Bachelor's degree in Computer Science&#10;3+ years of experience&#10;Strong communication skills"
                />
              </div>

              <div className='modal-footer'>
                <button type='button' onClick={handleCloseModal} className='btn-cancel'>
                  Cancel
                </button>
                <button type='submit' className='btn-save'>
                  <i className="fas fa-save"></i> {editingJob ? 'Update Job' : 'Create Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default JobsTab;