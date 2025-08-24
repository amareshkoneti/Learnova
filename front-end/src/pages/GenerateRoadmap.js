import React, { useState } from "react";
import axios from "axios";

const GenerateRoadmap = ({ token }) => {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [roadmap, setRoadmap] = useState([]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const res = await axios.post(
      "http://localhost:5000/api/roadmap",
      { topic, difficulty },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setRoadmap(res.data.roadmap);
  };

  return (
    <div>
      <form className="card p-4 mb-4" onSubmit={handleGenerate}>
        <h3>Generate Roadmap</h3>
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <select
          className="form-select mb-2"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
        <button className="btn btn-success">Generate</button>
      </form>

      {roadmap.length > 0 && (
        <ol className="list-group list-group-numbered">
          {roadmap.map((node, i) => (
            <li key={i} className="list-group-item">{node}</li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default GenerateRoadmap;
