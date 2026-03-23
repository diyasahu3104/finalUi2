import React, { useEffect, useState } from 'react';
import meetingService from '../services/meetingService';
import '../styles/schedulemeeting.css';

const generateMeetingLink = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  const rand = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `https://meet.mentormate.app/${rand(3)}-${rand(4)}-${rand(3)}`;
};

const mapMeeting = (meeting) => ({
  id: meeting.id,
  student: meeting.studentName || meeting.student?.name || 'Unknown Student',
  enrollment: meeting.enrollment || meeting.student?.enrollment || '',
  requestedDate: meeting.requestedDate?.split('T')[0] || '',
  requestedTime: meeting.requestedTime || '',
  topic: meeting.topic || 'Project discussion',
  status: meeting.status || 'PENDING',
  scheduledDate: meeting.scheduledTime?.split('T')[0] || meeting.scheduledDate?.split('T')[0] || '',
  scheduledTime: meeting.scheduledTime?.split('T')[1]?.slice(0, 5) || '',
  mode: meeting.meetingMode || meeting.preferredMode || 'Offline',
  link: meeting.meetingLink || ''
});

const ScheduleMeeting = ({ onBack }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [guideId, setGuideId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [form, setForm] = useState({ date: '', time: '', mode: 'Offline', link: '' });
  const [errors, setErrors] = useState({});
  const [successId, setSuccessId] = useState(null);
  const [modalMode, setModalMode] = useState('approve');
  const [submitting, setSubmitting] = useState(false);

  const refreshMeetings = async (currentGuideId) => {
    const data = await meetingService.getGuideMeetings(currentGuideId);
    setRequests(data.map(mapMeeting));
  };

  useEffect(() => {
    const loadMeetings = async () => {
      try {
        setLoading(true);
        setError('');
        const id = Number.parseInt(localStorage.getItem('userId'), 10);

        if (!id) {
          setError('Guide ID not found. Please login again.');
          return;
        }

        setGuideId(id);
        await refreshMeetings(id);
      } catch (err) {
        console.error('Error fetching meetings:', err);
        setError('Failed to load meeting requests.');
      } finally {
        setLoading(false);
      }
    };

    loadMeetings();
  }, []);

  const pendingList = requests.filter((req) => String(req.status).toUpperCase() === 'PENDING');
  const scheduledList = requests.filter((req) => String(req.status).toUpperCase() === 'APPROVED');

  const openModal = (request, mode = 'approve') => {
    const initialMode = request.mode?.toLowerCase() === 'online' ? 'Online' : 'Offline';

    setSelectedRequest(request);
    setModalMode(mode);
    setForm({
      date: request.scheduledDate || request.requestedDate || '',
      time: request.scheduledTime || request.requestedTime || '',
      mode: initialMode,
      link: initialMode === 'Online' ? request.link || generateMeetingLink() : ''
    });
    setErrors({});
    setSuccessId(null);
    setShowModal(true);
  };

  const closeModal = () => {
    if (submitting) {
      return;
    }

    setShowModal(false);
    setSelectedRequest(null);
    setErrors({});
    setSuccessId(null);
  };

  const handleChange = (field, value) => {
    if (field === 'mode') {
      setForm((prev) => ({
        ...prev,
        mode: value,
        link: value === 'Online' ? prev.link || generateMeetingLink() : ''
      }));
    } else {
      setForm((prev) => ({ ...prev, [field]: value }));
    }

    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleRegenerateLink = () => {
    setForm((prev) => ({ ...prev, link: generateMeetingLink() }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.date) {
      nextErrors.date = 'Date is required';
    }

    if (!form.time) {
      nextErrors.time = 'Time is required';
    }

    if (!form.mode) {
      nextErrors.mode = 'Please select meeting mode';
    }

    return nextErrors;
  };

  const handleConfirm = async () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setSubmitting(true);
      const scheduledTime = `${form.date}T${form.time}:00`;
      await meetingService.approveMeeting(selectedRequest.id, {
        scheduledTime,
        meetingMode: form.mode.toUpperCase(),
        meetingLink: form.mode === 'Online' ? form.link : ''
      });
      await refreshMeetings(guideId);
      setSuccessId(selectedRequest.id);
      setTimeout(() => {
        setSubmitting(false);
        closeModal();
      }, 1400);
    } catch (err) {
      console.error('Approve error:', err);
      setSubmitting(false);
      setErrors({ submit: 'Meeting schedule nahi ho payi. Backend service check kijiye.' });
    }
  };

  const handleReject = async (meetingId) => {
    const confirmed = window.confirm('Kya aap is request ko reject karna chahte ho?');

    if (!confirmed) {
      return;
    }

    try {
      await meetingService.rejectMeeting(meetingId);
      await refreshMeetings(guideId);
    } catch (err) {
      console.error('Reject error:', err);
      window.alert('Reject failed');
    }
  };

  return (
    <div className="sm-container">
      <div className="sm-page-header">
        <div className="sm-page-header-left">
          <button className="sm-back-btn" onClick={onBack}>
            <i className="bx bx-arrow-back"></i>
            Back
          </button>
          <div>
            <h1 className="sm-page-title">
              <i className="bx bx-calendar-plus"></i>
              Schedule Meeting
            </h1>
            <p className="sm-page-sub">Review student requests and schedule meetings</p>
          </div>
        </div>

        <div className="sm-counters">
          <span className="sm-counter pending-counter">
            <i className="bx bx-time-five"></i>
            {pendingList.length} Pending
          </span>
          <span className="sm-counter scheduled-counter">
            <i className="bx bx-check-circle"></i>
            {scheduledList.length} Scheduled
          </span>
        </div>
      </div>

      {loading && (
        <div className="sm-empty">
          <i className="bx bx-loader-alt bx-spin"></i>
          <p>Loading meeting requests...</p>
        </div>
      )}

      {!loading && error && (
        <div className="sm-empty">
          <i className="bx bx-error-circle"></i>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && pendingList.length > 0 && (
        <div className="sm-section-card">
          <div className="sm-section-head">
            <i className="bx bx-time-five"></i>
            <h3>Pending Requests</h3>
          </div>

          <div className="sm-table-wrap">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Enrollment</th>
                  <th>Requested Date</th>
                  <th>Time</th>
                  <th>Topic</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingList.map((request) => (
                  <tr key={request.id}>
                    <td>{request.student}</td>
                    <td>{request.enrollment || '-'}</td>
                    <td>{request.requestedDate || '-'}</td>
                    <td>{request.requestedTime || '-'}</td>
                    <td>{request.topic}</td>
                    <td>
                      <button className="sm-approve-btn" onClick={() => openModal(request, 'approve')}>
                        Approve
                      </button>
                      <button className="sm-reject-btn" onClick={() => handleReject(request.id)}>
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && !error && scheduledList.length > 0 && (
        <div className="sm-section-card">
          <div className="sm-section-head">
            <i className="bx bx-check-circle"></i>
            <h3>Approved Meetings</h3>
          </div>

          <div className="sm-table-wrap">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Date & Time</th>
                  <th>Mode</th>
                  <th>Topic</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {scheduledList.map((meeting) => (
                  <tr key={meeting.id}>
                    <td>{meeting.student}</td>
                    <td>{meeting.scheduledDate || '-'} {meeting.scheduledTime || ''}</td>
                    <td>
                      <span className={`sm-mode-tag ${meeting.mode?.toLowerCase() === 'online' ? 'online' : 'offline'}`}>
                        {meeting.mode || 'Offline'}
                      </span>
                    </td>
                    <td>{meeting.topic}</td>
                    <td>
                      <button className="sm-view-btn" onClick={() => openModal(meeting, 'view')}>
                        <i className="bx bx-show"></i>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && !error && pendingList.length === 0 && scheduledList.length === 0 && (
        <div className="sm-empty">
          <i className="bx bx-calendar-check"></i>
          <p>No meeting requests yet</p>
        </div>
      )}

      {showModal && selectedRequest && (
        <div className="sm-overlay" onClick={closeModal}>
          <div className="sm-modal" onClick={(event) => event.stopPropagation()}>
            <div className="sm-modal-header">
              <div className="sm-modal-title-wrap">
                <div className="sm-modal-icon-box">
                  <i className={`bx ${modalMode === 'approve' ? 'bx-calendar-check' : 'bx-show-alt'}`}></i>
                </div>
                <div>
                  <h3>{modalMode === 'approve' ? 'Schedule Meeting' : 'Meeting Details'}</h3>
                  <p>
                    Student: <strong>{selectedRequest.student}</strong>
                  </p>
                </div>
              </div>
              <button className="sm-modal-close" onClick={closeModal}>
                <i className="bx bx-x"></i>
              </button>
            </div>

            <div className="sm-modal-body">
              {successId === selectedRequest.id ? (
                <div className="sm-success-state">
                  <div className="sm-success-icon">
                    <i className="bx bx-check"></i>
                  </div>
                  <h4>Meeting scheduled successfully</h4>
                  <p>Student request approve ho gayi hai.</p>
                </div>
              ) : (
                <>
                  <div className="sm-request-info">
                    <div className="sm-request-info-item">
                      <i className="bx bx-book-content"></i>
                      <span>{selectedRequest.topic}</span>
                    </div>
                    <div className="sm-request-info-item">
                      <i className="bx bx-id-card"></i>
                      <span>{selectedRequest.enrollment || 'Enrollment not available'}</span>
                    </div>
                    <div className="sm-request-info-item">
                      <i className="bx bx-time-five"></i>
                      <span>{selectedRequest.requestedDate || '-'} {selectedRequest.requestedTime || ''}</span>
                    </div>
                  </div>

                  <div className="sm-form">
                    <div className="sm-form-row">
                      <div className="sm-field">
                        <label className="sm-label">
                          <i className="bx bx-calendar"></i>
                          Date
                          {modalMode === 'approve' && <span className="sm-required">*</span>}
                        </label>
                        <input
                          type="date"
                          className={`sm-input ${errors.date ? 'sm-input-error' : ''}`}
                          value={form.date}
                          onChange={(event) => handleChange('date', event.target.value)}
                          readOnly={modalMode === 'view'}
                        />
                        {errors.date && (
                          <span className="sm-error-msg">
                            <i className="bx bx-error-circle"></i>
                            {errors.date}
                          </span>
                        )}
                      </div>

                      <div className="sm-field">
                        <label className="sm-label">
                          <i className="bx bx-time"></i>
                          Time
                          {modalMode === 'approve' && <span className="sm-required">*</span>}
                        </label>
                        <input
                          type="time"
                          className={`sm-input ${errors.time ? 'sm-input-error' : ''}`}
                          value={form.time}
                          onChange={(event) => handleChange('time', event.target.value)}
                          readOnly={modalMode === 'view'}
                        />
                        {errors.time && (
                          <span className="sm-error-msg">
                            <i className="bx bx-error-circle"></i>
                            {errors.time}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="sm-field">
                      <label className="sm-label">
                        <i className="bx bx-video"></i>
                        Meeting Mode
                        {modalMode === 'approve' && <span className="sm-required">*</span>}
                      </label>

                      {modalMode === 'view' ? (
                        <input type="text" className="sm-input" value={form.mode} readOnly />
                      ) : (
                        <div className="sm-mode-options">
                          <button
                            type="button"
                            className={`sm-mode-btn ${form.mode === 'Online' ? 'active' : ''}`}
                            onClick={() => handleChange('mode', 'Online')}
                          >
                            <i className="bx bx-video"></i>
                            Online
                          </button>
                          <button
                            type="button"
                            className={`sm-mode-btn ${form.mode === 'Offline' ? 'active' : ''}`}
                            onClick={() => handleChange('mode', 'Offline')}
                          >
                            <i className="bx bx-map"></i>
                            Offline
                          </button>
                        </div>
                      )}

                      {errors.mode && (
                        <span className="sm-error-msg">
                          <i className="bx bx-error-circle"></i>
                          {errors.mode}
                        </span>
                      )}
                    </div>

                    {form.mode === 'Online' && (
                      <div className="sm-field sm-field-animate">
                        <label className="sm-label">
                          <i className="bx bx-link"></i>
                          Meeting Link
                        </label>
                        <div className="sm-link-row">
                          <div className="sm-link-display">
                            <i className="bx bx-link-external"></i>
                            <span className="sm-link-text">{form.link}</span>
                          </div>
                          {modalMode === 'approve' && (
                            <button type="button" className="sm-regen-btn" onClick={handleRegenerateLink}>
                              <i className="bx bx-refresh"></i>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {modalMode === 'view' && form.mode === 'Online' && form.link && (
                      <a href={form.link} target="_blank" rel="noreferrer" className="sm-join-link">
                        <i className="bx bx-link-external"></i>
                        Open meeting link
                      </a>
                    )}

                    {errors.submit && (
                      <span className="sm-error-msg">
                        <i className="bx bx-error-circle"></i>
                        {errors.submit}
                      </span>
                    )}

                    <div className="sm-modal-footer">
                      <button className="sm-cancel-btn" onClick={closeModal}>
                        {modalMode === 'approve' ? 'Cancel' : 'Close'}
                      </button>

                      {modalMode === 'approve' && (
                        <button className="sm-confirm-btn" onClick={handleConfirm} disabled={submitting}>
                          <i className={`bx ${submitting ? 'bx-loader-alt bx-spin' : 'bx-check-circle'}`}></i>
                          {submitting ? 'Scheduling...' : 'Confirm Schedule'}
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduleMeeting;
