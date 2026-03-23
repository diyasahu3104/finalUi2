import React, { useState, useEffect } from 'react';
import meetingService from '../services/meetingService';
import '../styles/schedulemeeting.css'; // Reuse guide styling for consistency

const MeetingScheduler = ({ userRole, username, onNavigate }) => {
  const [activeTab, setActiveTab] = useState('request');
  const [theme, setTheme] = useState('default');
  const [availableGuides, setAvailableGuides] = useState([]);
  const [approvedMeetings, setApprovedMeetings] = useState([]);
  const [meetingHistory, setMeetingHistory] = useState([]);
  const [approvedLoading, setApprovedLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [approvedError, setApprovedError] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    studentId: username || '',
    guideId: '',
    topic: '',
    meetingMode: ''
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'default';
    setTheme(savedTheme);

    // Fetch guides
    const fetchGuides = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:9095/groups/guides", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });
        const data = await response.json();
        setAvailableGuides(data);
      } catch (error) {
        console.error("Error fetching guides:", error);
      }
    };

    // Fetch approved meetings
    const fetchApproved = async () => {
      try {
        setApprovedLoading(true);
        const studentId = parseInt(localStorage.getItem('userId'));
        if (!studentId) return;
        const data = await meetingService.getStudentApprovedMeetings(studentId);
        setApprovedMeetings(data.map(m => ({
          id: m.id,
          topic: m.topic,
          scheduledTime: m.scheduledTime ? m.scheduledTime.slice(0,16).replace('T', ' ') : 'Not scheduled',
          meetingMode: m.meetingMode,
          status: m.status,
          meetingLink: m.meetingLink
        })));
      } catch (err) {
        console.error('Approved meetings error:', err);
        setApprovedError('Failed to load approved meetings');
      } finally {
        setApprovedLoading(false);
      }
    };

    // Fetch all meetings (history)
    const fetchHistory = async () => {
      try {
        setHistoryLoading(true);
        const studentId = parseInt(localStorage.getItem('userId'));
        if (!studentId) return;
        const data = await meetingService.getStudentAllMeetings(studentId);
        setMeetingHistory(data.map(m => ({
          id: m.id,
          topic: m.topic,
          guideName: m.guideName || 'Unknown Guide',
          status: m.status,
          scheduledTime: m.scheduledTime ? m.scheduledTime.slice(0,16).replace('T', ' ') : m.requestedTime
        })));
      } catch (err) {
        console.error('History error:', err);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchGuides();
    fetchApproved();
    fetchHistory();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const sId = localStorage.getItem('userId');
    const sName = localStorage.getItem('name'); 

    const meetingData = {
      studentId: parseInt(sId),
      studentName: sName,
      guideId: parseInt(formData.guideId),
      topic: formData.topic,
      meetingMode: formData.meetingMode,
      status: "PENDING"
    };

    try {
      await meetingService.createMeetingRequest(meetingData);
      alert("Meeting request sent successfully!");
      setFormData({ topic: '', guideId: '', meetingMode: '' });
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleJoinMeeting = (meetingLink) => {
    if (meetingLink) {
      window.open(meetingLink, '_blank');
    } else {
      alert('Meeting link not available yet');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'APPROVED': return '#1abc9c';
      case 'PENDING': return '#f39c12';
      case 'REJECTED': return '#e74c3c';
      case 'COMPLETED': return '#95a5a6';
      default: return '#34495e';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'APPROVED': return 'bx-check-circle';
      case 'PENDING': return 'bx-time-five';
      case 'REJECTED': return 'bx-x-circle';
      case 'COMPLETED': return 'bx-check-double';
      default: return 'bx-help-circle';
    }
  };

  const renderMeetingRequest = () => (
    <div className="screen-container">
      <div className="form-card">
        <div className="form-header">
          <div className="form-header-icon">
            <i className='bx bx-calendar-plus'></i>
          </div>
          <div className="form-header-text">
            <h3 className="form-title">Request New Meeting</h3>
            <p className="form-subtitle">Schedule a meeting with your guide</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="meeting-form">
          <div className="form-group">
            <label htmlFor="studentId">
              <i className='bx bx-user'></i>
              <span>Student ID</span>
            </label>
            <div className="input-wrapper">
              <input
                type="text"
                id="studentId"
                name="studentId"
                value={formData.studentId}
                readOnly
                className="readonly-input"
              />
              <div className="input-icon">
                <i className='bx bx-lock-alt'></i>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="guideId">
              <i className='bx bx-user-check'></i>
              <span>Select Guide</span>
              <span className="required">*</span>
            </label>
            <div className="select-wrapper">
              <select
                id="guideId"
                name="guideId"
                value={formData.guideId}
                onChange={handleInputChange}
                required
              >
                <option value="">-- Choose your guide --</option>
                {availableGuides.map(guide => (
                  <option key={guide.userId} value={guide.userId}>
                    {guide.name} ({guide.email})
                  </option>
                ))}
              </select>
              <div className="select-icon">
                <i className='bx bx-chevron-down'></i>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="topic">
              <i className='bx bx-message-detail'></i>
              <span>Meeting Topic</span>
              <span className="required">*</span>
            </label>
            <div className="input-wrapper">
              <input
                type="text"
                id="topic"
                name="topic"
                value={formData.topic}
                onChange={handleInputChange}
                placeholder="e.g., Project Progress Discussion"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="meetingMode">
              <i className='bx bx-video'></i>
              <span>Meeting Mode</span>
              <span className="required">*</span>
            </label>
            <div className="select-wrapper">
              <select
                id="meetingMode"
                name="meetingMode"
                value={formData.meetingMode}
                onChange={handleInputChange}
                required
              >
                <option value="">-- Select mode --</option>
                <option value="ONLINE">🌐 Online Meeting</option>
                <option value="OFFLINE">🏢 In-Person Meeting</option>
              </select>
              <div className="select-icon">
                <i className='bx bx-chevron-down'></i>
              </div>
            </div>
          </div>

          <button type="submit" className="submit-btn">
            <i className='bx bx-send'></i>
            <span>Request Meeting</span>
            <div className="btn-shine"></div>
          </button>
        </form>
      </div>
    </div>
  );

  const renderApprovedMeetings = () => (
    <div className="screen-container">
      {approvedLoading && <div className="sm-empty"><i className="bx bx-loader-alt bx-spin"></i><p>Loading approved meetings...</p></div>}
      {approvedError && <div className="sm-empty"><i className="bx bx-error"></i><p>{approvedError}</p></div>}
      {!approvedLoading && !approvedError && approvedMeetings.length === 0 && (
        <div className="sm-empty">
          <i className="bx bx-calendar-check"></i>
          <p>No approved meetings yet</p>
        </div>
      )}
      <div className="meetings-grid">
        {approvedMeetings.map(meeting => (
          <div key={meeting.id} className="meeting-card">
            <div className="meeting-header">
              <h4 className="meeting-topic">{meeting.topic}</h4>
              <div 
                className="status-badge"
                style={{ backgroundColor: getStatusColor(meeting.status) }}
              >
                <i className={`bx ${getStatusIcon(meeting.status)}`}></i>
                {meeting.status}
              </div>
            </div>

            <div className="meeting-details">
              <div className="detail-item">
                <i className='bx bx-time'></i>
                <span>{meeting.scheduledTime}</span>
              </div>
              <div className="detail-item">
                <i className='bx bx-video'></i>
                <span>{meeting.meetingMode}</span>
              </div>
            </div>

            <div className="meeting-actions">
              {meeting.status === 'APPROVED' && meeting.meetingLink && (
                <button 
                  className="join-btn"
                  onClick={() => handleJoinMeeting(meeting.meetingLink)}
                >
                  <i className='bx bx-video-plus'></i>
                  Join Meeting
                </button>
              )}
              {meeting.status === 'APPROVED' && !meeting.meetingLink && (
                <div className="pending-message">
                  <i className='bx bx-time-five'></i>
                  Waiting for meeting link
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMeetingHistory = () => (
    <div className="screen-container">
      <div className="history-table-container">
        <table className="history-table">
          <thead>
            <tr>
              <th><i className='bx bx-message-detail'></i> Topic</th>
              <th><i className='bx bx-user-check'></i> Guide</th>
              <th><i className='bx bx-time'></i> Scheduled Time</th>
              <th><i className='bx bx-info-circle'></i> Status</th>
            </tr>
          </thead>
          <tbody>
            {meetingHistory.map(meeting => (
              <tr key={meeting.id}>
                <td className="topic-cell">{meeting.topic}</td>
                <td className="guide-cell">
                  <div className="guide-info">
                    <span className="guide-id">{meeting.guideId}</span>
                    <span className="guide-name">{meeting.guideName}</span>
                  </div>
                </td>
                <td className="time-cell">{meeting.scheduledTime}</td>
                <td className="status-cell">
                  <div 
                    className="status-badge-small"
                    style={{ backgroundColor: getStatusColor(meeting.status) }}
                  >
                    <i className={`bx ${getStatusIcon(meeting.status)}`}></i>
                    {meeting.status}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <>
      <link href='https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css' rel='stylesheet' />
      <div className="meeting-scheduler-page">
        <header className="custom-header">
          <div className="header-content">
            <h1 className="page-title">Schedule Meeting</h1>
            <nav className="tab-navigation">
              <button 
                className={`tab-btn ${activeTab === 'request' ? 'active' : ''}`}
                onClick={() => setActiveTab('request')}
              >
                <i className='bx bx-calendar-plus'></i>
                <span>Meeting Request</span>
              </button>
              <button 
                className={`tab-btn ${activeTab === 'approved' ? 'active' : ''}`}
                onClick={() => setActiveTab('approved')}
              >
                <i className='bx bx-check-circle'></i>
                <span>Approved Meetings</span>
              </button>
              <button 
                className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                <i className='bx bx-history'></i>
                <span>Meeting History</span>
              </button>
            </nav>
          </div>
        </header>

        <main className="content-area">
          {activeTab === 'request' && renderMeetingRequest()}
          {activeTab === 'approved' && renderApprovedMeetings()}
          {activeTab === 'history' && renderMeetingHistory()}
        </main>

        <button className="close-btn" onClick={() => onNavigate && onNavigate('dashboard')}>
          <i className='bx bx-x'></i>
        </button>
      </div>
    </>
  );
};

export default MeetingScheduler;
