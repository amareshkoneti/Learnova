import React, { useState } from "react";
import axios from "axios";

const GenerateRoadmap = ({ token }) => {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [roadmap, setRoadmap] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/roadmap",
        { topic, difficulty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRoadmap(res.data.roadmap);
    } catch (err) {
      setError("Failed to generate roadmap. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div className="row">
      <div className="col-lg-8 mx-auto">
        {/* Header Section */}
        <div className="text-center mb-5">
          <div className="mb-4">
            <i className="fas fa-route" style={{ 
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
            Generate AI Roadmap
          </h2>
          <p className="text-muted lead">
            Create a personalized learning path powered by AI
          </p>
        </div>

        {/* Generation Form */}
        <div className="card border-0 shadow-lg mb-5" style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          overflow: 'hidden'
        }}>
          <div className="card-header border-0 py-4" style={{
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)'
          }}>
            <div className="d-flex align-items-center">
              <i className="fas fa-brain me-3" style={{ 
                fontSize: '1.5rem',
                color: '#667eea'
              }}></i>
              <h4 className="mb-0 fw-bold text-dark">AI Roadmap Generator</h4>
            </div>
          </div>

          <div className="card-body p-5">
            <form onSubmit={handleGenerate}>
              {/* Topic Input */}
              <div className="mb-4">
                <label className="form-label text-muted fw-semibold mb-3">
                  <i className="fas fa-lightbulb me-2"></i>
                  What do you want to learn?
                </label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="e.g., Data Structures, Machine Learning, React.js..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                  style={{
                    borderRadius: '15px',
                    border: '2px solid #e5e7eb',
                    padding: '15px 20px',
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

              {/* Difficulty Selection */}
              <div className="mb-4">
                <label className="form-label text-muted fw-semibold mb-3">
                  <i className="fas fa-layer-group me-2"></i>
                  Choose your level
                </label>
                <div className="row g-3">
                  {['Beginner', 'Intermediate', 'Advanced'].map((level) => (
                    <div key={level} className="col-md-4">
                      <div 
                        className={`card h-100 border-2 cursor-pointer ${difficulty === level ? 'border-primary' : 'border-light'}`}
                        style={{
                          borderRadius: '15px',
                          background: difficulty === level 
                            ? `linear-gradient(135deg, ${getDifficultyColor(level)}15, ${getDifficultyColor(level)}25)`
                            : 'white',
                          transition: 'all 0.3s ease',
                          cursor: 'pointer',
                          borderColor: difficulty === level ? getDifficultyColor(level) : '#e5e7eb'
                        }}
                        onClick={() => setDifficulty(level)}
                      >
                        <div className="card-body text-center p-4">
                          <i 
                            className={getDifficultyIcon(level)} 
                            style={{ 
                              fontSize: '2rem',
                              color: getDifficultyColor(level),
                              marginBottom: '10px'
                            }}
                          ></i>
                          <h6 className="card-title fw-bold mb-2">{level}</h6>
                          <small className="text-muted">
                            {level === 'Beginner' && 'New to the topic'}
                            {level === 'Intermediate' && 'Some experience'}
                            {level === 'Advanced' && 'Deep understanding'}
                          </small>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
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

              {/* Generate Button */}
              <button 
                type="submit" 
                className="btn btn-lg w-100 fw-semibold"
                disabled={loading || !topic.trim()}
                style={{
                  background: loading || !topic.trim() ? '#9ca3af' : 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                  border: 'none',
                  borderRadius: '15px',
                  padding: '15px',
                  color: 'white',
                  fontSize: '16px',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
                }}
                onMouseEnter={(e) => {
                  if (!loading && topic.trim()) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading && topic.trim()) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)';
                  }
                }}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin me-2"></i>
                    Generating AI Roadmap...
                  </>
                ) : (
                  <>
                    <i className="fas fa-magic me-2"></i>
                    Generate My Roadmap
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Generated Roadmap Display */}
        {roadmap.length > 0 && (
          <div className="card border-0 shadow-lg" style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            overflow: 'hidden'
          }}>
            <div className="card-header border-0 py-4" style={{
              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(22, 163, 74, 0.1) 100%)'
            }}>
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <i className="fas fa-map me-3" style={{ 
                    fontSize: '1.5rem',
                    color: '#22c55e'
                  }}></i>
                  <div>
                    <h4 className="mb-0 fw-bold text-dark">Your Learning Roadmap</h4>
                    <small className="text-muted">
                      {topic} • {difficulty} Level • {roadmap.length} Steps
                    </small>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <span className="badge px-3 py-2" style={{
                    background: getDifficultyColor(difficulty),
                    color: 'white',
                    borderRadius: '20px',
                    fontSize: '12px'
                  }}>
                    <i className={getDifficultyIcon(difficulty)} style={{ fontSize: '12px' }}></i>
                    <span className="ms-2">{difficulty}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="card-body p-0">
              <div className="list-group list-group-flush">
                {roadmap.map((node, i) => (
                  <div 
                    key={i} 
                    className="list-group-item border-0 py-4 px-5"
                    style={{
                      background: i % 2 === 0 ? 'rgba(248, 250, 252, 0.5)' : 'transparent'
                    }}
                  >
                    <div className="d-flex align-items-start">
                      <div 
                        className="d-flex align-items-center justify-content-center me-4 flex-shrink-0"
                        style={{
                          width: '40px',
                          height: '40px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          borderRadius: '50%',
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '16px'
                        }}
                      >
                        {i + 1}
                      </div>
                      <div className="flex-grow-1">
                        <h6 className="mb-2 fw-semibold text-dark">{node}</h6>
                        <div className="d-flex align-items-center">
                          <span className="badge bg-light text-dark me-2 px-3 py-1" style={{ borderRadius: '20px' }}>
                            <i className="fas fa-clock me-1" style={{ fontSize: '12px' }}></i>
                            Step {i + 1}
                          </span>
                          <span className="badge bg-light text-dark px-3 py-1" style={{ borderRadius: '20px' }}>
                            <i className="fas fa-lock me-1" style={{ fontSize: '12px', color: i === 0 ? '#22c55e' : '#9ca3af' }}></i>
                            {i === 0 ? 'Unlocked' : 'Locked'}
                          </span>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <button 
                          className="btn btn-sm"
                          disabled={i !== 0}
                          style={{
                            background: i === 0 ? 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' : '#f3f4f6',
                            color: i === 0 ? 'white' : '#9ca3af',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '8px 16px'
                          }}
                        >
                          {i === 0 ? (
                            <>
                              <i className="fas fa-play me-1"></i>
                              Start
                            </>
                          ) : (
                            <>
                              <i className="fas fa-lock me-1"></i>
                              Locked
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-footer border-0 py-4 px-5" style={{
              background: 'rgba(248, 250, 252, 0.5)'
            }}>
              <div className="d-flex align-items-center justify-content-between">
                <div className="text-muted">
                  <i className="fas fa-info-circle me-2"></i>
                  Complete quizzes to unlock the next level
                </div>
                <button 
                  className="btn btn-outline-primary"
                  style={{
                    borderRadius: '10px',
                    borderColor: '#667eea',
                    color: '#667eea'
                  }}
                >
                  <i className="fas fa-save me-2"></i>
                  Save Roadmap
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GenerateRoadmap;