  import React, { useEffect, useState } from 'react';
  import './jobs.css';
  import { Link, useNavigate } from 'react-router-dom';
  import axios from 'axios';

  const API_BASE_URL = "http://localhost:8083";

  const Jobs = () => {
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [search, setSearch] = useState('');
    const [location, setLocation] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedJob, setSelectedJob] = useState(null);
    const [showJobDetails, setShowJobDetails] = useState(false);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [applying, setApplying] = useState(false);
    const [userToken, setUserToken] = useState(null);
    const navigate = useNavigate();

    const [applyFormData, setApplyFormData] = useState({
      resumeLink: '',
      resumeFile: null,
      resumePreview: null,
      uploadType: 'file', // 'file' or 'link'
      coverLetter: ''
    });

    // Fetch user token from localStorage
    useEffect(() => {
      const token = localStorage.getItem('token');
      setUserToken(token);
      fetchJobs();
    }, []);

    const fetchJobs = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await axios.get(`${API_BASE_URL}/api/jobs`);
        
        if (response.data.success) {
          let jobs = response.data.jobs;
          
          // Filter by search term
          if (search.trim()) {
            jobs = jobs.filter(job => 
              job.title?.toLowerCase().includes(search.toLowerCase()) ||
              job.company?.toLowerCase().includes(search.toLowerCase()) ||
              job.description?.toLowerCase().includes(search.toLowerCase())
            );
          }
          
          // Filter by location
          if (location.trim()) {
            jobs = jobs.filter(job =>
              job.location?.toLowerCase().includes(location.toLowerCase())
            );
          }
          
          setFilteredJobs(jobs);
        }
      } catch (err) {
        console.error('Error fetching jobs:', err);
        setError('Failed to load jobs. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    const handleSearch = () => {
      fetchJobs();
    };

    const viewJobDetails = (job) => {
      setSelectedJob(job);
      setShowJobDetails(true);
    };

    const closeJobDetails = () => {
      setShowJobDetails(false);
    };

    const openApplyModal = (job) => {
      if (!userToken) {
        alert('Please login to apply for jobs');
        navigate('/login');
        return;
      }
      setSelectedJob(job);
      setShowApplyModal(true);
      setApplyFormData({ 
        resumeLink: '', 
        resumeFile: null,
        resumePreview: null,
        uploadType: 'file',
        coverLetter: '' 
      });
    };

    const closeApplyModal = () => {
      setShowApplyModal(false);
      setApplyFormData({ 
        resumeLink: '', 
        resumeFile: null,
        resumePreview: null,
        uploadType: 'file',
        coverLetter: '' 
      });
    };

    const handleApplyChange = (e) => {
      const { name, value } = e.target;
      setApplyFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        // Validate file type
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedTypes.includes(file.type)) {
          alert('Please upload a PDF or Word document');
          e.target.value = '';
          return;
        }
        
        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
          alert('File size should be less than 5MB');
          e.target.value = '';
          return;
        }
        
        // Create preview for PDF
        const reader = new FileReader();
        reader.onloadend = () => {
          setApplyFormData(prev => ({ 
            ...prev, 
            resumeFile: file,
            resumePreview: reader.result
          }));
        };
        reader.readAsDataURL(file);
      }
    };

    const handleRemoveFile = () => {
      setApplyFormData(prev => ({ 
        ...prev, 
        resumeFile: null,
        resumePreview: null
      }));
    };

    const handleSubmitApplication = async (e) => {
      e.preventDefault();
      
      // Validation
      if (applyFormData.uploadType === 'file' && !applyFormData.resumeFile) {
        alert('Please upload your resume file');
        return;
      }
      
      if (applyFormData.uploadType === 'link' && !applyFormData.resumeLink.trim()) {
        alert('Please provide your resume link');
        return;
      }

      setApplying(true);

      try {
        // If file upload, send as FormData
        if (applyFormData.uploadType === 'file') {
          const formData = new FormData();
          formData.append('jobId', selectedJob._id);
          formData.append('resume', applyFormData.resumeFile);
          formData.append('coverLetter', applyFormData.coverLetter);
          
          const response = await axios.post(
            `${API_BASE_URL}/api/apply`,
            formData,
            {
              headers: {
                Authorization: `Bearer ${userToken}`,
                'Content-Type': 'multipart/form-data'
              }
            }
          );
          
          if (response.data.success) {
            alert('Application submitted successfully!');
            closeApplyModal();
          }
        } else {
          // If link, send as JSON
          const response = await axios.post(
            `${API_BASE_URL}/api/apply`,
            {
              jobId: selectedJob._id,
              resume: applyFormData.resumeLink,
              coverLetter: applyFormData.coverLetter
            },
            {
              headers: {
                Authorization: `Bearer ${userToken}`
              }
            }
          );

          if (response.data.success) {
            alert('Application submitted successfully!');
            closeApplyModal();
          }
        }
      } catch (err) {
        console.error('Error submitting application:', err);
        alert(err.response?.data?.message || 'Failed to submit application');
      } finally {
        setApplying(false);
      }
    };

    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const getFileIcon = (fileName) => {
      if (fileName.endsWith('.pdf')) return '📄';
      if (fileName.endsWith('.doc') || fileName.endsWith('.docx')) return '📝';
      return '📎';
    };

    const JobDetailsModal = ({ job }) => {
      if (!job) return null;
      
      return (
        <div className="job-details-modal" onClick={closeJobDetails}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{job.title}</h2>
              <button className="close-btn" onClick={closeJobDetails}>×</button>
            </div>
            
            <div className="company-info">
              <div>
                <h3>{job.company}</h3>
                <p className="location"><i className="fas fa-map-marker-alt"></i> {job.location || 'Remote'}</p>
                <p className="job-type"><i className="fas fa-clock"></i> {job.type}</p>
                {job.salary && <p className="salary"><i className="fas fa-money-bill-wave"></i> {job.salary}</p>}
                {job.createdAt && <p className="posted-date">Posted: {formatDate(job.createdAt)}</p>}
              </div>
            </div>
            
            <div className="job-description">
              <h3>Job Description</h3>
              <p>{job.description}</p>
            </div>
            
            {job.requirements && job.requirements.length > 0 && (
              <div className="requirements-section">
                <h3>Requirements</h3>
                <ul>
                  {job.requirements.map((req, index) => (
                    <li key={index}>{req}</li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="application-section">
              <button 
                className="apply-btn"
                onClick={() => {
                  closeJobDetails();
                  openApplyModal(job);
                }}
              >
                Apply Now <span className="arrow">→</span>
              </button>
            </div>
          </div>
        </div>
      );
    };

    const ApplyModal = ({ job }) => {
      if (!job) return null;

      return (
        <div className="apply-modal" onClick={closeApplyModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply for {job.title}</h2>
              <button className="close-btn" onClick={closeApplyModal}>×</button>
            </div>

            <form onSubmit={handleSubmitApplication} className="apply-form">
              {/* Upload Type Selection */}
              <div className="form-group">
                <label>How would you like to submit your resume? *</label>
                <div className="upload-type-selector">
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="uploadType"
                      value="file"
                      checked={applyFormData.uploadType === 'file'}
                      onChange={handleApplyChange}
                    />
                    <span>Upload File</span>
                  </label>
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="uploadType"
                      value="link"
                      checked={applyFormData.uploadType === 'link'}
                      onChange={handleApplyChange}
                    />
                    <span>Provide Link</span>
                  </label>
                </div>
              </div>

              {/* File Upload Option */}
              {applyFormData.uploadType === 'file' && (
                <div className="form-group">
                  <label>Upload Resume *</label>
                  
                  {!applyFormData.resumeFile ? (
                    <div className="file-upload-area">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                        className="file-input"
                        id="resume-upload"
                        required
                      />
                      <label htmlFor="resume-upload" className="file-upload-label">
                        <div className="upload-icon">
                          <i className="fas fa-cloud-upload-alt"></i>
                        </div>
                        <p className="upload-text">Click to upload or drag and drop</p>
                        <p className="upload-subtext">PDF, DOC, DOCX (Max 5MB)</p>
                      </label>
                    </div>
                  ) : (
                    <div className="file-preview-card">
                      <div className="file-preview-header">
                        <div className="file-icon-large">
                          {getFileIcon(applyFormData.resumeFile.name)}
                        </div>
                        <div className="file-details">
                          <p className="file-name-large">{applyFormData.resumeFile.name}</p>
                          <p className="file-size-large">
                            {(applyFormData.resumeFile.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                        <button 
                          type="button"
                          onClick={handleRemoveFile}
                          className="btn-remove-file"
                          title="Remove file"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                      
                      {applyFormData.resumeFile.type === 'application/pdf' && applyFormData.resumePreview && (
                        <div className="pdf-preview">
                          <iframe
                            src={applyFormData.resumePreview}
                            title="Resume Preview"
                            className="pdf-preview-frame"
                          />
                          <div className="preview-overlay">
                            <p>Preview</p>
                          </div>
                        </div>
                      )}
                      
                      <div className="file-status">
                        <i className="fas fa-check-circle"></i>
                        <span>File ready to upload</span>
                      </div>
                    </div>
                  )}
                  
                  <small>Accepted formats: PDF, DOC, DOCX (Max 5MB)</small>
                </div>
              )}

              {/* Link Option */}
              {applyFormData.uploadType === 'link' && (
                <div className="form-group">
                  <label>Resume Link *</label>
                  <input
                    type="url"
                    name="resumeLink"
                    value={applyFormData.resumeLink}
                    onChange={handleApplyChange}
                    placeholder="https://example.com/your-resume.pdf"
                    required
                  />
                  <small>Provide a link to your resume (Google Drive, OneDrive, Dropbox, etc.)</small>
                </div>
              )}

              {/* Cover Letter */}
              <div className="form-group">
                <label>Cover Letter</label>
                <textarea
                  name="coverLetter"
                  value={applyFormData.coverLetter}
                  onChange={handleApplyChange}
                  placeholder="Tell us why you're interested in this position..."
                  rows="5"
                />
              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  onClick={closeApplyModal} 
                  className="btn-cancel"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-apply"
                  disabled={applying}
                >
                  {applying ? (
                    <>
                      <span className="spinner-small"></span>
                      Submitting...
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      );
    };

    return (
      <div className="jobs-container">
        <h1 className="main-heading">Best<span>Jobs</span>Online</h1>
        
        <div className="search-bar">
          <input
            type="text"
            placeholder="Job Title or Company"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <button onClick={handleSearch}>🔍 SEARCH</button>
          <Link to="/" className="home-btn">HOME</Link>
        </div>
        
        <h2 className="sub-heading">
          Found {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''}
        </h2>
        
        <div className="table-wrapper">
          {loading ? (
            <div className="loading-spinner">Loading jobs...</div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : filteredJobs.length > 0 ? (
            <table className="job-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Title</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Posted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => (
                  <tr key={job._id}>
                    <td>{job.company || 'N/A'}</td>
                    <td>{job.title || 'N/A'}</td>
                    <td>{job.location || 'Remote'}</td>
                    <td>{job.type || 'Full-time'}</td>
                    <td>{job.createdAt ? formatDate(job.createdAt) : 'N/A'}</td>
                    <td>
                      <button 
                        className="view-btn" 
                        onClick={() => viewJobDetails(job)}
                      >
                        View ➤
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="no-results">No jobs found. Try adjusting your search criteria.</p>
          )}
        </div>

        {showJobDetails && <JobDetailsModal job={selectedJob} />}
        {showApplyModal && <ApplyModal job={selectedJob} />}
      </div>
    );
  };

  export default Jobs;