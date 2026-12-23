export const ui = {
  fr: {
    "site.nom": "Anthony Pereira",
    "nav.evitement": "Aller au contenu",
    "pied.linkedin": "LinkedIn",
    "pied.github": "GitHub",
    "accueil.titre": "Anthony Pereira",
    "accueil.accroche": "Ingénieur logiciel à\u00a0Lille. Développement et IA agentique.",
    "accueil.bientot": "Nouveau portfolio en construction.",
    "erreur.onglet": "Page introuvable · Anthony Pereira",
    "erreur.code": "404",
    "erreur.message": "Page introuvable.",
    "erreur.retour": "Retour à l’accueil"
  }
} as const;

export function translate(cle: keyof typeof ui.fr): string {
  return ui.fr[cle];
}
