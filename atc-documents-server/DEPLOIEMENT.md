# ATC-Documents — préparation du déploiement de laboratoire

## État
Code isolé, non déployé. Tests unitaires GitHub Actions 49386082297 réussis ; pas de validation Firebase–Drive réelle. Ne pas importer de fichiers réels et ne pas modifier la PWA actuelle.

## Étape 1 — vérification avant toute dépense
Ouvrir https://console.cloud.google.com/ avec le compte Atelier des Curiosités. Identifier les projets disponibles et l'état de facturation, sans l'activer. Examiner le projet Firebase ispagnac-famille et ses administrateurs. Cloud Run nécessite une configuration de facturation ; ne pas supposer que la franchise gratuite garantit zéro euro. Vérifier également Cloud Build, Artifact Registry, Secret Manager, réseau et Firestore. Choisir région européenne compatible et vérifier les limites, budgets et éventuels plafonds disponibles. Aucun engagement sans accord de Sylvain.

## Étape 2 — identités et permissions
Identité d'exécution dédiée, droits minimaux sur Firebase (lecture membres, vérification révocation) et Firestore (index de laboratoire) ; vérifier les règles effectivement déployées, ne pas publier le fichier firestore.rules historique incomplet. Les droits IAM Firestore sont souvent au niveau de la base : évaluer la séparation du projet ou de la base avant exploitation. Le Drive personnel nécessite OAuth du propriétaire ; pas de compte de service Drive autonome sans capacité appropriée. Activer l'API Google Drive dans le projet choisi après accord. OAuth scope drive.file, accès hors ligne, consentement du propriétaire uniquement. Un dossier créé manuellement peut ne pas être accessible avec drive.file : choisir explicitement le dossier via Picker ou créer un dossier via cette application OAuth et le déplacer manuellement sous le laboratoire, puis vérifier l'accès. Ne pas élargir automatiquement au Drive entier. Les jetons OAuth externes en mode Testing expirent normalement après sept jours pour les scopes Drive. Résoudre le statut de publication et les exigences Google avant usage durable.

## Étape 3 — préparation serveur
Dockerfile fourni, construction non exécutée. Créer et valider un package-lock.json (npm install), puis préférer npm ci et version verrouillée avant déploiement. Configurer ATC_ORIGIN, FIREBASE_PROJECT_ID, ATC_TEST_FOLDER_ID, DRIVE_CLIENT_ID, DRIVE_CLIENT_SECRET, DRIVE_REFRESH_TOKEN et éventuellement ATC_ADMIN_UIDS par configuration serveur et Secret Manager ; aucune valeur sensible dans le dépôt ou le chat. Identifiants de dossier uniquement côté serveur. Le service doit vérifier chaque jeton Firebase indépendamment des contrôles CORS ; l'accès réseau nécessaire à la PWA n'autorise pas les données anonymes. Avant exposition : limites globales et par membre, quotas, gestion des orphelins et pannes, validation fichiers robuste. Configuration proposée : min 0, max 1, concurrence limitée, délai borné. Ne pas déployer tant que ces points et la facturation ne sont pas validés.

## Étape 4 — essais
Fichier fictif uniquement : import, lecture, téléchargement et suppression ; membre actif A, membre actif B, non-membre, désactivation et révocation, refus suppression par B, dépassement taille, MIME incohérent, panne Drive/Firestore, absence de liens publics et contrôle facturation. Vérifier le comportement du scope et la durée du jeton. Confirmer l'absence de régression de la PWA. Puis seulement intégrer le module.

Documentation : https://cloud.google.com/run/pricing ; https://developers.google.com/workspace/drive/api/guides/api-specific-auth ; https://developers.google.com/identity/protocols/oauth2 .
