import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Admin.css';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('admin');
    navigate('/admin/login');
  };

  return (
    <aside className='admin-sidebar'>
      <div className='sidebar-header'>
        <h3><i className="fas fa-briefcase"></i> Job Portal Admin</h3>
      </div>
      
      <nav className='sidebar-nav'>
        <div 
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <i className="fas fa-chart-line"></i> Dashboard
        </div>
        <div 
          className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <i className="fas fa-users"></i> Users
        </div>
        <div 
          className={`nav-item ${activeTab === 'jobs' ? 'active' : ''}`}
          onClick={() => setActiveTab('jobs')}
        >
          <i className="fas fa-briefcase"></i> Jobs
        </div>
        <div 
          className={`nav-item ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          <i className="fas fa-file-alt"></i> Applications
        </div>
      </nav>
      
      <div className='sidebar-footer'>
        <button onClick={handleLogout} className='btn-logout'>
          <i className="fas fa-sign-out-alt"></i> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;