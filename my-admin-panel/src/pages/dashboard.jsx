import React from 'react';
import './Admin.css';

const DashboardTab = ({ stats, admin, setActiveTab }) => {
  return (
    <>
      <header className='content-header'>
        <h1>Dashboard Overview</h1>
        <div className='admin-profile'>
          <span>Welcome, <strong>{admin?.name || 'Admin'}</strong></span>
        </div>
      </header>

      <div className='stats-grid'>
        <div className='stat-card stat-users'>
          <div className='stat-icon'>
            <i className="fas fa-users"></i>
          </div>
          <div className='stat-details'>
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className='stat-card stat-jobs'>
          <div className='stat-icon'>
            <i className="fas fa-briefcase"></i>
          </div>
          <div className='stat-details'>
            <h3>{stats.totalJobs}</h3>
            <p>Total Jobs</p>
          </div>
        </div>

        <div className='stat-card stat-active'>
          <div className='stat-icon'>
            <i className="fas fa-check-circle"></i>
          </div>
          <div className='stat-details'>
            <h3>{stats.activeJobs}</h3>
            <p>Active Jobs</p>
          </div>
        </div>

        <div className='stat-card stat-admins'>
          <div className='stat-icon'>
            <i className="fas fa-user-shield"></i>
          </div>
          <div className='stat-details'>
            <h3>{stats.adminUsers}</h3>
            <p>Admin Users</p>
          </div>
        </div>
      </div>

      <div className='quick-actions'>
        <h2>Quick Actions</h2>
        <div className='actions-grid'>
          <button 
            onClick={() => setActiveTab('users')} 
            className='action-btn action-users'
          >
            <i className="fas fa-users"></i>
            <span>Manage Users</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('jobs')} 
            className='action-btn action-jobs'
          >
            <i className="fas fa-briefcase"></i>
            <span>Manage Jobs</span>
          </button>

          <button 
            onClick={() => setActiveTab('applications')} 
            className='action-btn action-applications'
          >
            <i className="fas fa-file-alt"></i>
            <span>View Applications</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default DashboardTab;