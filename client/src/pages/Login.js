import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './login.css';
import bgImage from '../images/job.jpg';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
  
    try {
      // Make sure the port matches your backend server (8083)
      const res = await axios.post('http://localhost:8083/api/login', { email, password });
      
      if (res.data.success) {
        // Store token and user details in localStorage
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user || { email }));
        
        // Small delay to show loading state
        setTimeout(() => {
          setLoading(false);
          navigate('/jobs');
        }, 500);
      } else {
        setLoading(false);
        setError(res.data.message || "Login failed");
      }
    } catch (err) {
      setLoading(false);
      
      // Handle different error scenarios
      if (err.response) {
        // Server responded with an error
        setError(err.response.data.message || "Invalid email or password");
      } else if (err.request) {
        // No response received
        setError("Server not responding. Please try again later.");
      } else {
        // Request error
        setError("Login failed. Please try again.");
      }
      
      console.error("Login Error:", err);
    }
  };

  // For development purposes: Quick login function
  const handleDemoLogin = () => {
    setEmail('demo@example.com');
    setPassword('password123');
  };
  
  return (
    <div className='login-page' style={{
      backgroundImage: `url(${bgImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2rem',
    }}>
      <div className="navbar-custom">
        <div className="scroll-text">
          Welcome to the Job Portal Application – Please Login!
        </div>
      </div>

      <div className='login-container'>
        <form className='card p-4 shadow' onSubmit={handleLogin}>
          <h3 className='text-center mb-3'>
            Best<span style={{ color: '#2563eb' }}>Jobs</span>Online
          </h3>
          
          <div className='mb-3'>
            <label className='form-label'>Email Address</label>
            <input
              type='email'
              className='form-control'
              placeholder='Enter your email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className='mb-3'>
            <label className='form-label'>Password</label>
            <input
              type='password'
              className='form-control'
              placeholder='Enter your password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="text-end mt-1">
              <Link to="/forgot-password" className="small text-primary">Forgot Password?</Link>
            </div>
          </div>
          
          {error && (
            <div className='alert alert-danger py-2' role="alert">
              {error}
            </div>
          )}
          
          <div className='d-flex justify-content-between align-items-center mt-3'>
            <p className='mb-0'>
              Not a user? <Link to='/register'>Register Here!</Link>
            </p>
            <button 
              type='submit' 
              className='btn btn-primary'
              disabled={loading}
            >
              {loading ? (
                <span>
                  <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                  Logging in...
                </span>
              ) : 'Login'}
            </button>
          </div>
          
          <div className="text-center mt-3">
            <button 
              type="button" 
              className="btn btn-link btn-sm text-secondary"
              onClick={handleDemoLogin}
            >
              Use Demo Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;