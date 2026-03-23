import React, { useEffect, useState } from "react";
import "../styles/projectStatus.css";
import { getProgress } from "../services/progressApi";

const ProjectStatus = () => {
  console.log("ProjectStatus component loaded");

  const [progress, setProgress] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
  fetchProgress();
}, []);

const fetchProgress = async () => {
  try {
    const data = await getProgress();
    setProgress(data);
  } catch (error) {
    console.error(error);
  }
};

  if (!progress) return <p>Loading...</p>;

  return (
  <div className="project-status-section">

    <h2 className="section-title">Project Status</h2>

    <div className="status-card">

      {/* Overall */}

      <div className="status-row">
        <span>Overall Progress</span>
        <span>{Math.round(progress.overall)}%</span>
      </div>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${progress.overall}%` }}
        ></div>
      </div>

      <button
        className="toggle-btn"
        onClick={() => setShowAll(!showAll)}
      >
        {showAll ? "Hide Details" : "Show Details"}
      </button>

      {showAll && (

        <div className="status-details">

          {/* Meetings */}

          <div className="status-row">
            <span>Guide Meetings</span>
            <span>{Math.round(progress.meetings)}%</span>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress.meetings}%` }}
            ></div>
          </div>

          {/* Presentations */}

          <div className="status-row">
            <span>Presentations</span>
            <span>{Math.round(progress.presentations)}%</span>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress.presentations}%` }}
            ></div>
          </div>

          {/* Milestones */}

          <div className="status-row">
            <span>Milestones</span>
            <span>{Math.round(progress.milestones)}%</span>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress.milestones}%` }}
            ></div>
          </div>

        </div>

      )}

    </div>

  </div>
);
};

export default ProjectStatus;