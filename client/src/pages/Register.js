import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './register.css';
import bgImage from '../images/job.jpg';

// Set your API base URL here - make sure this matches your server address
const API_BASE_URL = "http://localhost:8083"; // Update this to match your server port

const Register = () => {
  const navigate = useNavigate();
  
  const countryCodes = [
    { country: 'India', code: '+91' },
    { country: 'USA', code: '+1' },
    { country: 'UK', code: '+44' },
    { country: 'Canada', code: '+1' },
    { country: 'Australia', code: '+61' },
  ];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    countryCode: '+91',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { name, email, countryCode, mobileNumber, password, confirmPassword } = formData;
    
    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    // Validate mobile number
    if (mobileNumber.trim() === '') {
      setError('Mobile number is required');
      setLoading(false);
      return;
    }
    
    // Prepare the data for submission
    const fullMobileNumber = `${countryCode}${mobileNumber}`;
    
    // Create the payload
    const payload = {
      name,
      email,
      mobileNumber: fullMobileNumber,
      password
    };

    console.log("Submitting registration data:", payload);
    
    try {
      // Make the API request
      const response = await axios.post(
        `${API_BASE_URL}/api/register`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      console.log("Registration success:", response.data);

      // Show success message
      alert("User registered successfully!");
      
      // Reset form or navigate to login
      setFormData({
        name: '',
        email: '',
        countryCode: '+91',
        mobileNumber: '',
        password: '',
        confirmPassword: '',
      });
      
      // Optional: Navigate to login page
      navigate('/login');
      
    } catch (err) {
      console.error("Registration Error:", err);
      
      // Handle different error scenarios
      if (err.response) {
        // The server responded with an error status
        setError(err.response.data?.message || "Server error. Please try again later.");
        console.error("Server response error:", err.response.data);
      } else if (err.request) {
        // The request was made but no response was received
        setError("No response from server. Please check your internet connection.");
        console.error("No response error:", err.request);
      } else {
        // Something else caused the error
        setError("Error preparing request. Please try again.");
        console.error("Request setup error:", err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='form-container' style={{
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
        <div className="scroll-text" >
          Welcome to the Job Portal Application - Register Now!
        </div>
      </div>

      <form className='card p-3' onSubmit={handleSubmit} style={{ backgroundColor: 'white', borderRadius: '10px' }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <h3 className='text-center mb-3'>Register</h3>

          {error && <div className="alert alert-danger">{error}</div>}

          {/* Name */}
          <div className="mb-1">
            <label htmlFor="name" className="form-label">Name</label>
            <input type="text" className="form-control" id="name" name="name" value={formData.name} onChange={handleChange} required />
          </div>

          {/* Email */}
          <div className="mb-1">
            <label htmlFor="email" className="form-label">Email address</label>
            <input type="email" className="form-control" id="email" name="email" value={formData.email} onChange={handleChange} required />
            <div id="emailHelp" className="form-text">We'll never share your email with anyone else.</div>
          </div>

          {/* Mobile Number */}
          <div className="mb-1">
            <label htmlFor="mobileNumber" className="form-label">Mobile Number</label>
            <div className="input-group">
              <select className="form-select" style={{ maxWidth: '150px' }} name="countryCode" value={formData.countryCode} onChange={handleChange} required>
                {countryCodes.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.country} ({country.code})
                  </option>
                ))}
              </select>
              <input type="tel" className="form-control" id="mobileNumber" name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} placeholder="Enter mobile number" required />
            </div>
          </div>

          {/* Password */}
          <div className="mb-1">
            <label htmlFor="password" className="form-label">Password</label>
            <input type="password" className="form-control" id="password" name="password" value={formData.password} onChange={handleChange} required />
          </div>

          {/* Confirm Password */}
          <div className="mb-1">
            <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
            <input type="password" className="form-control" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
          </div>

          {/* Checkbox */}
          <div className="mb-1 form-check">
            <input type="checkbox" className="form-check-input" id="exampleCheck1" required />
            <label className="form-check-label" htmlFor="exampleCheck1">I agree to Terms and Conditions</label>
          </div>

          {/* Submit Button */}
          <div className='d-flex justify-content-between'>
            <p>Already registered? <Link to='/login'>Login</Link></p>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </div>
      </form>

      {/* Login Button (top right) */}
      <div style={{ position: 'absolute', top: '90px', right: '20px' }}>
        <Link to="/login" className="btn" style={{
          backgroundColor: '#006400',
          color: 'white',
          fontSize: '1.2rem',
          padding: '10px 24px',
          border: 'none'
        }}>
          Login
        </Link>
      </div>
    </div>
  );
};

export default Register;