import Hub from '../models/Hub.js';
import { getCachedHubs, setCachedHubs } from '../cache/hubCache.js';

// GET /api/v1/hubs
// GET /api/v1/hubs?operational=true
export async function getHubs(req, res) {
  try {
    const operationalOnly = req.query.operational === 'true';

    // ── Cache hit ──────────────────────────────────────────────────────────
    const cached = getCachedHubs(operationalOnly);
    if (cached) {
      console.log(`[cache] HIT  hubs (operational=${operationalOnly})`);
      return res.json({ success: true, data: cached, fromCache: true });
    }

    // ── Cache miss — fetch from MongoDB ────────────────────────────────────
    console.log(`[cache] MISS hubs (operational=${operationalOnly}) — querying MongoDB`);
    const filter = operationalOnly ? { isOperational: true } : {};
    const hubs = await Hub.find(filter).sort({ city: 1 });

    setCachedHubs(operationalOnly, hubs);
    res.json({ success: true, data: hubs, fromCache: false });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
}
