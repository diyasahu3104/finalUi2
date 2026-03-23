const MEETING_BASE = "http://localhost:8083/api/meetings";

// Helper function to get the current token
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const createMeetingRequest = async (meetingData) => {
    const response = await fetch(`${MEETING_BASE}/request`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(meetingData)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to create meeting request');
    }
    return response.json();
};

const handleJsonResponse = async (response, fallbackMessage) => {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || fallbackMessage);
    }

    return response.json();
};

export const getGuideMeetings = async (guideId) => {
    const response = await fetch(`${MEETING_BASE}/guide/${guideId}`, {
        method: 'GET',
        headers: getAuthHeaders()
    });

    return handleJsonResponse(response, 'Failed to fetch guide meetings');
};

export const getStudentApprovedMeetings = async (studentId) => {
    const response = await fetch(`${MEETING_BASE}/student/${studentId}/approved`, {
        method: 'GET',
        headers: getAuthHeaders()
    });

    return handleJsonResponse(response, 'Failed to fetch approved student meetings');
};

export const getStudentAllMeetings = async (studentId) => {
    const response = await fetch(`${MEETING_BASE}/student/${studentId}/all`, {
        method: 'GET',
        headers: getAuthHeaders()
    });

    return handleJsonResponse(response, 'Failed to fetch all student meetings');
};

export const approveMeeting = async (meetingId, approvalData) => {
    const response = await fetch(`${MEETING_BASE}/approve/${meetingId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(approvalData)
    });

    return handleJsonResponse(response, 'Failed to approve meeting');
};

export const rejectMeeting = async (meetingId) => {
    const response = await fetch(`${MEETING_BASE}/reject/${meetingId}`, {
        method: 'PUT',
        headers: getAuthHeaders()
    });

    return handleJsonResponse(response, 'Failed to reject meeting');
};

export const completeMeeting = async (meetingId) => {
    const response = await fetch(`${MEETING_BASE}/complete/${meetingId}`, {
        method: 'PUT',
        headers: getAuthHeaders()
    });

    return handleJsonResponse(response, 'Failed to complete meeting');
};

const meetingService = {
    createMeetingRequest,
    getGuideMeetings,
    getStudentApprovedMeetings,
    getStudentAllMeetings,
    approveMeeting,
    rejectMeeting,
    completeMeeting
};

export default meetingService;
