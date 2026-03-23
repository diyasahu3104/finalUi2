import React, { useEffect, useState } from 'react';
import { getGuideGroups } from '../services/guideAttendanceService';

const AssignedGroups = ({ onViewDetails }) => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGroups = async () => {
      try {
        const data = await getGuideGroups();
        setGroups(data || []);
      } catch (error) {
        setGroups([]);
      } finally {
        setLoading(false);
      }
    };

    loadGroups();
  }, []);

  if (loading) {
    return (
      <div className="assigned-groups-container">
        <h2>Assigned Groups</h2>
        <p>Loading assigned groups...</p>
      </div>
    );
  }

  return (
    <div className="assigned-groups-container">
      <h2>Assigned Groups</h2>
      <div className="groups-grid">
        {groups.map((group) => (
          <div
            key={group.groupId}
            className="group-card"
            onClick={() => onViewDetails && onViewDetails(group)}
          >
            <h3>{group.groupName}</h3>
            <p className="project-title">{group.projectTitle || 'Project not submitted'}</p>
            <div className="group-info">
              <span className="student-count">Students: {(group.memberDetails || group.members || []).length}</span>
              <span className={`status ${(group.ideaStatus || 'PENDING').toLowerCase().replace('_', '-')}`}>
                {group.ideaStatus || 'PENDING'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AssignedGroups;
