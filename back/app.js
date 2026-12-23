export function createHandler({ env, fetchImpl = fetch, now = Date.now }) {
  const perIp = new Map();
  const globalHits = [];

  function purge(ts) {
    for (const [ip, hits] of perIp) {
      const kept = hits.filter((t) => ts - t < 3600_000);
      if (kept.length === 0) perIp.delete(ip);
      else perIp.set(ip, kept);
    }
    while (globalHits.length && ts - globalHits[0] >= 86_400_000) globalHits.shift();
  }

  function send(res, status, body) {
    const json = JSON.stringify(body);
    res.writeHead(status, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(json) });
    res.end(json);
  }

  function readBody(req, cb) {
    const chunks = [];
    let size = 0;
    let done = false;
    req.on("data", (c) => {
      size += c.length;
      if (size > 10240) {
        if (!done) { done = true; cb(null, true); }
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => { if (!done) { done = true; cb(Buffer.concat(chunks).toString("utf8"), false); } });
    req.on("error", () => { if (!done) { done = true; cb(null, true); } });
  }

  function validate({ nom, email, message }) {
    if (typeof nom !== "string" || typeof email !== "string" || typeof message !== "string") return false;
    const n = nom.trim();
    if (n.length < 1 || n.length > 100 || /[\r\n]/.test(n)) return false;
    const e = email.trim();
    if (e.length < 3 || e.length > 254 || /\s/.test(e) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return false;
    const m = message.trim();
    if (m.length < 10 || m.length > 5000) return false;
    return true;
  }

  async function handlePost(req, res) {
    const ts = now();
    purge(ts);
    const cf = req.headers["cf-connecting-ip"];
    const xff = req.headers["x-forwarded-for"];
    const ip = (cf && String(cf).trim()) || (xff && String(xff).split(",")[0].trim()) || req.socket.remoteAddress || "unknown";

    const ct = (req.headers["content-type"] || "").trim().toLowerCase();
    if (!ct.startsWith("application/json")) return send(res, 415, { ok: false, erreur: "content-type invalide" });

    readBody(req, async (raw, tooLarge) => {
      try {
        if (tooLarge) return send(res, 413, { ok: false, erreur: "corps trop volumineux" });
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch {
          return send(res, 400, { ok: false, erreur: "json invalide" });
        }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return send(res, 400, { ok: false, erreur: "json invalide" });
        }

        // Contrôle et comptage sans attente entre les deux : des requêtes simultanées
        // ne peuvent pas passer toutes avant d'être comptées.
        const ipHits = perIp.get(ip) || [];
        if (ipHits.length >= 5 || globalHits.length >= 50) {
          return send(res, 429, { ok: false, erreur: "trop de requêtes" });
        }
        ipHits.push(ts);
        perIp.set(ip, ipHits);
        globalHits.push(ts);

        if (parsed.site && String(parsed.site).trim() !== "") return send(res, 200, { ok: true });

        if (!validate(parsed)) return send(res, 400, { ok: false, erreur: "champs invalides" });
        const nom = parsed.nom.trim();
        const email = parsed.email.trim();
        const message = parsed.message.trim();

        if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
          return send(res, 503, { ok: false, erreur: "service indisponible" });
        }

        try {
          const resp = await fetchImpl("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${env.RESEND_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: env.CONTACT_FROM,
              to: [env.CONTACT_TO],
              reply_to: email,
              subject: "Portfolio : message de " + nom,
              text: `${nom} <${email}>\n\n${message}`,
            }),
            signal: AbortSignal.timeout(10_000),
          });
          if (!resp.ok) {
            console.error("envoi du message échoué, statut", resp.status);
            return send(res, 502, { ok: false, erreur: "échec de l'envoi" });
          }
          return send(res, 200, { ok: true });
        } catch {
          console.error("envoi du message échoué, exception");
          return send(res, 502, { ok: false, erreur: "échec de l'envoi" });
        }
      } catch (err) {
        console.error("erreur interne, statut 500");
        try { send(res, 500, { ok: false, erreur: "erreur interne" }); } catch {}
      }
    });
  }

  return function handler(req, res) {
    try {
      const url = new URL(req.url, "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/health") {
        return send(res, 200, { ok: true });
      }
      if (req.method === "POST" && url.pathname === "/api/contact") {
        handlePost(req, res).catch(() => {
          try { send(res, 500, { ok: false, erreur: "erreur interne" }); } catch {}
        });
        return;
      }
      return send(res, 404, { ok: false, erreur: "introuvable" });
    } catch {
      try { send(res, 500, { ok: false, erreur: "erreur interne" }); } catch {}
    }
  };
}
