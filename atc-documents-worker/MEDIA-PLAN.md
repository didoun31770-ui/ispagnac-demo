# ATC Documents — stockage familial transversal
16 décembre 2026 — DOC-007-B.30 / B.28.02-F — spécification et socle, pas encore activé

## Arborescence vérifiée
Lecture seule du Drive ATC : deux racines privées distinctes. `02 - Ispagnac` contient les sept dossiers ci-dessous. `ATC Documents – Ispagnac` est la racine effectivement autorisée au Worker (scope drive.file), avec Photographies familiales, Photographies et artefacts pilotes. Ne pas déplacer ni renommer les fichiers en service, ne pas élargir le scope, ne pas rendre les dossiers publics. Vérifier l'accès via le Worker avant de réutiliser un dossier précréé ; sinon créer à la demande les destinations correspondantes dans sa racine autorisée. Réconcilier les racines ultérieurement, sans migration automatique.

| Destination logique existante dans 02 - Ispagnac | Écrans | Classement cible | État |
|---|---|---|---|
| 01 - Photos des séjours | Souvenirs/Albums | année (ou Sans date), album, photo et miniature | Service réel via Photographies familiales, conserver |
| 02 - Notices et équipements | Gestion/notices/équipements | nature, équipement, année si pertinente | À raccorder |
| 03 - Factures et justificatifs | Gestion/comptes | année, nature, pièce liée à la dépense | À raccorder ; droits financiers à vérifier |
| 04 - Alertes et entretien | Anomalies/signalements/entretien | année, identifiant du signalement ou intervention | Photo locale actuellement |
| 05 - Recettes familiales | Recettes/annotations | identifiant de recette, pièces jointes | À raccorder |
| 06 - Documents généraux | Gestion et pièces diverses | année, nature, pièce | À raccorder |
| 99 - Sauvegardes | Exploitation technique seulement | date et version | Pas d'import familial |

Vérifier également les photos des lieux familiaux, coups de cœur et autres cartes réellement capables d'acquérir un fichier : ne pas confondre images du catalogue, assets applicatifs et contributions. Faire l'inventaire exhaustif avant raccordement des autres cartes. Ne pas migrer les anciennes données locales sans décision.

## Contrat commun
- UI : bouton explicite, dialogue sélection, optimisation automatique expliquée, progression, résultat par fichier (succès/doublon/rejet), possibilité de reprendre uniquement les échecs. PDF conservé intact ; photos de justificatifs lisibles, ne pas compresser au détriment des informations.
- Pour chaque photo : haute qualité déjà optimisée le cas échéant + miniature JPEG autonome <=360 px et <=50 000 octets, dérivée du fichier stocké. Les originaux sur appareil sont préservés. Code de génération partagé js/atc-media-photo.mjs, actuellement non raccordé.
- Worker : destination logique allowlist, identifiant métier stable, vérifier identité, adhésion active, droits spécifiques sur l'objet parent, dérivés et métadonnées ; aucune acceptation d'un identifiant de dossier arbitraire envoyé par le client. Vérifier MIME/signature/dimensions/taille côté serveur. Associer hash et identifiants opaques, journaliser états, vérifier reprise idempotente et prévenir doublons, quotas et orphelins. Stocker binaire dans Drive, uniquement métadonnées chez Firebase/Worker. Création des dossiers contrôlée, pas de permissions publiques.
- Route de lecture des miniatures privée, cache mémoire par identité, purge à déconnexion/changement de compte, couverture réutilisée, chargement progressif et concurrence bornée ; haute qualité au diaporama ou téléchargement uniquement. Pas de cache public. Rattraper progressivement les miniatures anciennes sans modifier ni supprimer originaux, contrôler la suppression conjointe des dérivés.
- Conservation de la politique des demandes de retrait entre membres ; aucun élargissement de la lecture des documents financiers sans définition et validation des habilitations. Ne pas invoquer l'accès Drive directement depuis le navigateur.
- Contrôles : non-membre, accès direct, accès croisé entre modules, identifiant forgé, révocation, contenu non image, quotas, répétition, interruption, suppression, isolation, cache privé, Android et iOS, réseau lent (octets, temps, nombre de requêtes), ancien client/Worker.
- Déploiement progressif : 1) Worker + véritables miniatures et backfill album ; 2) anomalies partagées (avec règles Firebase adaptées) ; 3) recettes et lieux ; 4) pièces documentaires/factures par nature et année selon habilitations ; 5) autres cartes recensées. Pilote propriétaire/Test conservé tant que contrôles différés non validés. Pas de nouvel OAuth. Version de restauration : 9a2e98831fb7f0bf1120fc3c928dade24385dafb (portail V1.10.209, Worker V0.6.11).
