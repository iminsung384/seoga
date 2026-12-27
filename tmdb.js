// Vercel Serverless Function: securely proxies read-only TMDB API requests.
// Set TMDB_API_KEY in Vercel Project Settings -> Environment Variables.

const ALLOWED_PATH = /^\/(movie\/popular|search\/movie|movie\/\d+(\/reviews)?)$/;

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawKey = (process.env.TMDB_API_KEY || "").trim();
  if (!rawKey) {
    return res.status(503).json({
      error: "TMDB_API_KEY is not configured in Vercel Environment Variables."
    });
  }

  const targetPath = String(req.query.path || "");
  if (!ALLOWED_PATH.test(targetPath)) {
    return res.status(400).json({ error: "Invalid TMDB endpoint path." });
  }

  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(req.query)) {
    if (k === "path" || k === "api_key") continue;
    params.set(k, Array.isArray(v) ? v[0] : String(v));
  }

  const isBearer = rawKey.length > 60 || rawKey.startsWith("eyJ");
  if (!isBearer) {
    params.set("api_key", rawKey);
  }

  const url = `https://api.themoviedb.org/3${targetPath}?${params.toString()}`;

  try {
    const tmdbRes = await fetch(url, {
      headers: isBearer ? { Authorization: `Bearer ${rawKey}` } : {}
    });
    const data = await tmdbRes.json();

    if (tmdbRes.ok) {
      res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    }
    return res.status(tmdbRes.status).json(data);
  } catch {
    return res.status(502).json({ error: "Failed to reach TMDB upstream server." });
  }
}
