// Textes de l'accueil. À valider par Anthony avant publication.
export const presentation = {
  titre: "Comprendre le métier, puis construire",
  paragraphes: [
    "Ce que j'aime dans ce travail : comprendre le problème métier, travailler en équipe et discuter avec les différents intervenants.",
    "Depuis que je développe avec des agents, une part nouvelle s'y ajoute : les encadrer.",
  ],
};

export const ia = {
  titre: "Je code avec des agents",
  chapeau: "Je leur confie une grande partie du travail. Les décisions restent les miennes.",
  axes: [
    { titre: "Coder avec des agents", texte: "Brainstorming, idées, analyse de faisabilité et développement leur sont confiés. Je tranche." },
    { titre: "Concevoir des skills", texte: "J'écris des skills qui fixent mes règles, pour obtenir un code plus lisible." },
    { titre: "Intégrer un LLM", texte: "Dans Analyse Parts, un modèle de langage lit les rapports annuels. Il n'entre jamais dans le calcul des notes." },
    { titre: "M'héberger moi-même", texte: "Mes applications tournent sur un serveur chez moi, déployées depuis GitHub." },
  ],
};

export const experiences = [
  { periode: "Depuis oct. 2026", role: "Ingénieur logiciel", lieu: "Néosoft, Villeneuve-d'Ascq", texte: "" },
  { periode: "2022 – 2026", role: "Développeur logiciel", lieu: "Sogeti, Lille", texte: "De 2023 à 2026, développeur intégrateur chez IN Groupe : réception des demandes de cartes et écriture des données sur les puces." },
  { periode: "2022", role: "Stage, développement Unity", lieu: "Audace Digital Learning, Douvrin", texte: "" },
  { periode: "2021", role: "Stage, IA et capteurs Arduino", lieu: "Laboratoire de Mathématiques de Lens", texte: "" },
  { periode: "2019", role: "Stage, IA", lieu: "Faculté des Sciences, Université d'Artois", texte: "" },
];

export const formations = [
  { periode: "2020 – 2022", titre: "Master informatique", lieu: "Université d'Artois" },
  { periode: "2019 – 2020", titre: "Licence informatique", lieu: "Université d'Artois" },
  { periode: "2017 – 2019", titre: "DUT informatique", lieu: "IUT de Lens" },
  { periode: "2015 – 2017", titre: "Baccalauréat STI2D, mention Bien", lieu: "Lycée Albert Châtelet" },
];

export const competences = [
  { groupe: "Back-end", liste: ["Java", "Spring Boot", "Hibernate", "PostgreSQL", "Kafka", "Microservices"] },
  { groupe: "Front-end", liste: ["Angular", "React", "TypeScript"] },
  { groupe: "IA", liste: ["Développement avec agents", "Claude Code", "Skills", "Intégration de LLM"] },
  { groupe: "Autres", liste: ["Python", "C/C++", "Docker", "GitHub Actions", "Architecture applicative"] },
];
