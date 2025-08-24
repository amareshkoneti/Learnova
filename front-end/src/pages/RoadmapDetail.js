import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { BsChatDots } from "react-icons/bs"; // chatbot icon

const RoadmapDetail = ({ token }) => {
  const { id } = useParams();
  const [roadmap, setRoadmap] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [unlockedTopics, setUnlockedTopics] = useState([0]);
  const [showModal, setShowModal] = useState(false);

  // Chatbot states
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]); // { sender: "user"|"bot", text: string }
  const [input, setInput] = useState("");
  const [loadingResponse, setLoadingResponse] = useState(false);

  // Fetch roadmap + progress
  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/roadmaps/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRoadmap(res.data);

        // fetch progress
        const progressRes = await axios.get(
          `http://localhost:5000/api/progress/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setUnlockedTopics(progressRes.data.unlocked_topics);
      } catch (err) {
        console.error("Error fetching roadmap or progress:", err);
      }
    };
    fetchRoadmap();
  }, [id, token]);

  // Generate quiz
  const handleGenerateQuiz = async (topicIndex, topic) => {
    setLoadingQuiz(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/generate-quiz",
        { topic, num_questions: 5 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!res.data || !Array.isArray(res.data.quiz)) {
        console.error("Invalid quiz response:", res.data);
        setActiveQuiz(null);
        return;
      }

      setActiveQuiz({
        topicIndex,
        topic,
        questions: res.data.quiz,
      });
      setSelectedAnswers({});
      setScore(null);
      setShowModal(true); // open modal
    } catch (err) {
      console.error("Quiz generation failed:", err);
    } finally {
      setLoadingQuiz(false);
    }
  };

  // Select answer
  const handleSelect = (qIndex, option) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: option }));
  };

  // Submit quiz
  const handleSubmitQuiz = async () => {
    let correct = 0;
    activeQuiz.questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.answer) {
        correct++;
      }
    });

    const result = `${correct} / ${activeQuiz.questions.length}`;
    setScore(result);

    const percentage = (correct / activeQuiz.questions.length) * 100;
    if (percentage >= 60) {
      const nextIndex = activeQuiz.topicIndex + 1;
      if (nextIndex < roadmap.roadmap.length) {
        const newUnlocked = unlockedTopics.includes(nextIndex)
          ? unlockedTopics
          : [...unlockedTopics, nextIndex];
        setUnlockedTopics(newUnlocked);

        // Save progress to backend
        await axios.post(
          `http://localhost:5000/api/progress/${id}`,
          { unlocked_topics: newUnlocked },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
    }
  };

  // Chatbot submit
  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setLoadingResponse(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/chat",
        { query: input, topic: roadmap.topic },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const botMessage = { sender: "bot", text: res.data.answer };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error("Chatbot error:", err);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Sorry, something went wrong." },
      ]);
    } finally {
      setLoadingResponse(false);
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

  const handleButtonHover = (e, isEntering) => {
    if (isEntering) {
      e.target.style.transform = 'translateY(-2px)';
      e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.4)';
    } else {
      e.target.style.transform = 'translateY(0)';
      e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
    }
  };

  const getCompletedQuizzes = () => {
    return unlockedTopics.length > 1 ? unlockedTopics.length - 1 : 0;
  };

  const getTotalQuizzes = () => {
    return roadmap?.roadmap?.length > 0 ? roadmap.roadmap.length - 1 : 0;
  };

  const getProgressPercentage = () => {
    const completed = getCompletedQuizzes();
    const total = getTotalQuizzes();
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  if (!roadmap) {
    return (
      <div className="row">
        <div className="col-lg-10 mx-auto">
          <div className="text-center py-5">
            <div className="mb-4">
              <i className="fas fa-spinner fa-spin" style={{ 
                fontSize: '3rem',
                color: '#667eea'
              }}></i>
            </div>
            <h4 className="text-muted">Loading roadmap...</h4>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="row position-relative">
      <div className="col-lg-10 mx-auto">
        {/* Header Section */}
        <div className="card border-0 shadow-lg mb-4" style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px'
        }}>
          <div className="card-header border-0 py-4" style={{
            background: `linear-gradient(135deg, ${getDifficultyColor(roadmap.difficulty)}15, ${getDifficultyColor(roadmap.difficulty)}25)`,
            borderTopLeftRadius: '20px',
            borderTopRightRadius: '20px'
          }}>
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <i className="fas fa-route me-3" style={{ 
                  fontSize: '2rem',
                  color: getDifficultyColor(roadmap.difficulty)
                }}></i>
                <div>
                  <h2 className="fw-bold mb-1" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    {roadmap.topic}
                  </h2>
                  <p className="text-muted mb-0">Interactive Learning Roadmap</p>
                </div>
              </div>
              <span className="badge px-4 py-2" style={{
                background: getDifficultyColor(roadmap.difficulty),
                color: 'white',
                borderRadius: '20px',
                fontSize: '14px'
              }}>
                <i className={getDifficultyIcon(roadmap.difficulty)} style={{ fontSize: '14px' }}></i>
                <span className="ms-2">{roadmap.difficulty}</span>
              </span>
            </div>
          </div>
          
          <div className="card-body p-4">
            <div className="row">
              <div className="col-md-8">
                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Learning Progress</small>
                  <div className="progress" style={{ 
                    height: '8px',
                    borderRadius: '10px',
                    background: '#f3f4f6'
                  }}>
                    <div 
                      className="progress-bar" 
                      style={{ 
                        width: `${getProgressPercentage()}%`,
                        background: `linear-gradient(90deg, ${getDifficultyColor(roadmap.difficulty)}, ${getDifficultyColor(roadmap.difficulty)}dd)`,
                        borderRadius: '10px',
                        transition: 'width 0.3s ease'
                      }}
                    ></div>
                  </div>
                  <small className="text-muted">
                    {getCompletedQuizzes()}/{getTotalQuizzes()} quizzes completed ({getProgressPercentage()}%)
                  </small>
                </div>
              </div>
              <div className="col-md-4 text-md-end">
                <div className="d-flex align-items-center justify-content-md-end text-muted">
                  <i className="fas fa-list-ol me-2"></i>
                  <span>{roadmap.roadmap?.length || 0} Learning Steps</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Roadmap Steps */}
        <div className="card border-0 shadow-lg" style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px'
        }}>
          <div className="card-header border-0 py-4" style={{
            background: 'rgba(248, 250, 252, 0.5)',
            borderTopLeftRadius: '20px',
            borderTopRightRadius: '20px'
          }}>
            <div className="d-flex align-items-center">
              <i className="fas fa-clipboard-list me-3" style={{ 
                fontSize: '1.5rem',
                color: '#667eea'
              }}></i>
              <h4 className="fw-bold mb-0">Learning Path</h4>
            </div>
          </div>
          
          <div className="card-body p-4">
            <div className="list-group list-group-flush">
              {roadmap.roadmap.map((step, i) => {
                const isUnlocked = unlockedTopics.includes(i);
                const isCompleted = i < Math.max(...unlockedTopics);
                const isCurrent = !isCompleted && isUnlocked;

                return (
                  <div
                    key={i}
                    className="list-group-item border-0 px-0 py-3"
                    style={{
                      background: 'transparent'
                    }}
                  >
                    <div className="row align-items-center">
                      <div className="col-1">
                        <div className="d-flex align-items-center justify-content-center" style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          background: isCompleted 
                            ? getDifficultyColor(roadmap.difficulty)
                            : isCurrent 
                              ? `${getDifficultyColor(roadmap.difficulty)}20`
                              : '#f3f4f6',
                          border: isCurrent ? `2px solid ${getDifficultyColor(roadmap.difficulty)}` : 'none'
                        }}>
                          {isCompleted ? (
                            <i className="fas fa-check" style={{ color: 'white', fontSize: '16px' }}></i>
                          ) : isCurrent ? (
                            <i className="fas fa-play" style={{ color: getDifficultyColor(roadmap.difficulty), fontSize: '14px' }}></i>
                          ) : (
                            <i className="fas fa-lock" style={{ color: '#9ca3af', fontSize: '14px' }}></i>
                          )}
                        </div>
                      </div>
                      <div className="col-8">
                        <div>
                          <span className="badge badge-sm me-2" style={{
                            background: isUnlocked ? `${getDifficultyColor(roadmap.difficulty)}15` : '#f3f4f6',
                            color: isUnlocked ? getDifficultyColor(roadmap.difficulty) : '#9ca3af',
                            border: `1px solid ${isUnlocked ? getDifficultyColor(roadmap.difficulty) + '40' : '#e5e7eb'}`,
                            borderRadius: '8px',
                            fontSize: '11px',
                            fontWeight: '600'
                          }}>
                            STEP {i + 1}
                          </span>
                          {isCompleted && (
                            <span className="badge badge-sm me-2" style={{
                              background: '#22c55e15',
                              color: '#22c55e',
                              border: '1px solid #22c55e40',
                              borderRadius: '8px',
                              fontSize: '11px',
                              fontWeight: '600'
                            }}>
                              <i className="fas fa-check-circle me-1" style={{ fontSize: '10px' }}></i>
                              COMPLETED
                            </span>
                          )}
                        </div>
                        <h6 className="fw-semibold mb-1" style={{
                          color: isUnlocked ? '#1f2937' : '#9ca3af'
                        }}>
                          {step}
                        </h6>
                        <small className="text-muted">
                          {isCompleted 
                            ? 'Quiz passed successfully' 
                            : isCurrent 
                              ? 'Ready to start quiz'
                              : 'Complete previous steps to unlock'
                          }
                        </small>
                      </div>
                      <div className="col-3 text-end">
                        <button
                          className="btn px-3 py-2 fw-semibold"
                          disabled={!isUnlocked || loadingQuiz}
                          onClick={() => handleGenerateQuiz(i, step)}
                          style={{
                            background: isUnlocked 
                              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                              : '#f3f4f6',
                            border: 'none',
                            borderRadius: '12px',
                            color: isUnlocked ? 'white' : '#9ca3af',
                            boxShadow: isUnlocked ? '0 4px 15px rgba(102, 126, 234, 0.3)' : 'none',
                            transition: 'all 0.3s ease',
                            fontSize: '14px'
                          }}
                          onMouseEnter={(e) => isUnlocked && handleButtonHover(e, true)}
                          onMouseLeave={(e) => isUnlocked && handleButtonHover(e, false)}
                        >
                          {loadingQuiz && activeQuiz?.topicIndex === i ? (
                            <>
                              <i className="fas fa-spinner fa-spin me-2"></i>
                              Generating...
                            </>
                          ) : isCompleted ? (
                            <>
                              <i className="fas fa-redo me-2"></i>
                              Retake Quiz
                            </>
                          ) : (
                            <>
                              <i className="fas fa-play me-2"></i>
                              Start Quiz
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quiz Modal */}
        {activeQuiz && (
          <div
            className={`modal fade ${showModal ? "show d-block" : ""}`}
            tabIndex="-1"
            style={{ background: "rgba(0,0,0,0.5)" }}
          >
            <div className="modal-dialog modal-lg">
              <div className="modal-content" style={{ borderRadius: '20px', border: 'none' }}>
                <div className="modal-header border-0 py-4" style={{
                  background: `linear-gradient(135deg, ${getDifficultyColor(roadmap.difficulty)}15, ${getDifficultyColor(roadmap.difficulty)}25)`,
                  borderTopLeftRadius: '20px',
                  borderTopRightRadius: '20px'
                }}>
                  <div>
                    <h5 className="modal-title fw-bold" style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}>
                      Quiz: {activeQuiz.topic}
                    </h5>
                    <small className="text-muted">Answer all questions to proceed to the next step</small>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>
                <div className="modal-body p-4" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                  {activeQuiz.questions.map((q, i) => (
                    <div key={i} className="card mb-4 border-0 shadow-sm" style={{
                      borderRadius: '15px',
                      background: 'rgba(248, 250, 252, 0.5)'
                    }}>
                      <div className="card-body p-4">
                        <div className="d-flex align-items-start mb-3">
                          <span className="badge me-3" style={{
                            background: getDifficultyColor(roadmap.difficulty),
                            color: 'white',
                            borderRadius: '50%',
                            width: '30px',
                            height: '30px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            {i + 1}
                          </span>
                          <p className="fw-semibold mb-0 text-dark" style={{ fontSize: '16px' }}>
                            {q.question}
                          </p>
                        </div>
                        <div className="ms-5">
                          {Object.entries(q.options).map(([opt, text]) => (
                            <label key={opt} className="d-block mb-2 p-3 rounded-3 cursor-pointer" style={{
                              background: selectedAnswers[i] === opt 
                                ? `${getDifficultyColor(roadmap.difficulty)}15`
                                : 'white',
                              border: selectedAnswers[i] === opt 
                                ? `2px solid ${getDifficultyColor(roadmap.difficulty)}`
                                : '1px solid #e5e7eb',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease'
                            }}>
                              <input
                                type="radio"
                                name={`q-${i}`}
                                value={opt}
                                checked={selectedAnswers[i] === opt}
                                onChange={() => handleSelect(i, opt)}
                                className="me-3"
                                style={{ accentColor: getDifficultyColor(roadmap.difficulty) }}
                              />
                              <strong style={{ color: getDifficultyColor(roadmap.difficulty) }}>{opt})</strong> {text}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  {score && (
                    <div className="card border-0 shadow-sm" style={{
                      borderRadius: '15px',
                      background: (() => {
                        const [correct, total] = score.split("/").map((n) => +n);
                        return correct / total >= 0.6 ? '#22c55e15' : '#ef444415';
                      })()
                    }}>
                      <div className="card-body p-4">
                        <div className="d-flex align-items-center">
                          <div className="me-3">
                            {(() => {
                              const [correct, total] = score.split("/").map((n) => +n);
                              return correct / total >= 0.6 ? (
                                <i className="fas fa-check-circle" style={{ fontSize: '2rem', color: '#22c55e' }}></i>
                              ) : (
                                <i className="fas fa-times-circle" style={{ fontSize: '2rem', color: '#ef4444' }}></i>
                              );
                            })()}
                          </div>
                          <div>
                            <h5 className="fw-bold mb-1">Quiz Results</h5>
                            <p className="mb-2">Your Score: <strong>{score}</strong></p>
                            {(() => {
                              const [correct, total] = score.split("/").map((n) => +n);
                              return correct / total >= 0.6 ? (
                                <span className="badge px-3 py-2" style={{
                                  background: '#22c55e',
                                  color: 'white',
                                  borderRadius: '10px'
                                }}>
                                  <i className="fas fa-unlock me-2"></i>
                                  Next topic unlocked!
                                </span>
                              ) : (
                                <span className="badge px-3 py-2" style={{
                                  background: '#ef4444',
                                  color: 'white',
                                  borderRadius: '10px'
                                }}>
                                  <i className="fas fa-redo me-2"></i>
                                  Try again to unlock next topic
                                </span>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="modal-footer border-0 p-4" style={{
                  borderBottomLeftRadius: '20px',
                  borderBottomRightRadius: '20px'
                }}>
                  <button 
                    className="btn px-4 py-2 fw-semibold me-2" 
                    onClick={handleSubmitQuiz}
                    style={{
                      background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                      border: 'none',
                      borderRadius: '12px',
                      color: 'white',
                      boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
                    }}
                  >
                    <i className="fas fa-check me-2"></i>
                    Submit Quiz
                  </button>
                  <button
                    className="btn btn-light px-4 py-2 fw-semibold"
                    onClick={() => setShowModal(false)}
                    style={{ borderRadius: '12px' }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Floating Chatbot Button */}
        <button
          className="btn rounded-circle position-fixed"
          style={{ 
            bottom: "30px", 
            right: "30px", 
            width: "70px", 
            height: "70px",
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
            transition: 'all 0.3s ease'
          }}
          onClick={() => setChatOpen(true)}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.1)';
            e.target.style.boxShadow = '0 12px 30px rgba(102, 126, 234, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.4)';
          }}
        >
          <BsChatDots size={28} color="white" />
        </button>

        {/* Chatbot Modal */}
        {chatOpen && (
          <div
            className="modal fade show d-block"
            style={{ background: "rgba(0,0,0,0.3)" }}
          >
            <div
              className="modal-dialog"
              style={{ position: "fixed", bottom: "120px", right: "30px", margin: 0 }}
            >
              <div className="modal-content" style={{ 
                width: "400px", 
                borderRadius: '20px',
                border: 'none',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
              }}>
                <div className="modal-header border-0 py-3" style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderTopLeftRadius: '20px',
                  borderTopRightRadius: '20px'
                }}>
                  <h6 className="modal-title text-white fw-semibold mb-0">
                    <BsChatDots className="me-2" />
                    Ask Questions - {roadmap.topic}
                  </h6>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={() => setChatOpen(false)}
                  ></button>
                </div>
                <div
                  className="modal-body p-3"
                  style={{ 
                    maxHeight: "350px", 
                    overflowY: "auto",
                    background: '#fafafa'
                  }}
                >
                  {messages.length === 0 && (
                    <div className="text-center py-4 text-muted">
                      <i className="fas fa-robot mb-2" style={{ fontSize: '2rem' }}></i>
                      <p className="mb-0">Ask me anything about {roadmap.topic}!</p>
                    </div>
                  )}
                  {messages.map((msg, i) => (
                    <div
                      key={i}
                      className={`p-3 my-2 rounded-4 ${
                        msg.sender === "user"
                          ? "text-white text-end"
                          : "text-dark text-start"
                      }`}
                      style={{
                        background: msg.sender === "user" 
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'white',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                        maxWidth: '85%',
                        marginLeft: msg.sender === "user" ? 'auto' : '0',
                        marginRight: msg.sender === "bot" ? 'auto' : '0'
                      }}
                    >
                      {msg.text}
                    </div>
                  ))}
                  {loadingResponse && (
                    <div className="d-flex align-items-center text-muted p-2">
                      <i className="fas fa-circle-notch fa-spin me-2"></i>
                      AI is thinking...
                    </div>
                  )}
                </div>
                <div className="modal-footer border-0 p-3" style={{
                  background: 'white',
                  borderBottomLeftRadius: '20px',
                  borderBottomRightRadius: '20px'
                }}>
                  <form onSubmit={handleChatSubmit} className="d-flex w-100 gap-2">
                    <input
                      className="form-control border-0 shadow-sm"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type your question..."
                      style={{
                        borderRadius: '15px',
                        background: '#f8f9fa',
                        padding: '12px 16px'
                      }}
                    />
                    <button 
                      className="btn px-3" 
                      type="submit"
                      style={{
                        background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                        border: 'none',
                        borderRadius: '15px',
                        color: 'white'
                      }}
                    >
                      <i className="fas fa-paper-plane"></i>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoadmapDetail;