// This public, read-only endpoint never receives bookings or personal data.
const demoStatus = Object.freeze({
  mode: 'demo',
  appointmentsEnabled: false,
  smsEnabled: false,
  whatsappEnabled: false
});
const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff'
};
export default {
  fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return Response.json({ error: 'Method not allowed' }, {
        status: 405, headers: { ...headers, Allow: 'GET, HEAD' }
      });
    }
    if (new URL(request.url).search) {
      return Response.json({ error: 'No query parameters accepted' }, { status: 400, headers });
    }
    if (request.method === 'HEAD') {
      return new Response(null, { headers: { ...headers, 'Content-Type': 'application/json' } });
    }
    return Response.json(demoStatus, { headers });
  }
};
