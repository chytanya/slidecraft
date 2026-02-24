import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor - handle token refresh
let refreshing = false;
let refreshQueue = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      if (refreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      refreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefresh } = res.data;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefresh);

        refreshQueue.forEach(({ resolve }) => resolve(accessToken));
        refreshQueue = [];

        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (err) {
        refreshQueue.forEach(({ reject }) => reject(err));
        refreshQueue = [];
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        refreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/me', data),
};

// Presentations
export const presentationsAPI = {
  list: () => api.get('/presentations'),
  get: (id) => api.get(`/presentations/${id}`),
  create: (data) => api.post('/presentations', data),
  generate: (data) => api.post('/presentations/generate', data),
  update: (id, data) => api.put(`/presentations/${id}`, data),
  delete: (id) => api.delete(`/presentations/${id}`),
  modifySlide: (id, slideIndex, data) => api.patch(`/presentations/${id}/slide/${slideIndex}`, data),
  analyzeTheme: (formData) => api.post('/presentations/analyze-theme', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Comments
export const commentsAPI = {
  list: (presentationId) => api.get(`/presentations/${presentationId}/comments`),
  create: (presentationId, data) => api.post(`/presentations/${presentationId}/comments`, data),
  update: (presentationId, commentId, data) => api.put(`/presentations/${presentationId}/comments/${commentId}`, data),
  delete: (presentationId, commentId) => api.delete(`/presentations/${presentationId}/comments/${commentId}`),
};

// Collaborators
export const collaboratorsAPI = {
  list: (presentationId) => api.get(`/presentations/${presentationId}/collaborators`),
  invite: (presentationId, data) => api.post(`/presentations/${presentationId}/collaborators`, data),
  update: (presentationId, collabId, data) => api.put(`/presentations/${presentationId}/collaborators/${collabId}`, data),
  remove: (presentationId, collabId) => api.delete(`/presentations/${presentationId}/collaborators/${collabId}`),
  getInvite: (token) => api.get(`/join/${token}`),
};
