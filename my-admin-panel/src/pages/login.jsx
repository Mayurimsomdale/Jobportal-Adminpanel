import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Admin.css';

const API_BASE_URL = "http://localhost:8083";

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
  
    try {
      const res = await axios.post(`${API_BASE_URL}/api/admin/login`, { 
        email, 
        password 
      });
      
      if (res.data.success) {
        sessionStorage.setItem('adminToken', res.data.token);
        sessionStorage.setItem('admin', JSON.stringify(res.data.admin));
        
        setTimeout(() => {
          setLoading(false);
          navigate('/admin/dashboard');
        }, 500);
      } else {
        setLoading(false);
        setError(res.data.message || "Login failed");
      }
    } catch (err) {
      setLoading(false);
      
      if (err.response) {
        setError(err.response.data.message || "Invalid credentials or unauthorized access");
      } else if (err.request) {
        setError("Server not responding. Please try again later.");
      } else {
        setError("Login failed. Please try again.");
      }
      
      console.error("Admin Login Error:", err);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (registerData.password !== registerData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/admin/register`, {
        name: registerData.name,
        email: registerData.email,
        password: registerData.password
      });

      if (res.data.success) {
        setError('');
        alert('Registration successful! Please login.');
        setIsRegister(false);
        setRegisterData({ name: '', email: '', password: '', confirmPassword: '' });
      } else {
        setError(res.data.message || "Registration failed");
      }
    } catch (err) {
      if (err.response) {
        setError(err.response.data.message || "Registration failed");
      } else {
        setError("Registration failed. Please try again.");
      }
      console.error("Admin Register Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='admin-login-page'>
      <div className='admin-login-wrapper'>
        {/* Left Side - Branding */}
        <div className='admin-left-side'>
          <div className='admin-branding'>
            <div className='admin-logo'>
              <i className="fas fa-briefcase"></i>
            </div>
            <h1>Job Portal</h1>
            <p>Administration Dashboard</p>
            <div className='admin-description'>
              <p>Manage users, jobs, and portal settings with ease. Complete control over your job portal application.</p>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className='admin-right-side'>
          <div className='admin-form-container'>
            {!isRegister ? (
              <>
                <div className='form-header'>
                  <h2><i className="fas fa-sign-in-alt"></i> Admin Login</h2>
                  <p>Sign in to your account</p>
                </div>

                <form onSubmit={handleLogin}>
                  <div className='form-group'>
                    <label>Email Address</label>
                    <input
                      type='email'
                      className='form-control'
                      placeholder='admin@example.com'
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className='form-group'>
                    <label>Password</label>
                    <input
                      type='password'
                      className='form-control'
                      placeholder='Enter your password'
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  
                  {error && (
                    <div className='alert alert-danger'>
                      <i className="fas fa-exclamation-circle"></i> {error}
                    </div>
                  )}
                  
                  <button 
                    type='submit' 
                    className='btn-admin-login'
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner"></span>
                        Logging in...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt"></i> Login to Dashboard
                      </>
                    )}
                  </button>
                </form>

                <div className='form-footer'>
                  <p>Don't have an account? <button type='button' onClick={() => setIsRegister(true)} className='link-btn'>Register here</button></p>
                </div>
              </>
            ) : (
              <>
                <div className='form-header'>
                  <h2><i className="fas fa-user-plus"></i> Admin Registration</h2>
                  <p>Create a new admin account</p>
                </div>

                <form onSubmit={handleRegister}>
                  <div className='form-group'>
                    <label>Full Name</label>
                    <input
                      type='text'
                      className='form-control'
                      placeholder='John Doe'
                      value={registerData.name}
                      onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                      required
                    />
                  </div>

                  <div className='form-group'>
                    <label>Email Address</label>
                    <input
                      type='email'
                      className='form-control'
                      placeholder='admin@example.com'
                      value={registerData.email}
                      onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className='form-group'>
                    <label>Password</label>
                    <input
                      type='password'
                      className='form-control'
                      placeholder='Enter password'
                      value={registerData.password}
                      onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                      required
                    />
                  </div>

                  <div className='form-group'>
                    <label>Confirm Password</label>
                    <input
                      type='password'
                      className='form-control'
                      placeholder='Confirm password'
                      value={registerData.confirmPassword}
                      onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
                      required
                    />
                  </div>
                  
                  {error && (
                    <div className='alert alert-danger'>
                      <i className="fas fa-exclamation-circle"></i> {error}
                    </div>
                  )}
                  
                  <button 
                    type='submit' 
                    className='btn-admin-login'
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner"></span>
                        Registering...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-user-plus"></i> Create Account
                      </>
                    )}
                  </button>
                </form>

                <div className='form-footer'>
                  <p>Already have an account? <button type='button' onClick={() => setIsRegister(false)} className='link-btn'>Login here</button></p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;