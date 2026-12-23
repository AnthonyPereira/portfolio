---
lang: fr
titre: Analyse Parts
resume: Une note de 0 à 100 pour les sociétés cotées en Europe, expliquée ratio par ratio.
apercu: En tant qu'investisseur, il m'était naturel de construire une application qui explique les termes et aide à comprendre l'analyse d'une société.
ordre: 1
page: true
github: https://github.com/AnthonyPereira/analyse-parts
demo: https://analyse-parts.anthonypereira.dpdns.org/
---

## Le problème

J'aime parler de bourse. En tant qu'investisseur, il m'était naturel de construire une application qui explique les termes et aide à comprendre l'analyse d'une société.

## Ce qu'elle fait

Analyse Parts note les sociétés selon quatre profils d'investisseur (Qualité, Croissance, Dividende, Value) et explique chaque note ratio par ratio. Les chiffres viennent des rapports annuels officiels au format ESEF. Un modèle de langage lit aussi ces rapports pour résumer l'activité, les avantages et les risques. Cette lecture s'affiche à côté de la note et n'entre jamais dans son calcul.

## Mes choix

- **Java et Spring** : ma stack de prédilection, et l'une des plus répandues dans la banque.
- **React** : l'occasion de découvrir ce framework.
- **Un monolithe modulaire** : un seul back-end découpé en modules, dont les frontières sont vérifiées à chaque build.
- **Kafka, ajouté puis retiré** : pour une seule instance et un seul utilisateur, il n'apportait rien que les événements internes ne faisaient déjà, et ajoutait une panne possible.

## La part des agents

Je leur ai confié le développement, le brainstorming, les propositions d'idées et les analyses de faisabilité. J'ai gardé les décisions finales, et j'ai écrit des skills pour obtenir un code plus lisible.

## Le résultat

L'application est en ligne sur mon serveur, et chaque mise à jour de la branche principale y est déployée automatiquement.
