export async function sendMessage(champs: FormData, fetchImpl: typeof fetch = fetch): Promise<number> {
  const reponse = await fetchImpl("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(champs)),
    signal: AbortSignal.timeout(15_000),
  });
  return reponse.status;
}

// 0 : aucune réponse (réseau coupé ou délai dépassé).
export function chooseStateKey(statut: number) {
  if (statut === 200) return "formulaire.envoye";
  if (statut === 400 || statut === 413) return "formulaire.invalide";
  if (statut === 429) return "formulaire.limite";
  return "formulaire.echec";
}
