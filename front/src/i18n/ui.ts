export const ui = {
  fr: {
    "site.nom": "Anthony Pereira",
    "nav.evitement": "Aller au contenu",
    "pied.linkedin": "LinkedIn",
    "pied.github": "GitHub",
    "accueil.portrait": "Portrait d'Anthony Pereira",
    "accueil.titre": "Anthony Pereira",
    "accueil.accroche": "Ingénieur logiciel à\u00a0Lille. Développement et IA agentique.",
    "nav.sections": "Sections de l’accueil",
    "section.presentation": "Présentation",
    "section.ia": "IA",
    "section.projets": "Projets",
    "section.experiences": "Expériences",
    "section.formation": "Formation",
    "section.competences": "Compétences",
    "section.contact": "Contact",
    "projet.lire": "Lire le projet",
    "projet.application": "Voir l’application",
    "projet.github": "Code sur GitHub",
    "projet.retour": "Retour à l’accueil",
    "formulaire.nom": "Nom",
    "formulaire.email": "Adresse e-mail",
    "formulaire.message": "Message",
    "formulaire.usage": "Vos coordonnées servent uniquement à vous répondre.",
    "formulaire.envoyer": "Envoyer",
    "formulaire.envoi": "Envoi en cours…",
    "formulaire.envoye": "Message envoyé. Merci.",
    "formulaire.invalide": "Vérifiez les champs\u00a0: nom, adresse e-mail complète et message d’au moins 10 caractères.",
    "formulaire.limite": "Trop de messages envoyés. Réessayez plus tard ou écrivez-moi sur LinkedIn.",
    "formulaire.echec": "L’envoi a échoué. Écrivez-moi sur LinkedIn.",
    "erreur.onglet": "Page introuvable · Anthony Pereira",
    "erreur.code": "404",
    "erreur.message": "Page introuvable.",
    "erreur.retour": "Retour à l’accueil"
  }
} as const;

export function translate(cle: keyof typeof ui.fr): string {
  return ui.fr[cle];
}
