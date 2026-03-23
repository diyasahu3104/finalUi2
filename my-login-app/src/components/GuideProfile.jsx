import React, { useEffect, useState } from 'react';
import '../styles/guideFixed.css';
import { getCurrentUserDetails } from '../services/adminService';

const GuideProfile = ({ onBack }) => {
  const [profileData, setProfileData] = useState({
    fullName: localStorage.getItem('name') || 'Guide User',
    guideId: localStorage.getItem('userId') || 'N/A',
    email: 'N/A',
    designation: localStorage.getItem('role') || 'GUIDE',
    department: 'MentorMate Guide',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const loadGuideProfile = async () => {
      const userId = localStorage.getItem('userId');

      if (!userId) {
        setIsLoading(false);
        return;
      }

      try {
        const user = await getCurrentUserDetails(userId);
        setProfileData({
          fullName: user?.name || localStorage.getItem('name') || 'Guide User',
          guideId: user?.userId || userId,
          email: user?.email || 'N/A',
          designation: user?.role || localStorage.getItem('role') || 'GUIDE',
          department: 'MentorMate Guide',
        });
      } catch (error) {
        setLoadError('Unable to load latest guide details.');
      } finally {
        setIsLoading(false);
      }
    };

    loadGuideProfile();
  }, []);

  const profileImage = localStorage.getItem('guideProfileImage');
  const initials = (profileData.fullName || 'Guide')
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="guide-profile-page">
      <div className="guide-profile-header">
        <button className="back-btn" onClick={onBack}>
          <i className='bx bx-arrow-back'></i>
          Back to Dashboard
        </button>
        <div>
          <h2>Guide Profile</h2>
          <p>Logged-in guide account information</p>
        </div>
      </div>

      <div className="guide-profile-card">
        <div className="guide-profile-hero-panel">
          <div className="guide-profile-hero">
            <div className="guide-profile-avatar">
              {profileImage ? (
                <img src={profileImage} alt="Guide profile" />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="guide-profile-title">
              <span className="guide-profile-kicker">MentorMate Guide</span>
              <h3>{profileData.fullName || 'Guide'}</h3>
              <div className="guide-profile-role-row">
                <span>{profileData.designation || 'GUIDE'}</span>
                <span className={`guide-session-badge ${localStorage.getItem('token') ? 'active' : 'inactive'}`}>
                  {localStorage.getItem('token') ? 'Session Active' : 'Logged Out'}
                </span>
              </div>
            </div>
          </div>

          <div className="guide-profile-highlights">
            <div className="guide-highlight-card">
              <label>Guide ID</label>
              <strong>{profileData.guideId || 'Not available'}</strong>
            </div>
            <div className="guide-highlight-card">
              <label>Email</label>
              <strong>{profileData.email || 'N/A'}</strong>
            </div>
            <div className="guide-highlight-card">
              <label>Department</label>
              <strong>{profileData.department}</strong>
            </div>
          </div>
        </div>

        <div className="guide-profile-content-grid">
          <div className="guide-profile-section-card">
            <div className="guide-profile-section-head">
              <i className='bx bx-id-card'></i>
              <div>
                <h4>Identity</h4>
                <p>Basic account details for the logged-in guide.</p>
              </div>
            </div>

            <div className="guide-profile-details">
              <div className="guide-profile-item">
                <label>Full Name</label>
                <p>{profileData.fullName || 'Not available'}</p>
              </div>
              <div className="guide-profile-item">
                <label>Guide ID</label>
                <p>{profileData.guideId || 'Not available'}</p>
              </div>
              <div className="guide-profile-item">
                <label>Email ID</label>
                <p>{profileData.email || 'N/A'}</p>
              </div>
              <div className="guide-profile-item">
                <label>Designation</label>
                <p>{profileData.designation || 'GUIDE'}</p>
              </div>
            </div>
          </div>

          <div className="guide-profile-section-card accent-card">
            <div className="guide-profile-section-head">
              <i className='bx bx-shield-quarter'></i>
              <div>
                <h4>Access Summary</h4>
                <p>Your dashboard is linked to the active authenticated guide session.</p>
              </div>
            </div>

            <div className="guide-profile-summary-list">
              <div className="guide-summary-row">
                <span>Profile fetch status</span>
                <strong>{isLoading ? 'Loading...' : loadError ? 'Using saved session data' : 'Live data loaded'}</strong>
              </div>
              <div className="guide-summary-row">
                <span>Login session</span>
                <strong>{localStorage.getItem('token') ? 'Authenticated' : 'Unavailable'}</strong>
              </div>
              <div className="guide-summary-row">
                <span>Profile image</span>
                <strong>{profileImage ? 'Added' : 'Not uploaded'}</strong>
              </div>
              <div className="guide-summary-row">
                <span>Theme preference</span>
                <strong>{localStorage.getItem('theme') || 'default'}</strong>
              </div>
            </div>
          </div>
        </div>

        {loadError && (
          <div className="guide-profile-section-card" style={{ marginTop: '1rem' }}>
            <div className="guide-profile-section-head">
              <i className='bx bx-error-circle'></i>
              <div>
                <h4>Profile Notice</h4>
                <p>{loadError}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GuideProfile;
