import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login:    (data) => API.post('/auth/login', data),
  getMe:    ()     => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

export const questionAPI = {
  generate: (data) => API.post('/questions/generate', data),
  getAll:   (params) => API.get('/questions', { params }),
};

export const interviewAPI = {
  start:    (data) => API.post('/interviews/start', data),
  answer:   (data) => API.post('/interviews/answer', data),
  chat:     (data) => API.post('/interviews/chat', data),
  complete: (data) => API.post('/interviews/complete', data),
  getAll:   ()     => API.get('/interviews'),
  getOne:   (id)   => API.get(`/interviews/${id}`),
};

export const reportAPI = {
  getByInterview: (interviewId) => API.get(`/reports/${interviewId}`),
  getAll:         ()            => API.get('/reports'),
  skillGap:       (data)        => API.post('/reports/skill-gap', data),
};

export const dashboardAPI = {
  get:      ()  => API.get('/dashboard'),
  getAdmin: ()  => API.get('/dashboard/admin'),
};

export default API;
