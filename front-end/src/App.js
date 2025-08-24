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
      <nav className="navbar navbar-expand-lg navbar-light bg-light mb-4">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">AI Roadmap</Link>
          <div>
            {!token ? (
              <>
                <Link className="btn btn-outline-primary me-2" to="/login">Login</Link>
                <Link className="btn btn-primary" to="/signup">Signup</Link>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-success me-2" to="/roadmap/generate">Generate</Link>
                <Link className="btn btn-outline-info me-2" to="/roadmap/my">My Roadmaps</Link>
                <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="container">
        <Routes>
          <Route path="/" element={<h2>Welcome to AI Roadmap Generator 🚀</h2>} />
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
    </Router>
  );
}
export default App;