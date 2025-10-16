import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './login.css';

const EmailForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1: email, 2: verification code, 3: reset password
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendEmailCode = async (e) => {
    e.preventDefault();
    setMessage('Sending verification code to email...');
    setError('');
    setIsLoading(true);

    try {
      const res = await axios.post('http://localhost:8081/api/forgot-password/send-email-code', { email });
      if (res.data.success) {
        setMessage('Verification code sent to your email!');
        setStep(2);
      } else {
        setError(res.data.message || 'Failed to send verification code');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Something went wrong!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyEmailCode = async (e) => {
    e.preventDefault();
    setMessage('Verifying code...');
    setError('');
    setIsLoading(true);

    try {
      const res = await axios.post('http://localhost:8081/api/forgot-password/verify-email-code', {
        email,
        verificationCode
      });

      if (res.data.success) {
        setMessage('Code verified successfully!');
        setStep(3);
      } else {
        setError(res.data.message || 'Invalid code');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error verifying code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage('Resetting password...');
    setError('');
    setIsLoading(true);

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    try {
      const res = await axios.post('http://localhost:8081/api/forgot-password/reset-by-email', {
        email,
        verificationCode,
        newPassword
      });

      if (res.data.success) {
        setMessage('Password reset successful! Redirecting...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(res.data.message || 'Reset failed');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Reset failed');
    } finally {
      setIsLoading(false);
    }
  };

  const renderForm = () => {
    switch (step) {
      case 1:
        return (
          <form className="card p-4 shadow" onSubmit={handleSendEmailCode}>
            <h4 className="text-center mb-3">Forgot Password (Email)</h4>
            <input
              type="email"
              className="form-control mb-3"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
            {message && <p className="text-info">{message}</p>}
            {error && <p className="text-danger">{error}</p>}
            <div className="d-flex justify-content-between">
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/login')}>
                Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Send Code'}
              </button>
            </div>
            <div className="mt-3 text-center">
              <button 
                type="button" 
                className="btn btn-link" 
                onClick={() => navigate('/mobile-forgot-password')}
              >
                Use Mobile Instead
              </button>
            </div>
          </form>
        );
      case 2:
        return (
          <form className="card p-4 shadow" onSubmit={handleVerifyEmailCode}>
            <h4 className="text-center mb-3">Enter Email Verification Code</h4>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter verification code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              required
              disabled={isLoading}
            />
            {message && <p className="text-info">{message}</p>}
            {error && <p className="text-danger">{error}</p>}
            <div className="d-flex justify-content-between">
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </form>
        );
      case 3:
        return (
          <form className="card p-4 shadow" onSubmit={handleResetPassword}>
            <h4 className="text-center mb-3">Reset Your Password</h4>
            <input
              type="password"
              className="form-control mb-3"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              disabled={isLoading}
            />
            <input
              type="password"
              className="form-control mb-3"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={isLoading}
            />
            {message && <p className="text-info">{message}</p>}
            {error && <p className="text-danger">{error}</p>}
            <div className="d-flex justify-content-between">
              <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>
                Back
              </button>
              <button type="submit" className="btn btn-success" disabled={isLoading}>
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>
        );
      default:
        return null;
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">{renderForm()}</div>
    </div>
  );
};

export default EmailForgotPassword;