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

  if (!roadmap) return <p>Loading roadmap...</p>;

  return (
    <div className="card p-3 position-relative">
      <h3>
        {roadmap.topic} ({roadmap.difficulty})
      </h3>
      <ol className="list-group list-group-numbered">
        {roadmap.roadmap.map((step, i) => (
          <li
            key={i}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            <span>{step}</span>
            <button
              className="btn btn-sm btn-primary"
              disabled={!unlockedTopics.includes(i) || loadingQuiz}
              onClick={() => handleGenerateQuiz(i, step)}
            >
              {loadingQuiz && activeQuiz?.topicIndex === i
                ? "Generating..."
                : "Generate Quiz"}
            </button>
          </li>
        ))}
      </ol>

      {/* Quiz Modal */}
      {activeQuiz && (
        <div
          className={`modal fade ${showModal ? "show d-block" : ""}`}
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Quiz on: {activeQuiz.topic}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                {activeQuiz.questions.map((q, i) => (
                  <div key={i} className="mb-3 p-2 border rounded">
                    <p>
                      <strong>Q{i + 1}:</strong> {q.question}
                    </p>
                    <div>
                      {Object.entries(q.options).map(([opt, text]) => (
                        <label key={opt} className="d-block">
                          <input
                            type="radio"
                            name={`q-${i}`}
                            value={opt}
                            checked={selectedAnswers[i] === opt}
                            onChange={() => handleSelect(i, opt)}
                          />{" "}
                          {opt}) {text}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                {score && (
                  <div className="alert alert-info mt-3">
                    Your Score: <strong>{score}</strong>{" "}
                    {(() => {
                      const [correct, total] = score.split("/").map((n) => +n);
                      return correct / total >= 0.6 ? (
                        <span className="text-success">
                          ✅ Next topic unlocked!
                        </span>
                      ) : (
                        <span className="text-danger">
                          ❌ Try again to unlock.
                        </span>
                      );
                    })()}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-success" onClick={handleSubmitQuiz}>
                  Submit Quiz
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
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
        className="btn btn-primary rounded-circle position-fixed"
        style={{ bottom: "20px", right: "20px", width: "60px", height: "60px" }}
        onClick={() => setChatOpen(true)}
      >
        <BsChatDots size={24} />
      </button>

      {/* Chatbot Modal */}
      {chatOpen && (
        <div
          className="modal fade show d-block"
          style={{ background: "rgba(0,0,0,0.3)" }}
        >
          <div
            className="modal-dialog"
            style={{ position: "fixed", bottom: "80px", right: "20px" }}
          >
            <div className="modal-content" style={{ width: "350px" }}>
              <div className="modal-header">
                <h5 className="modal-title">Ask Doubts ({roadmap.topic})</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setChatOpen(false)}
                ></button>
              </div>
              <div
                className="modal-body"
                style={{ maxHeight: "300px", overflowY: "auto" }}
              >
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-2 my-1 rounded ${
                      msg.sender === "user"
                        ? "bg-primary text-white text-end"
                        : "bg-light text-dark text-start"
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
                {loadingResponse && (
                  <div className="text-muted">Bot is typing...</div>
                )}
              </div>
              <div className="modal-footer p-2">
                <form onSubmit={handleChatSubmit} className="d-flex w-100 gap-2">
                  <input
                    className="form-control"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question..."
                  />
                  <button className="btn btn-success" type="submit">
                    Send
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoadmapDetail;
