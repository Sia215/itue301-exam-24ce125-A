const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const status = document.querySelector('#status');

try {
  const response = await fetch(`${apiUrl}/api/health`);
  if (!response.ok) throw new Error(`API returned ${response.status}`);
  const data = await response.json();
  status.textContent = `API status: ${data.status}`;
} catch (error) {
  status.textContent = `Could not reach API at ${apiUrl}. Start the backend and check your env settings.`;
  console.error(error);
}
