import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import GenerateRoadmap from "./pages/GenerateRoadmap";
import MyRoadmaps from "./pages/MyRoadmaps";
import RoadmapDetail from "./pages/RoadmapDetail";   

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <Router>
      {/* Enhanced Professional Navbar */}
      <nav className="navbar navbar-expand-lg shadow-sm" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderBottom: '3px solid #5a67d8'
      }}>
        <div className="container-fluid px-4">
          {/* Brand with Icon */}
          <Link className="navbar-brand d-flex align-items-center text-white fw-bold fs-3" to="/" style={{
            textDecoration: 'none'
          }}>
            <div className="me-3 d-flex align-items-center justify-content-center" style={{
              width: '45px',
              height: '45px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '12px',
              backdropFilter: 'blur(10px)'
            }}>
              <i className="fas fa-brain" style={{ fontSize: '1.5rem' }}></i>
            </div>
            <span style={{ 
              background: 'linear-gradient(45deg, #fff, #f0f8ff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: '700'
            }}>
              Learnova
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="d-flex align-items-center gap-2">
            {!token ? (
              <>
                <Link 
                  className="btn btn-outline-light me-2 px-4 py-2 fw-semibold" 
                  to="/login"
                  style={{
                    borderRadius: '25px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    transition: 'all 0.3s ease',
                    backdropFilter: 'blur(10px)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.1)';
                    e.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'transparent';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  <i className="fas fa-sign-in-alt me-2"></i>
                  Login
                </Link>
                <Link 
                  className="btn text-dark px-4 py-2 fw-semibold" 
                  to="/signup"
                  style={{
                    background: 'linear-gradient(45deg, #fff, #f8f9ff)',
                    borderRadius: '25px',
                    border: 'none',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
                  }}
                >
                  <i className="fas fa-user-plus me-2"></i>
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link 
                  className="btn btn-outline-light me-2 px-4 py-2 fw-semibold" 
                  to="/roadmap/generate"
                  style={{
                    borderRadius: '25px',
                    border: '2px solid #4ade80',
                    background: 'rgba(74, 222, 128, 0.1)',
                    color: '#4ade80',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#4ade80';
                    e.target.style.color = 'white';
                    e.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(74, 222, 128, 0.1)';
                    e.target.style.color = '#4ade80';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  <i className="fas fa-route me-2"></i>
                  Generate
                </Link>
                <Link 
                  className="btn btn-outline-light me-2 px-4 py-2 fw-semibold" 
                  to="/roadmap/my"
                  style={{
                    borderRadius: '25px',
                    border: '2px solid #60a5fa',
                    background: 'rgba(96, 165, 250, 0.1)',
                    color: '#60a5fa',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#60a5fa';
                    e.target.style.color = 'white';
                    e.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(96, 165, 250, 0.1)';
                    e.target.style.color = '#60a5fa';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  <i className="fas fa-map me-2"></i>
                  My Roadmaps
                </Link>
                <button 
                  className="btn px-4 py-2 fw-semibold" 
                  onClick={handleLogout}
                  style={{
                    borderRadius: '25px',
                    border: '2px solid #ef4444',
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#ef4444';
                    e.target.style.color = 'white';
                    e.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(239, 68, 68, 0.1)';
                    e.target.style.color = '#ef4444';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  <i className="fas fa-sign-out-alt me-2"></i>
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content Container with Background */}
      <div style={{
        minHeight: 'calc(100vh - 76px)',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        position: 'relative'
      }}>
        {/* Decorative Background Elements */}
        <div style={{
          position: 'absolute',
          top: '10%',
          left: '10%',
          width: '200px',
          height: '200px',
          background: 'linear-gradient(45deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
          borderRadius: '50%',
          filter: 'blur(40px)',
          zIndex: 0
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '20%',
          right: '15%',
          width: '150px',
          height: '150px',
          background: 'linear-gradient(45deg, rgba(74, 222, 128, 0.1), rgba(96, 165, 250, 0.1))',
          borderRadius: '50%',
          filter: 'blur(30px)',
          zIndex: 0
        }}></div>

        <div className="container py-5" style={{ position: 'relative', zIndex: 1 }}>
          <Routes>
            <Route path="/" element={
              <div className="text-center">
                {/* Hero Section */}
                <div className="hero-section mb-5 p-5" style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '20px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)'
                }}>
                  <div className="mb-4">
                    <i className="fas fa-rocket" style={{ 
                      fontSize: '4rem', 
                      color: '#667eea',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}></i>
                  </div>
                  <h1 className="display-4 fw-bold mb-4" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: '800'
                  }}>
                    Welcome to Learnova
                  </h1>
                  <p className="lead text-muted mb-4 fs-5">
                    AI-Powered Personalized Learning Journey
                  </p>
                  <p className="text-secondary mb-4">
                    Generate custom roadmaps, learn at your own pace, then return to take quizzes and unlock the next level in your learning journey.
                  </p>
                  
                  {/* Feature Cards */}
                  <div className="row mt-5 g-4">
                    <div className="col-md-4">
                      <div className="card h-100 border-0" style={{
                        background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
                        borderRadius: '15px'
                      }}>
                        <div className="card-body text-center p-4">
                          <div className="mb-3">
                            <i className="fas fa-route" style={{ 
                              fontSize: '2.5rem',
                              color: '#667eea'
                            }}></i>
                          </div>
                          <h5 className="card-title fw-bold">Smart Roadmaps</h5>
                          <p className="card-text text-muted">AI-generated learning paths tailored to your level</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="card h-100 border-0" style={{
                        background: 'linear-gradient(135deg, rgba(74, 222, 128, 0.1), rgba(34, 197, 94, 0.1))',
                        borderRadius: '15px'
                      }}>
                        <div className="card-body text-center p-4">
                          <div className="mb-3">
                            <i className="fas fa-tasks" style={{ 
                              fontSize: '2.5rem',
                              color: '#22c55e'
                            }}></i>
                          </div>
                          <h5 className="card-title fw-bold">Quiz & Level Unlock</h5>
                          <p className="card-text text-muted">Complete assessments to unlock the next level</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="card h-100 border-0" style={{
                        background: 'linear-gradient(135deg, rgba(96, 165, 250, 0.1), rgba(59, 130, 246, 0.1))',
                        borderRadius: '15px'
                      }}>
                        <div className="card-body text-center p-4">
                          <div className="mb-3">
                            <i className="fas fa-comments" style={{ 
                              fontSize: '2.5rem',
                              color: '#3b82f6'
                            }}></i>
                          </div>
                          <h5 className="card-title fw-bold">Custom Chatbot Support</h5>
                          <p className="card-text text-muted">Get AI-powered assistance and guidance</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {!token && (
                    <div className="mt-5">
                      <Link 
                        to="/signup" 
                        className="btn btn-lg px-5 py-3 fw-semibold"
                        style={{
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          border: 'none',
                          borderRadius: '30px',
                          color: 'white',
                          boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'translateY(-3px)';
                          e.target.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.3)';
                        }}
                      >
                        Get Started Today
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            } />
            <Route path="/login" element={<Login setToken={setToken} />} />
            <Route path="/signup" element={<Signup />} />

            <Route
              path="/roadmap/generate"
              element={token ? <GenerateRoadmap token={token} /> : <Navigate to="/login" />}
            />
            <Route
              path="/roadmap/my"
              element={token ? <MyRoadmaps token={token} /> : <Navigate to="/login" />}
            />
            <Route
              path="/roadmap/:id"
              element={token ? <RoadmapDetail token={token} /> : <Navigate to="/login" />}
            />
          </Routes>
        </div>

        {/* Footer */}
        <footer className="text-center py-4 mt-5" style={{
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          borderTop: '1px solid rgba(255,255,255,0.2)',
          position: 'relative',
          zIndex: 1
        }}>
          <div className="container">
            <p className="text-muted mb-0">
              <i className="fas fa-brain me-2" style={{ color: '#667eea' }}></i>
              Powered by AI • Built for Learners
            </p>
          </div>
        </footer>
      </div>

      {/* Font Awesome CDN for Icons */}
      <link 
        rel="stylesheet" 
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
      />
    </Router>
  );
}

export default App;