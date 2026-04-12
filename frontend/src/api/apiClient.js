const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Enhanced fetch wrapper for Tameru API
 * @param {string} endpoint - The API endpoint (e.g., '/auth/login')
 * @param {object} options - Standard fetch options
 */
export const apiClient = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Ensure credentials are included for cookies (split domain support)
  const defaultOptions = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, defaultOptions);
    
    // Check for 401 Unauthorized to handle session expiry
    if (response.status === 401 && !url.includes('/auth/me')) {
      // Optional: Handle auto-logout or redirect here
      console.warn('Session expired or unauthorized');
    }

    return response;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
};
