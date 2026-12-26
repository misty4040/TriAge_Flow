const API_BASE = import.meta.env.VITE_API_BASE || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.error || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.details = data.details;
    throw err;
  }

  return data;
}

export function fetchIssues(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return request(`/issues${qs ? `?${qs}` : ''}`);
}

export function fetchIssueStats() {
  return request('/issues/stats');
}

export function fetchIssueById(id) {
  return request(`/issues/${id}`);
}

export function createIssue(payload) {
  return request('/issues', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateIssue(id, payload) {
  return request(`/issues/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteIssue(id) {
  return request(`/issues/${id}`, {
    method: 'DELETE',
  });
}

export function addIssueComment(id, payload) {
  return request(`/issues/${id}/comments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
