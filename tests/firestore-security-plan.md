# COLLAB-002 — recette sécurité Firestore
Statut : tests à exécuter sur émulateur, jamais sur données familiales réelles.
| Cas | Attendu |
|---|---|
| Anonyme lit stays | Refus |
| Authentifié non vérifié lit stays | Refus |
| Vérifié sans document members | Refus |
| Membre active=false | Refus |
| Membre actif lit stays | Autorisé |
| Membre actif crée séjour avec UID tiers | Refus |
| Membre actif crée séjour avec champ supplémentaire | Refus |
| Membre actif crée séjour valide propre | Autorisé |
| Dates inversées ou égales | Refus |
| Date civile impossible | Refus requis avant activation |
| Arrivée passée | Refus requis avant activation |
| Modification de members par client | Refus |
| Lecture fiche membre tiers | Refus |
| Modification/suppression séjour | Refus dans version candidate actuelle |
| Deux créations concurrentes chevauchantes | Parcours de partage requis avant activation |
## Exécution
Utiliser Firebase Emulator Suite et comptes fictifs, charger firestore.calendar-proposed.rules, vérifier les résultats avec assertions. Ne pas publier les règles candidates avant recette. Vérifier également la convention [arrivée, départ).
