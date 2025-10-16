import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Admin.css';

const API_BASE_URL = "http://localhost:8083";

const ApplicationsTab = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = sessionStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchApplications(token);
  }, [navigate]);

  const fetchApplications = async (token) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/applications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setApplications(res.data.applications);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching applications:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        sessionStorage.removeItem('adminToken');
        navigate('/admin/login');
      }
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    const token = sessionStorage.getItem('adminToken');
    try {
      const res = await axios.patch(
        `${API_BASE_URL}/api/admin/applications/${appId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      
      if (res.data.success) {
        setApplications(applications.map(app => 
          app._id === appId ? res.data.application : app
        ));
        alert('Application status updated successfully');
        setShowDetailsModal(false);
        fetchApplications(token);
      }
    } catch (error) {
      console.error('Error updating application status:', error);
      alert('Failed to update application status');
    }
  };

  const viewApplicationDetails = (application) => {
    setSelectedApplication(application);
    setShowDetailsModal(true);
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedApplication(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      'Applied': 'badge-applied',
      'Shortlisted': 'badge-shortlisted',
      'Interview': 'badge-interview',
      'Selected': 'badge-selected',
      'Rejected': 'badge-rejected'
    };
    return colors[status] || 'badge-default';
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.jobId?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.jobId?.company?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'All' || app.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner-large"></div>
        <p>Loading Applications...</p>
      </div>
    );
  }

  return (
    <>
      <header className='content-header'>
        <h1>Application Management</h1>
        <div className='header-actions'>
          <div className='search-box'>
            <i className="fas fa-search"></i>
            <input
              type='text'
              placeholder='Search by name, email, job title...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className='filter-select'
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value='All'>All Status</option>
            <option value='Applied'>Applied</option>
            <option value='Shortlisted'>Shortlisted</option>
            <option value='Interview'>Interview</option>
            <option value='Selected'>Selected</option>
            <option value='Rejected'>Rejected</option>
          </select>
        </div>
      </header>

      <div className='applications-stats'>
        <div className='stat-mini'>
          <strong>{applications.length}</strong>
          <span>Total Applications</span>
        </div>
        <div className='stat-mini'>
          <strong>{applications.filter(a => a.status === 'Applied').length}</strong>
          <span>New Applications</span>
        </div>
        <div className='stat-mini'>
          <strong>{applications.filter(a => a.status === 'Shortlisted').length}</strong>
          <span>Shortlisted</span>
        </div>
        <div className='stat-mini'>
          <strong>{applications.filter(a => a.status === 'Interview').length}</strong>
          <span>Interview</span>
        </div>
        <div className='stat-mini'>
          <strong>{applications.filter(a => a.status === 'Selected').length}</strong>
          <span>Selected</span>
        </div>
      </div>

      <div className='table-container' style={{ maxHeight: '600px', overflowY: 'auto' }}>
        <table className='admin-table'>
          <thead>
            <tr>
              <th>Applicant Name</th>
              <th>Email</th>
              <th>Job Title</th>
              <th>Company</th>
              <th>Applied Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredApplications.length === 0 ? (
              <tr>
                <td colSpan="7" className='text-center'>No applications found</td>
              </tr>
            ) : (
              filteredApplications.map(app => (
                <tr key={app._id}>
                  <td>{app.userName || app.userId?.name || 'N/A'}</td>
                  <td>{app.userEmail || app.userId?.email || 'N/A'}</td>
                  <td>{app.jobId?.title || 'N/A'}</td>
                  <td>{app.jobId?.company || 'N/A'}</td>
                  <td>{formatDate(app.appliedAt)}</td>
                  <td>
                    <span className={`badge ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => viewApplicationDetails(app)}
                      className='btn-view'
                      title='View Details'
                    >
                      <i className="fas fa-eye"></i> View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Application Details Modal */}
      {showDetailsModal && selectedApplication && (
        <div className='modal-overlay' onClick={closeDetailsModal}>
          <div className='modal-content application-modal' onClick={(e) => e.stopPropagation()} 
               style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <div className='modal-header'>
              <h2>Application Details</h2>
              <button onClick={closeDetailsModal} className='btn-close'>
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className='application-details' style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              <div className='detail-section'>
                <h3><i className="fas fa-briefcase"></i> Job Information</h3>
                <div className='detail-grid'>
                  <div className='detail-item'>
                    <label>Job Title:</label>
                    <span>{selectedApplication.jobId?.title || 'N/A'}</span>
                  </div>
                  <div className='detail-item'>
                    <label>Company:</label>
                    <span>{selectedApplication.jobId?.company || 'N/A'}</span>
                  </div>
                  <div className='detail-item'>
                    <label>Location:</label>
                    <span>{selectedApplication.jobId?.location || 'N/A'}</span>
                  </div>
                  <div className='detail-item'>
                    <label>Job Type:</label>
                    <span>{selectedApplication.jobId?.type || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className='detail-section'>
                <h3><i className="fas fa-user"></i> Applicant Information</h3>
                <div className='detail-grid'>
                  <div className='detail-item'>
                    <label>Name:</label>
                    <span>{selectedApplication.userName || selectedApplication.userId?.name || 'N/A'}</span>
                  </div>
                  <div className='detail-item'>
                    <label>Email:</label>
                    <span>{selectedApplication.userEmail || selectedApplication.userId?.email || 'N/A'}</span>
                  </div>
                  <div className='detail-item'>
                    <label>Mobile:</label>
                    <span>{selectedApplication.userMobile || selectedApplication.userId?.mobile || 'N/A'}</span>
                  </div>
                  <div className='detail-item'>
                    <label>Applied On:</label>
                    <span>{formatDate(selectedApplication.appliedAt)}</span>
                  </div>
                </div>
              </div>

              <div className='detail-section'>
                <h3><i className="fas fa-file-alt"></i> Application Details</h3>
                <div className='detail-item full-width'>
                  <label>Resume:</label>
                  {selectedApplication.resume ? (
                    <a 
                      href={selectedApplication.resume} 
                      target='_blank' 
                      rel='noopener noreferrer'
                      className='resume-link'
                    >
                      <i className="fas fa-external-link-alt"></i> View Resume
                    </a>
                  ) : (
                    <span>No resume provided</span>
                  )}
                </div>
                {selectedApplication.coverLetter && (
                  <div className='detail-item full-width'>
                    <label>Cover Letter:</label>
                    <div className='cover-letter'>
                      {selectedApplication.coverLetter}
                    </div>
                  </div>
                )}
              </div>

              <div className='detail-section'>
                <h3><i className="fas fa-tasks"></i> Update Application Status</h3>
                <div className='status-update'>
                  <label>Current Status: 
                    <span className={`badge ${getStatusColor(selectedApplication.status)}`}>
                      {selectedApplication.status}
                    </span>
                  </label>
                  <div className='status-buttons'>
                    {['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map(status => (
                      <button
                        key={status}
                        onClick={() => handleUpdateStatus(selectedApplication._id, status)}
                        className={`btn-status ${selectedApplication.status === status ? 'active' : ''}`}
                        disabled={selectedApplication.status === status}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className='modal-footer'>
              <button onClick={closeDetailsModal} className='btn-cancel'>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ApplicationsTab;