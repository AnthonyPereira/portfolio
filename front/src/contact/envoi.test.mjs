import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseStateKey, sendMessage } from "./envoi.ts";

test("chaque statut a son libellé", () => {
  const attendus = { 200: "envoye", 400: "invalide", 413: "invalide", 429: "limite", 502: "echec", 0: "echec" };
  for (const [statut, cle] of Object.entries(attendus)) {
    assert.equal(chooseStateKey(Number(statut)), `formulaire.${cle}`);
  }
});

test("les champs partent en JSON et le statut est renvoyé", async () => {
  const champs = new FormData();
  champs.set("nom", "Ada");
  let appel;
  const statut = await sendMessage(champs, async (url, options) => {
    appel = { url, options };
    return new Response(null, { status: 429 });
  });
  assert.equal(statut, 429);
  assert.equal(appel.url, "/api/contact");
  assert.deepEqual(JSON.parse(appel.options.body), { nom: "Ada" });
});

test("une panne réseau remonte à l'appelant", async () => {
  await assert.rejects(sendMessage(new FormData(), async () => { throw new TypeError("réseau"); }));
});
