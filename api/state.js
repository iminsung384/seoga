// Vercel Serverless Function: syncs SEOGA shelf state with Supabase Postgres via REST API.
// Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) in Vercel Environment Variables.

const TABLE = "seoga_state";

function sanitizeId(raw) {
  const cleaned = String(raw || "default")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  return cleaned || "default";
}

module.exports = async function handler(req, res) {
  const rawSupabaseUrl = (process.env.SUPABASE_URL || "").trim();
  let supabaseUrl = "";
  try {
    supabaseUrl = rawSupabaseUrl ? new URL(rawSupabaseUrl).origin : "";
  } catch {
    supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1.*$/i, "").replace(/\/+$/, "");
  }
  const supabaseKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ""
  ).trim();

  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({
      error: "Supabase is not configured in Vercel Environment Variables."
    });
  }

  const spaceId = sanitizeId(req.query.id);
  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    "Content-Type": "application/json"
  };

  try {
    if (req.method === "GET") {
      const url = `${supabaseUrl}/rest/v1/${TABLE}?id=eq.${encodeURIComponent(spaceId)}&select=data,updated_at`;
      const dbRes = await fetch(url, { headers });
      if (!dbRes.ok) {
        const text = await dbRes.text();
        return res.status(dbRes.status).json({ error: text || "Supabase read failed." });
      }
      const rows = await dbRes.json();
      const row = Array.isArray(rows) ? rows[0] : null;
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({
        id: spaceId,
        data: row ? row.data : null,
        updatedAt: row ? row.updated_at : null
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const payload = {
        id: spaceId,
        data: body.data || {},
        updated_at: new Date().toISOString()
      };

      const url = `${supabaseUrl}/rest/v1/${TABLE}?on_conflict=id`;
      const dbRes = await fetch(url, {
        method: "POST",
        headers: {
          ...headers,
          Prefer: "resolution=merge-duplicates,return=minimal"
        },
        body: JSON.stringify(payload)
      });

      if (!dbRes.ok) {
        const text = await dbRes.text();
        return res.status(dbRes.status).json({ error: text || "Supabase write failed." });
      }
      return res.status(200).json({ ok: true, id: spaceId, updatedAt: payload.updated_at });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch {
    return res.status(502).json({ error: "Failed to reach Supabase." });
  }
};
