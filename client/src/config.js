export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Photos are either full URLs (demo data) or filenames uploaded to the server.
export const photoUrl = (photo) =>
  /^https?:\/\//.test(photo) ? photo : `${API_URL}/uploads/${photo}`;
