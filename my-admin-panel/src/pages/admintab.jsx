import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './sidebar';
import DashboardTab from './dashboard';
import UsersTab from './usertab';
import JobsTab from './jobstab';
import ApplicationsTab from './Application';
import './admin.css';

const API_BASE_URL = "http://localhost:8083";

const AdminPanel = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    activeJobs: 0,
    adminUsers: 0
  });
  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();

  useEffect(() => {
    const adminData = JSON.parse(sessionStorage.getItem('admin'));
    const token = sessionStorage.getItem('adminToken');
    
    if (!token || !adminData) {
      navigate('/admin/login');
      return;
    }
    
    setAdmin(adminData);
    fetchStats(token);
  }, [navigate]);

  const fetchStats = async (token) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setStats(res.data.stats);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        sessionStorage.removeItem('adminToken');
        sessionStorage.removeItem('admin');
        navigate('/admin/login');
      }
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner-large"></div>
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className='admin-dashboard'>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className='admin-content'>
        {activeTab === 'dashboard' && (
          <DashboardTab stats={stats} admin={admin} setActiveTab={setActiveTab} />
        )}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'jobs' && <JobsTab />}
        {activeTab === 'applications' && <ApplicationsTab />}
      </main>
    </div>
  );
};

export default AdminPanel;