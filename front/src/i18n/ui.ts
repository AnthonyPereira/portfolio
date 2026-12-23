export const ui = {
  fr: {
    "accueil.titre": "Anthony Pereira",
    "accueil.accroche": "Ingénieur logiciel à Lille. Développement et IA agentique.",
    "accueil.bientot": "Nouveau portfolio en construction."
  }
} as const;

export function t(cle: keyof typeof ui.fr): string {
  return ui.fr[cle];
}
