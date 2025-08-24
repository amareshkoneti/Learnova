import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Password confirmation validation
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Password strength validation
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    try {
      await axios.post("http://localhost:5000/api/signup", { email, password });
      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError("Email already exists or registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6 col-lg-5">
        <div className="card border-0 shadow-lg" style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          overflow: 'hidden'
        }}>
          {/* Header with gradient */}
          <div className="card-header text-center py-4 border-0" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }}>
            <div className="mb-3">
              <i className="fas fa-user-plus" style={{ fontSize: '2.5rem' }}></i>
            </div>
            <h3 className="mb-0 fw-bold">Join Learnova</h3>
            <p className="mb-0 opacity-75">Start your AI-powered learning journey</p>
          </div>

          <div className="card-body p-5">
            <form onSubmit={handleSubmit}>
              {/* Email Input */}
              <div className="mb-4">
                <label className="form-label text-muted fw-semibold">
                  <i className="fas fa-envelope me-2"></i>
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    borderRadius: '15px',
                    border: '2px solid #e5e7eb',
                    padding: '12px 20px',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                    background: '#f9fafb'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    e.target.style.background = 'white';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                    e.target.style.background = '#f9fafb';
                  }}
                />
              </div>

              {/* Password Input */}
              <div className="mb-4">
                <label className="form-label text-muted fw-semibold">
                  <i className="fas fa-lock me-2"></i>
                  Password
                </label>
                <input
                  type="password"
                  className="form-control form-control-lg"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength="6"
                  style={{
                    borderRadius: '15px',
                    border: '2px solid #e5e7eb',
                    padding: '12px 20px',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                    background: '#f9fafb'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    e.target.style.background = 'white';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                    e.target.style.background = '#f9fafb';
                  }}
                />
                <small className="text-muted mt-1 d-block">
                  <i className="fas fa-info-circle me-1"></i>
                  Minimum 6 characters required
                </small>
              </div>

              {/* Confirm Password Input */}
              <div className="mb-4">
                <label className="form-label text-muted fw-semibold">
                  <i className="fas fa-shield-alt me-2"></i>
                  Confirm Password
                </label>
                <input
                  type="password"
                  className="form-control form-control-lg"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  style={{
                    borderRadius: '15px',
                    border: '2px solid #e5e7eb',
                    padding: '12px 20px',
                    fontSize: '16px',
                    transition: 'all 0.3s ease',
                    background: '#f9fafb'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    e.target.style.background = 'white';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                    e.target.style.background = '#f9fafb';
                  }}
                />
              </div>

              {/* Success Message */}
              {success && (
                <div className="alert alert-success d-flex align-items-center mb-4" style={{
                  borderRadius: '15px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
                  color: '#16a34a'
                }}>
                  <i className="fas fa-check-circle me-2"></i>
                  {success}
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="alert alert-danger d-flex align-items-center mb-4" style={{
                  borderRadius: '15px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                  color: '#dc2626'
                }}>
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  {error}
                </div>
              )}

              {/* Terms and Conditions */}
              <div className="mb-4">
                <div className="form-check">
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    id="termsCheck" 
                    required
                    style={{
                      transform: 'scale(1.2)',
                      accentColor: '#667eea'
                    }}
                  />
                  <label className="form-check-label text-muted ms-2" htmlFor="termsCheck">
                    I agree to the{' '}
                    <span className="text-primary fw-semibold" style={{ color: '#667eea !important' }}>
                      Terms of Service
                    </span>
                    {' '}and{' '}
                    <span className="text-primary fw-semibold" style={{ color: '#667eea !important' }}>
                      Privacy Policy
                    </span>
                  </label>
                </div>
              </div>

              {/* Signup Button */}
              <button 
                type="submit" 
                className="btn btn-lg w-100 mb-4 fw-semibold"
                disabled={loading}
                style={{
                  background: loading ? '#9ca3af' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  borderRadius: '15px',
                  padding: '12px',
                  color: 'white',
                  fontSize: '16px',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
                  }
                }}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin me-2"></i>
                    Creating Account...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-plus me-2"></i>
                    Create Account
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="text-center mb-4">
                <div className="d-flex align-items-center">
                  <hr className="flex-grow-1" />
                  <span className="px-3 text-muted small">or</span>
                  <hr className="flex-grow-1" />
                </div>
              </div>

              {/* Login Link */}
              <div className="text-center">
                <p className="text-muted mb-0">
                  Already have an account?{' '}
                  <Link 
                    to="/login" 
                    className="text-decoration-none fw-semibold"
                    style={{ 
                      color: '#667eea',
                      transition: 'color 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.color = '#5a67d8'}
                    onMouseLeave={(e) => e.target.style.color = '#667eea'}
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* Additional Benefits Card */}
        <div className="mt-4">
          <div className="card border-0" style={{
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(10px)',
            borderRadius: '15px'
          }}>
            <div className="card-body py-3">
              <div className="row text-center">
                <div className="col-4">
                  <small className="text-muted">
                    <i className="fas fa-route text-primary me-1" style={{ color: '#667eea !important' }}></i>
                    <br />Custom Roadmaps
                  </small>
                </div>
                <div className="col-4">
                  <small className="text-muted">
                    <i className="fas fa-tasks text-success me-1"></i>
                    <br />Level Unlock
                  </small>
                </div>
                <div className="col-4">
                  <small className="text-muted">
                    <i className="fas fa-comments text-info me-1"></i>
                    <br />AI Support
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;