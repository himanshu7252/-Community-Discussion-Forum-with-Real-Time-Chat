const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const request = async (path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Try to parse JSON; if that fails, fall back to raw text
  let data;
  try {
    data = await response.json();
  } catch (jsonErr) {
    const text = await response.text().catch(() => '');
    data = text ? { message: text } : {};
  }

  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
};

export const registerUser = (payload) => request('/auth/register', { method: 'POST', body: payload });
export const loginUser = (payload) => request('/auth/login', { method: 'POST', body: payload });
export const getCurrentUser = (token) => request('/auth/me', { token });

export const getDiscussions = (token) => request('/discussions', { token });
export const getDiscussion = (discussionId, token) => request(`/discussions/${discussionId}`, { token });
export const createDiscussion = (payload, token) => request('/discussions', { method: 'POST', token, body: payload });
export const joinDiscussion = (discussionId, token) => request(`/discussions/${discussionId}/join`, { method: 'POST', token });
export const deleteDiscussion = (discussionId, token) => request(`/discussions/${discussionId}`, { method: 'DELETE', token });

export const getComments = (discussionId, token) => request(`/discussions/${discussionId}/comments`, { token });
export const createComment = (discussionId, payload, token) =>
  request(`/discussions/${discussionId}/comments`, { method: 'POST', token, body: payload });

export const getMessages = (discussionId, token) => request(`/discussions/${discussionId}/messages`, { token });

export const getNotifications = (token) => request('/notifications', { token });
export const markNotificationRead = (notificationId, token) =>
  request(`/notifications/${notificationId}/read`, { method: 'PATCH', token });
export const markAllNotificationsRead = (token) =>
  request('/notifications/read-all', { method: 'PATCH', token });
