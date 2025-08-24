import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const MyRoadmaps = ({ token }) => {
  const [roadmaps, setRoadmaps] = useState([]);
  const [roadmapsWithProgress, setRoadmapsWithProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRoadmapsWithProgress = async () => {
  try {
    // Fetch roadmaps
    const res = await axios.get("http://localhost:5000/api/my-roadmaps", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const roadmapsData = Array.isArray(res.data) ? res.data : [];
    setRoadmaps(roadmapsData);

    // Fetch progress for each roadmap
    const roadmapsWithProgressData = await Promise.all(
      roadmapsData.map(async (roadmap) => {
        try {
          const progressRes = await axios.get(
            `http://localhost:5000/api/progress/${roadmap._id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          const unlockedTopics = Array.isArray(progressRes.data.unlocked_topics)
            ? progressRes.data.unlocked_topics
            : [0]; // Default to [0] for initial unlock
          const totalTopics = roadmap.roadmap?.length || 0;
          // Exclude the first topic (index 0) from progress calculation
          const unlockedTopicsForProgress = unlockedTopics.filter(
            (index) => index !== 0
          );
          const totalTopicsForProgress = totalTopics > 0 ? totalTopics - 1 : 0; // Exclude first topic
          const progressPercentage =
            totalTopicsForProgress > 0
              ? Math.round(
                  (unlockedTopicsForProgress.length / totalTopicsForProgress) * 100
                )
              : 0;

          return {
            ...roadmap,
            unlockedTopics,
            progressPercentage,
            totalTopics,
            unlockedTopicsForProgress, // Store for display purposes
          };
        } catch (progressErr) {
          console.error(`Failed to fetch progress for roadmap ${roadmap._id}:`, progressErr);
          const totalTopics = roadmap.roadmap?.length || 0;
          return {
            ...roadmap,
            unlockedTopics: [0], // Default to [0] for initial unlock
            progressPercentage: 0,
            totalTopics,
            unlockedTopicsForProgress: [], // No progress if fetch fails
          };
        }
      })
    );

    setRoadmapsWithProgress(roadmapsWithProgressData);
  } catch (err) {
    setError("Failed to load roadmaps. Please try again.");
    console.error(err);
  } finally {
    setLoading(false);
  }
};
    fetchRoadmapsWithProgress();
  }, [token]);

  const getDifficultyColor = (level) => {
    const colors = {
      Beginner: '#22c55e',
      Intermediate: '#f59e0b', 
      Advanced: '#ef4444'
    };
    return colors[level] || '#667eea';
  };

  const getDifficultyIcon = (level) => {
    const icons = {
      Beginner: 'fas fa-seedling',
      Intermediate: 'fas fa-chart-line',
      Advanced: 'fas fa-rocket'
    };
    return icons[level] || 'fas fa-book';
  };

  const getProgressStatus = (progressPercentage) => {
    if (progressPercentage === 0) return { text: 'Not started', color: '#9ca3af', icon: 'fas fa-clock' };
    if (progressPercentage < 50) return { text: 'In progress', color: '#f59e0b', icon: 'fas fa-play' };
    if (progressPercentage < 100) return { text: 'Almost done', color: '#3b82f6', icon: 'fas fa-chart-line' };
    return { text: 'Completed', color: '#22c55e', icon: 'fas fa-check-circle' };
  };

  const handleCardHover = (e, isEntering) => {
    if (isEntering) {
      e.currentTarget.style.transform = 'translateY(-5px)';
      e.currentTarget.style.boxShadow = '0 15px 40px rgba(0,0,0,0.15)';
    } else {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
    }
  };

  const handleButtonHover = (e, isEntering) => {
    if (isEntering) {
      e.target.style.background = '#667eea';
      e.target.style.color = 'white';
      e.target.style.transform = 'translateY(-1px)';
    } else {
      e.target.style.background = 'transparent';
      e.target.style.color = '#667eea';
      e.target.style.transform = 'translateY(0)';
    }
  };

  const handleMainButtonHover = (e, isEntering) => {
    if (isEntering) {
      e.target.style.transform = 'translateY(-2px)';
      e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.4)';
    } else {
      e.target.style.transform = 'translateY(0)';
      e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="mb-4">
          <i className="fas fa-spinner fa-spin" style={{ 
            fontSize: '3rem',
            color: '#667eea'
          }}></i>
        </div>
        <h4 className="text-muted">Loading your roadmaps...</h4>
      </div>
    );
  }

  return (
    <div className="row">
      <div className="col-lg-10 mx-auto">
        {/* Header Section */}
        <div className="text-center mb-5">
          <div className="mb-4">
            <i className="fas fa-map" style={{ 
              fontSize: '3rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}></i>
          </div>
          <h2 className="fw-bold mb-3" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            My Learning Roadmaps
          </h2>
          <p className="text-muted lead">
            Continue your learning journey with your saved roadmaps
          </p>
        </div>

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

        {/* Roadmaps Grid */}
        {roadmapsWithProgress.length === 0 ? (
          // Empty State
          <div className="text-center py-5">
            <div className="card border-0 shadow-lg" style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
              borderRadius: '20px',
              maxWidth: '500px',
              margin: '0 auto'
            }}>
              <div className="card-body p-5">
                <div className="mb-4">
                  <i className="fas fa-route" style={{ 
                    fontSize: '4rem',
                    color: '#d1d5db'
                  }}></i>
                </div>
                <h4 className="fw-bold mb-3 text-muted">No Roadmaps Yet</h4>
                <p className="text-muted mb-4">
                  Start your learning journey by creating your first AI-powered roadmap
                </p>
                <Link 
                  to="/roadmap/generate" 
                  className="btn btn-lg px-4 fw-semibold"
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    borderRadius: '15px',
                    color: 'white',
                    textDecoration: 'none',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => handleMainButtonHover(e, true)}
                  onMouseLeave={(e) => handleMainButtonHover(e, false)}
                >
                  <i className="fas fa-plus me-2"></i>
                  Create My First Roadmap
                </Link>
              </div>
            </div>
          </div>
        ) : (
          // Roadmaps Grid
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="d-flex align-items-center">
                <h5 className="text-muted mb-0">
                  <i className="fas fa-list me-2"></i>
                  {roadmapsWithProgress.length} Roadmap{roadmapsWithProgress.length !== 1 ? 's' : ''}
                </h5>
              </div>
              <Link 
                to="/roadmap/generate" 
                className="btn btn-outline-primary"
                style={{
                  borderRadius: '10px',
                  borderColor: '#667eea',
                  color: '#667eea',
                  borderWidth: '2px',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => handleButtonHover(e, true)}
                onMouseLeave={(e) => handleButtonHover(e, false)}
              >
                <i className="fas fa-plus me-2"></i>
                New Roadmap
              </Link>
            </div>

            <div className="row g-4">
              {roadmapsWithProgress.map((roadmap) => {
                const status = getProgressStatus(roadmap.progressPercentage);

                return (
                <div key={roadmap._id} className="col-md-6 col-lg-4">
                  <Link 
                    to={`/roadmap/${roadmap._id}`}
                    className="text-decoration-none"
                  >
                    <div className="card h-100 border-0 shadow-lg" style={{
                      background: 'rgba(255, 255, 255, 0.95)',
                      backdropFilter: 'blur(20px)',
                      borderRadius: '20px',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => handleCardHover(e, true)}
                    onMouseLeave={(e) => handleCardHover(e, false)}
                    >
                      {/* Card Header */}
                      <div className="card-header border-0 py-4" style={{
                        background: `linear-gradient(135deg, ${getDifficultyColor(roadmap.difficulty)}15, ${getDifficultyColor(roadmap.difficulty)}25)`,
                        borderTopLeftRadius: '20px',
                        borderTopRightRadius: '20px'
                      }}>
                        <div className="d-flex align-items-center justify-content-between">
                          <i className="fas fa-route" style={{ 
                            fontSize: '1.5rem',
                            color: getDifficultyColor(roadmap.difficulty)
                          }}></i>
                          <span className="badge px-3 py-2" style={{
                            background: getDifficultyColor(roadmap.difficulty),
                            color: 'white',
                            borderRadius: '20px',
                            fontSize: '12px'
                          }}>
                            <i className={getDifficultyIcon(roadmap.difficulty)} style={{ fontSize: '12px' }}></i>
                            <span className="ms-2">{roadmap.difficulty}</span>
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="card-body p-4 flex-grow-1">
                        <h5 className="card-title fw-bold text-dark mb-3" style={{
                          fontSize: '1.2rem',
                          lineHeight: '1.3'
                        }}>
                          {roadmap.topic}
                        </h5>
                        
                        <div className="mb-3">
                          <div className="d-flex align-items-center text-muted mb-2">
                            <i className="fas fa-calendar-alt me-2" style={{ fontSize: '14px' }}></i>
                            <small>
                              Created {new Date(roadmap.createdAt || Date.now()).toLocaleDateString()}
                            </small>
                          </div>
                          <div className="d-flex align-items-center text-muted mb-2">
                            <i className="fas fa-list-ol me-2" style={{ fontSize: '14px' }}></i>
                            <small>
                              {roadmap.roadmap?.length || 0} learning steps
                            </small>
                          </div>
                          <div className="d-flex align-items-center text-muted">
                            <i className="fas fa-chart-pie me-2" style={{ fontSize: '14px' }}></i>
                            <small>
                              Progress: {roadmap.progressPercentage}% complete (
                              {roadmap.unlockedTopicsForProgress.length}/{roadmap.totalTopics - 1} unlocked)
                            </small>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-3">
                          <div className="progress" style={{ 
                            height: '6px',
                            borderRadius: '10px',
                            background: '#f3f4f6'
                          }}>
                            <div 
                              className="progress-bar" 
                              style={{ 
                                width: `${roadmap.progressPercentage}%`,
                                background: `linear-gradient(90deg, ${getDifficultyColor(roadmap.difficulty)}, ${getDifficultyColor(roadmap.difficulty)}dd)`,
                                borderRadius: '10px',
                                transition: 'width 0.3s ease'
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="card-footer border-0 py-3 px-4" style={{
                        background: 'rgba(248, 250, 252, 0.5)',
                        borderBottomLeftRadius: '20px',
                        borderBottomRightRadius: '20px'
                      }}>
                        <div className="d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center">
                            <span className="badge px-3 py-1" style={{ 
                              borderRadius: '15px',
                              background: `${status.color}20`,
                              color: status.color,
                              border: `1px solid ${status.color}40`
                            }}>
                              <i className={`${status.icon} me-1`} style={{ 
                                fontSize: '12px'
                              }}></i>
                              {status.text}
                            </span>
                          </div>
                          <i className="fas fa-arrow-right text-muted"></i>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        {roadmaps.length > 0 && (
          <div className="mt-5">
            <div className="card border-0 shadow-lg" style={{
              background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
              borderRadius: '20px'
            }}>
              <div className="card-body p-4">
                <div className="row text-center">
                  <div className="col-md-4">
                    <Link to="/roadmap/generate" className="text-decoration-none text-dark">
                      <i className="fas fa-plus-circle mb-2" style={{ fontSize: '2rem', color: '#667eea' }}></i>
                      <h6 className="fw-semibold">Create New</h6>
                      <small className="text-muted">Generate another roadmap</small>
                    </Link>
                  </div>
                  <div className="col-md-4">
                    <div className="text-muted">
                      <i className="fas fa-chart-line mb-2" style={{ fontSize: '2rem', color: '#22c55e' }}></i>
                      <h6 className="fw-semibold">Track Progress</h6>
                      <small className="text-muted">Monitor your learning</small>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="text-muted">
                      <i className="fas fa-trophy mb-2" style={{ fontSize: '2rem', color: '#f59e0b' }}></i>
                      <h6 className="fw-semibold">Achievements</h6>
                      <small className="text-muted">Unlock new levels</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRoadmaps;