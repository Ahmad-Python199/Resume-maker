/**
 * Returns a CSS color string based on an ATS score.
 * 80+ = success (green), 60+ = warning (yellow), below = danger (red)
 */
export function scoreColor(score) {
  if (score >= 80) return 'var(--color-success)';
  if (score >= 60) return 'var(--color-warning)';
  return 'var(--color-danger)';
}

export function scoreBadgeClass(score) {
  if (score >= 80) return 'badge-success';
  if (score >= 60) return 'badge-warning';
  return 'badge-danger';
}

/**
 * Format a date string to a human-readable relative or absolute format.
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'Unknown';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format a datetime to a short readable string.
 */
export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Extract a user-friendly error message from an axios error.
 */
export function getErrorMessage(error) {
  if (error?.response?.data?.detail) {
    const detail = error.response.data.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) return detail.map(d => d.msg).join(', ');
  }
  if (error?.message) return error.message;
  return 'An unexpected error occurred. Please try again.';
}

/**
 * Validate that a file is PDF or DOCX and under 5MB.
 */
export function validateResumeFile(file) {
  const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  const allowedExt = ['.pdf', '.docx'];
  const ext = '.' + file.name.split('.').pop().toLowerCase();

  if (!allowedExt.includes(ext)) {
    return 'Only PDF and DOCX files are supported.';
  }
  if (file.size > 5 * 1024 * 1024) {
    return 'File size must be under 5MB.';
  }
  return null;
}

/**
 * Truncate a string to a max length with ellipsis.
 */
export function truncate(str, max = 40) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
}

/**
 * Get initials from a full name.
 */
export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
