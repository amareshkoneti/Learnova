import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";


const MyRoadmaps = ({ token }) => {
  const [roadmaps, setRoadmaps] = useState([]);

  useEffect(() => {
    const fetchRoadmaps = async () => {
      const res = await axios.get("http://localhost:5000/api/my-roadmaps", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRoadmaps(res.data);
    };
    fetchRoadmaps();
  }, [token]);

  return (
    <div>
      <h3>My Roadmaps</h3>
      <ul className="list-group">
            {roadmaps.map((r) => (
                <li key={r._id} className="list-group-item">
                <Link to={`/roadmap/${r._id}`}>
                    {r.topic} ({r.difficulty})
                </Link>
                </li>
            ))}
        </ul>
    </div>
  );
};

export default MyRoadmaps;
