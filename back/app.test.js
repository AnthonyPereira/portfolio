import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createHandler } from "./app.js";

const env = {
  RESEND_API_KEY: "k",
  CONTACT_TO: "to@example.com",
  CONTACT_FROM: "from@example.com",
};

function startServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

function request(server, method, path, { headers = {}, body = null } = {}) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, method, path, headers },
      (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => resolve({ status: res.statusCode, body: data ? JSON.parse(data) : null }));
      }
    );
    req.on("error", reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

const valid = { nom: "Alice", email: "a@b.c", message: "Bonjour ceci est un message." };
const jsonHeaders = { "content-type": "application/json" };

test("GET /api/health -> 200", async () => {
  const server = await startServer(createHandler({ env, fetchImpl: async () => ({ ok: true }) }));
  try {
    const r = await request(server, "GET", "/api/health");
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { ok: true });
  } finally { server.close(); }
});

test("404 sur route inconnue", async () => {
  const server = await startServer(createHandler({ env }));
  try {
    const r = await request(server, "GET", "/autre");
    assert.equal(r.status, 404);
  } finally { server.close(); }
});

test("415 si content-type incorrect", async () => {
  const server = await startServer(createHandler({ env }));
  try {
    const r = await request(server, "POST", "/api/contact", { headers: { "content-type": "text/plain" }, body: JSON.stringify(valid) });
    assert.equal(r.status, 415);
  } finally { server.close(); }
});

test("413 si corps trop grand", async () => {
  const server = await startServer(createHandler({ env }));
  try {
    const big = JSON.stringify({ ...valid, message: "x".repeat(40_000) });
    const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: big });
    assert.equal(r.status, 413);
  } finally { server.close(); }
});

test("400 si JSON invalide", async () => {
  const server = await startServer(createHandler({ env }));
  try {
    const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: "{oops" });
    assert.equal(r.status, 400);
  } finally { server.close(); }
});

test("400 si JSON pas un objet", async () => {
  const server = await startServer(createHandler({ env }));
  try {
    const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: "[1]" });
    assert.equal(r.status, 400);
  } finally { server.close(); }
});

test("piège à robots : champ caché non vide -> 200 sans envoi", async () => {
  let called = 0;
  const server = await startServer(createHandler({ env, fetchImpl: async () => { called++; return { ok: true }; } }));
  try {
    const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: JSON.stringify({ ...valid, reference_interne: "http://spam" }) });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { ok: true });
    assert.equal(called, 0);
  } finally { server.close(); }
});

test("400 champs invalides", async () => {
  for (const bad of [
    { ...valid, nom: "" },
    { ...valid, nom: "a\nb" },
    { ...valid, nom: "x".repeat(101) },
    { ...valid, email: "pas-un-email" },
    { ...valid, email: "a b@c.d" },
    { ...valid, email: "x".repeat(255) },
    { ...valid, message: "court" },
    { ...valid, message: "y".repeat(5001) },
  ]) {
    const server = await startServer(createHandler({ env }));
    try {
      const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: JSON.stringify(bad) });
      assert.equal(r.status, 400);
      assert.deepEqual(r.body, { ok: false, erreur: "champs invalides" });
    } finally { server.close(); }
  }
});

test("503 si env manquant", async () => {
  const server = await startServer(createHandler({ env: {}, fetchImpl: async () => ({ ok: true }) }));
  try {
    const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: JSON.stringify(valid) });
    assert.equal(r.status, 503);
  } finally { server.close(); }
});

test("502 si réponse Resend non ok", async () => {
  const server = await startServer(createHandler({ env, fetchImpl: async () => ({ ok: false, status: 422 }) }));
  try {
    const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: JSON.stringify(valid) });
    assert.equal(r.status, 502);
  } finally { server.close(); }
});

test("502 si fetch échoue", async () => {
  const server = await startServer(createHandler({ env, fetchImpl: async () => { throw new Error("down"); } }));
  try {
    const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: JSON.stringify(valid) });
    assert.equal(r.status, 502);
  } finally { server.close(); }
});

test("200 et appel Resend correct en cas de succès", async () => {
  let captured;
  const server = await startServer(createHandler({ env, fetchImpl: async (url, opts) => { captured = { url, opts }; return { ok: true }; } }));
  try {
    const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: JSON.stringify(valid) });
    assert.equal(r.status, 200);
    assert.equal(captured.url, "https://api.resend.com/emails");
    assert.equal(captured.opts.method, "POST");
    assert.equal(captured.opts.headers.Authorization, "Bearer k");
    const body = JSON.parse(captured.opts.body);
    assert.equal(body.from, "from@example.com");
    assert.deepEqual(body.to, ["to@example.com"]);
    assert.equal(body.reply_to, "a@b.c");
    assert.equal(body.subject, "Portfolio : message de Alice");
    assert.equal(captured.opts.signal instanceof AbortSignal, true);
  } finally { server.close(); }
});

test("limite : 5 requêtes/heure par IP puis 429", async () => {
  const server = await startServer(createHandler({ env, fetchImpl: async () => ({ ok: true }) }));
  try {
    for (let i = 0; i < 5; i++) {
      const r = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: JSON.stringify(valid) });
      assert.equal(r.status, 200);
    }
    const r6 = await request(server, "POST", "/api/contact", { headers: jsonHeaders, body: JSON.stringify(valid) });
    assert.equal(r6.status, 429);
  } finally { server.close(); }
});

test("limite : 50 par 24 h au total, même depuis IPs différentes", async () => {
  const server = await startServer(createHandler({ env, fetchImpl: async () => ({ ok: true }) }));
  try {
    for (let i = 0; i < 50; i++) {
      const r = await request(server, "POST", "/api/contact", {
        headers: { ...jsonHeaders, "cf-connecting-ip": `10.0.0.${i}` },
        body: JSON.stringify(valid),
      });
      assert.equal(r.status, 200);
    }
    const r51 = await request(server, "POST", "/api/contact", {
      headers: { ...jsonHeaders, "cf-connecting-ip": "10.0.0.99" },
      body: JSON.stringify(valid),
    });
    assert.equal(r51.status, 429);
  } finally { server.close(); }
});

async function startApp(options) {
  const server = http.createServer(createHandler(options));
  await new Promise((resolve) => server.listen(0, resolve));
  const url = `http://127.0.0.1:${server.address().port}/api/contact`;
  const post = async (body, headers = {}) => {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
    return response.status;
  };
  return { server, post };
}

const fullEnv = { RESEND_API_KEY: "k", CONTACT_TO: "a@b.fr", CONTACT_FROM: "c@d.fr" };
const validBody = { nom: "Ada", email: "ada@example.com", message: "Bonjour, voici un message." };
const fakeSend = async () => new Response("{}");

test("la limite tient face à des requêtes simultanées", async () => {
  const { server, post } = await startApp({ env: {} });
  const statuses = await Promise.all(Array.from({ length: 12 }, () => post({ reference_interne: "robot" })));
  server.close();
  assert.equal(statuses.filter((status) => status === 200).length, 5);
  assert.equal(statuses.filter((status) => status === 429).length, 7);
});

test("les robots ne consomment pas le quota global", async () => {
  const { server, post } = await startApp({ env: fullEnv, fetchImpl: fakeSend });
  for (let i = 0; i < 60; i++) await post({ reference_interne: "robot" }, { "cf-connecting-ip": `10.0.0.${i}` });
  assert.equal(await post(validBody, { "cf-connecting-ip": "10.1.0.1" }), 200);
  server.close();
});

test("un corps de 1 Mo reçoit 413", async () => {
  const { server, post } = await startApp({ env: fullEnv });
  assert.equal(await post("x".repeat(1_000_000)), 413);
  server.close();
});

test("la fenêtre d'une heure expire", async () => {
  let time = 0;
  const { server, post } = await startApp({ env: {}, getNow: () => time });
  for (let i = 0; i < 5; i++) await post({ reference_interne: "robot" });
  assert.equal(await post({ reference_interne: "robot" }), 429);
  time = 3_600_001;
  assert.equal(await post({ reference_interne: "robot" }), 200);
  server.close();
});

test("les adresses IPv6 d'un même /64 partagent la limite", async () => {
  const { server, post } = await startApp({ env: {} });
  for (let i = 1; i <= 5; i++) await post({ reference_interne: "robot" }, { "cf-connecting-ip": `2001:db8:1:2::${i}` });
  assert.equal(await post({ reference_interne: "robot" }, { "cf-connecting-ip": "2001:db8:1:2:ff::9" }), 429);
  server.close();
});

test("le quota global expire après 24 heures", async () => {
  let time = 0;
  const { server, post } = await startApp({ env: fullEnv, fetchImpl: fakeSend, getNow: () => time });
  for (let i = 0; i < 50; i++) await post(validBody, { "cf-connecting-ip": `10.0.0.${i}` });
  assert.equal(await post(validBody, { "cf-connecting-ip": "10.1.0.1" }), 429);
  time = 86_400_000;
  assert.equal(await post(validBody, { "cf-connecting-ip": "10.1.0.2" }), 200);
  server.close();
});

test("X-Forwarded-For ne permet pas de contourner la limite", async () => {
  const { server, post } = await startApp({ env: {} });
  for (let i = 0; i < 5; i++) await post({ reference_interne: "robot" }, { "x-forwarded-for": `10.0.0.${i}` });
  assert.equal(await post({ reference_interne: "robot" }, { "x-forwarded-for": "10.9.9.9" }), 429);
  server.close();
});

test("5 000 caractères multioctets passent", async () => {
  const { server, post } = await startApp({ env: fullEnv, fetchImpl: fakeSend });
  assert.equal(await post({ ...validBody, message: "中".repeat(5000) }), 200);
  server.close();
});
