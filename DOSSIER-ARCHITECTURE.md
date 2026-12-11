# Architecture Ispagnac — dossier évolutif
## État au 11/12/2026
GitHub Pages sur main ; portail V1.10.36 conservé. DATAtourisme mutualisé indépendant, copie locale de secours. Firebase Spark, projet ispagnac-famille, Firestore Standard, Paris choisi, règles production fermées. Auth Google et email/mot de passe activées ; domaine didoun31770-ui.github.io autorisé.
## Socle
js/firebase-config.js initialise SDK Web 13.5.0 ; js/firebase-auth.js encapsule Auth ; connexion.html, css/connexion.css et js/connexion.js constituent un écran de test isolé. Aucun accès Firestore ni migration locale. Authentification ne vaut pas habilitation.
## À réaliser
Habilitations UID administrées, règles refus par défaut, tests multi-utilisateurs, calendrier dates civiles et demandes de partage, export/restauration JSON privés, maintenance et migration. Pas de données familiales ou secrets administratifs dans GitHub. Pas de sauvegarde native Blaze.
## Liens
- https://console.firebase.google.com/project/ispagnac-famille/overview
- https://github.com/didoun31770-ui/ispagnac-demo
- https://didoun31770-ui.github.io/ispagnac-demo/

### Habilitations — étape préparatoire
firestore.rules : lecture individuelle de members/{uid} par identité vérifiée uniquement ; toutes écritures clientes et autres accès interdits. Administration via console Firebase. js/firebase-members.js vérifie active===true directement sur serveur, sans cache. Écran de test affiche le résultat. Règles à publier manuellement, document membre à créer après identification UID, tests réels en attente. Aucun calendrier distant activé.

### 11/12/2026 — validation réelle Auth Google Android
Captures utilisateur à 13:21–13:22 : sélection compte Google puis retour à connexion.html, identité authentifiée et vérification familiale indisponible. Auth Google validée sur smartphone ; habilitations et règles Firestore non encore publiées/testées. Prochaine étape : publier règles restrictives, créer premier membre par UID dans console et vérifier accès. Ne pas enregistrer d'identité personnelle dans le dépôt.

### 11/12/2026 — validation Firestore et première habilitation
Captures utilisateur : règles restrictives publiées, résultat sans habilitation à 13:33, création manuelle members/{uid} avec active boolean true, puis écran « Membre familial habilité » à 17:54. Lecture serveur Firestore et habilitation du premier compte validées. Région europe-west9 confirmée par console. Aucun UID ni e-mail enregistré dans GitHub. Tests négatifs multi-comptes, écritures interdites, calendrier partagé et sauvegarde restent à réaliser. Prochaine étape : modèle séjours, règles et tests avant activation, conserver V1.10.36 et données locales.

### Calendrier — socle de lecture isolé
js/firebase-calendar.js : lecture serveur des séjours après contrôle d'habilitation ; js/calendar-dates.js : dates civiles ISO, départ strictement après arrivée, intervalles semi-ouverts (départ et arrivée le même jour ne se chevauchent pas, convention technique à confirmer pour l'affichage familial). Collections stays et sharingRequests prévues. Aucun accès distant activé, règles actuellement fermées, aucune écriture ni modification du calendrier local. Tests unitaires et intégration à réaliser.

### Convention calendrier — validation utilisateur 11/12/2026
Intervalles semi-ouverts [arrivée, départ) validés explicitement : départ et arrivée le même jour ne constituent pas un chevauchement. Appliquer à l'affichage des occupations, aux demandes de partage et à la détection des séjours simultanés. Tests fonctionnels encore à réaliser.

### Tests calendrier
12 cas de dates et chevauchements ajoutés dans tests/calendar-dates.test.mjs (node tests/calendar-dates.test.mjs). Vérification logique équivalente 12/12 réussie ; exécution du fichier réel dans CI encore à confirmer. Aucun changement du portail ni des règles Firestore.

### Séjours — préparation écriture
createFamilyStay relit le serveur, refuse dates passées côté client et renvoie les chevauchements au futur parcours de partage sans écrire. Règles candidates séparées firestore.calendar-proposed.rules : membres actifs vérifiés, création propriétaire UID, champs limités, horodatage serveur, aucune modification/suppression à ce stade. Règles actives inchangées. Limites à traiter avant activation : validation civile et dates passées côté serveur, concurrence entre lectures/écritures, identité affichable des membres, demandes de partage et tests émulateur. Ne pas publier les règles candidates avant validation.

### Recette sécurité calendrier
Plan de 15 cas ajouté dans tests/firestore-security-plan.md. Aucun test émulateur exécuté à ce stade. Validation civile serveur et concurrence restent bloquantes avant activation. Règles production inchangées.

### Automatisation recette Firebase
Workflow firebase-security.yml et suite émulateur isolée demo-ispagnac ajoutés : 12 assertions initiales et tests dates réels. Dépendances npm à installer en CI ; résultats non confirmés. Dates civiles impossibles/passées et concurrence restent à traiter. Aucun déploiement Firebase.

### Validation CI — 11/12/2026
Capture utilisateur : Firebase security candidate #1, main, succès en 43 secondes, commit 7ba2eb27c3170047f8f28d17a994245aca103f5c. Workflow initial dates et sécurité émulateur réussi selon statut GitHub affiché ; logs détaillés non consultés. Dates civiles serveur, concurrence et partage restent à traiter. Production inchangée.

### Demandes de partage — moteur candidat
Module firebase-sharing.js et règles candidates : demande liée à un séjour existant chevauchant, identité demandeur imposée, destinataire propriétaire du séjour, lecture limitée aux deux parties, réponse uniquement du destinataire, statut initial pending puis accepted/declined. Acceptation ne crée pas encore de séjour. Tests spécifiques, liste des demandes, agrégation multi-membres, dates civiles serveur et concurrence à traiter avant activation. Production inchangée.

### Recette demandes de partage
15 assertions supplémentaires ajoutées à la suite émulateur (27 au total) : confidentialité, usurpation, destinataire, chevauchement, réponse autorisée, immutabilité après réponse. Exécution CI à confirmer. Production inchangée. Dates civiles serveur et concurrence restent à traiter.

### Validation CI et consultation des demandes
CI push du commit ea51580ea10d931394de432b4742bbe03eefb93a : completed/success confirmé par API, 39 contrôles programmés. Ajout readMySharingRequests : deux requêtes serveur filtrées par UID (émises/reçues), compatibles avec confidentialité des règles. Tests de requêtes à ajouter. Confirmation multi-membres, concurrence et validation civile serveur restent ouvertes. Production inchangée.

### Recette consultation privée
6 assertions supplémentaires sur les requêtes filtrées et le refus de lecture globale. Total prévu 33 assertions sécurité + 12 dates. CI à confirmer. Production inchangée.

### Validation CI confidentialité — 11/12/2026
Capture utilisateur : Firebase security candidate #4, commit 4b8100e6eb6a46a0fbc39a77f9c0ee71303d3d4d, main, succès 53 s, job emulator réussi 50 s. 45 contrôles validés selon statut global, logs détaillés non consultés. Confirmation des séjours partagés, concurrence et dates civiles serveur restent à traiter. Production inchangée.

### Confirmation multi-membres — préparation
Moteur pur sharingDecision : accord explicite pour chaque séjour tiers chevauchant, mêmes dates et identités, refus prioritaire en cas de réponses contradictoires (choix conservateur provisoire). 9 tests ajoutés au workflow. Aucun enregistrement définitif autorisé par ce module seul : transaction et règles serveur restent à développer. CI à confirmer. Production inchangée.

### COLLAB-001 — règle de partage validée utilisateur 11/12/2026
Remplace la proposition d'accord individuel unanime : un seul accord favorable d'un participant à un séjour familial commun suffit pour ce séjour. Ne pas attendre tous les participants. Pour plusieurs séjours distincts concernés, accord par séjour (interprétation à confirmer si nécessaire). Afficher la période effectivement partagée. Adapter modèle participants, habilitation de réponse, moteur sharingDecision et tests avant activation. Gestion des refus contradictoires à préciser ; ne pas assimiler silence à accord. Moteur candidat précédent non activé, production inchangée.

### Adaptation moteur accord par séjour
sharingDecision accepte un accord d'un participant du séjour commun (participantUids), calcule l'intersection exacte des dates, conserve compatibilité propriétaire seul. Accord favorable prioritaire sur refus contradictoire à titre provisoire, à confirmer. 15 tests confirmation dont 6 nouveaux. Modèle participantUids non encore autorisé par règles Firestore : moteur pur uniquement, ne pas activer. Adapter création, demandes, sécurité et concurrence. CI à confirmer.

### Sécurité participants — étape candidate
Règles autorisent demande ciblée vers participant enregistré d'un séjour commun et bornent dates à ce séjour. ParticipantUids uniquement provisionné par administrateur dans cette étape de test, création client interdite pour éviter usurpation ; mécanisme familial de constitution des groupes et adaptation client restent à développer. 4 assertions supplémentaires (37 sécurité + 12 dates + 15 confirmation = 64). Déclencheurs CI corrigés pour modifications des moteurs/tests unitaires ; précédent commit sans run push. CI à confirmer. Production inchangée.


### Confirmation collaborative : arbitrage de sécurité (candidat)
Les règles Firestore Spark ne peuvent pas interroger une collection pour prouver l'absence exhaustive de chevauchements. Un index client non vérifié ne résout pas ce problème. Un index journalier atomique impose des limites de durée et de lectures de règles (10 par opération, 20 par transaction), incompatibles avec une durée familiale libre sans conception supplémentaire. Ne pas déployer cette architecture en l'état.
Deux niveaux à distinguer : habilitation familiale et intégrité des documents (règles serveur), convention de partage (contrôle applicatif avec preuves et relecture avant confirmation). Le second ne protège pas contre un membre habilité qui contourne volontairement le client. Une garantie serveur exhaustive nécessiterait une architecture bornée vérifiable ou un service de confiance. Arbitrage utilisateur requis avant de réduire cette garantie. Aucun changement de production.


### 11/12/2026 — arbitrage familial validé par Sylvain
Solution familiale simple voire très simple explicitement validée. Abandon index occupation et verrouillage hôtelier. Convention de partage contrôlée côté application, habilitations et intégrité côté serveur ; contournement volontaire par membre habilité accepté comme limite. Commit 6927082 raccorde createFamilyStay aux accords exacts relus depuis Firestore ; sans accord requis, pas de création. CI et tests spécifiques adaptateur à vérifier ; intégration UI, identité participants et essais multiutilisateurs restent ouverts. Production inchangée.
