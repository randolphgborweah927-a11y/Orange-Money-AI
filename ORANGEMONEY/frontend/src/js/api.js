const API_BASE = window.API_BASE_URL || 'http://localhost:4000';

async function request(path, opts = {}) {
  const headers = opts.headers || {};
  if (!opts.body || opts.body instanceof FormData) {
    // let content-type be set automatically for FormData
  } else {
    headers['Content-Type'] = 'application/json';
  }

  const token = localStorage.getItem('om_token');
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const msg = (data && data.error) || res.statusText || 'API error';
    throw new Error(msg);
  }
  return data;
}

export async function login(email, password) {
  return request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function register(payload) {
  return request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
}

export async function getMe() {
  return request('/api/auth/me');
}

export async function getTransactions() {
  return request('/api/transactions');
}

export async function createTransaction(tx) {
  return request('/api/transactions', { method: 'POST', body: JSON.stringify(tx) });
}

export async function scoreTransaction(tx) {
  return request('/api/fraud-detection/score', { method: 'POST', body: JSON.stringify(tx) });
}

export async function uploadScreenshot(file, reference) {
  const fd = new FormData();
  fd.append('screenshot', file);
  if (reference) fd.append('reference', reference);
  return request('/api/screenshot-check', { method: 'POST', body: fd });
}

export async function createReport(report) {
  return request('/api/reports', { method: 'POST', body: JSON.stringify(report) });
}

export async function listReports() {
  return request('/api/reports');
}

export async function adminListUsers() {
  return request('/api/admin/users');
}

export async function aiChat(message) {
  return request('/api/ai/chat', { method: 'POST', body: JSON.stringify({ message }) });
}

export default { login, register, getMe, getTransactions, createTransaction, scoreTransaction, uploadScreenshot, createReport, listReports, adminListUsers };
