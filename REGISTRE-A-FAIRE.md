# Registre des choses à faire — moteur touristique générique

Créé le 10 décembre 2026. Commun aux projets Ispagnac, Savignac-Mona et Jalberterie.

## DT-001 — Vérifier le référencement DATAtourisme de la Jalberterie
- Statut : à faire
- Priorité : haute
- Constat : diagnostic réussi (run 48488924038), 1 805 fiches examinées dans la zone de 30 km, aucune occurrence de Jalberterie ou lajalberterie.fr ; 11 noms contenant Pigeonnier, aucun correspondant identifié.
- Vérifier les références institutionnelles évoquées dans la conversation (non confirmées indépendamment) : SITRA2_HLO_7798787 et H82G032401.
- Rechercher dans l’API nationale sans restriction géographique si les paramètres le permettent : Jalberterie, Jalbertérie, Jalbarterie, Varen 82330, références et domaine web.
- Vérifier les coordonnées du domaine, la couverture de collecte, les filtres et la diffusion du SIT départemental/régional.
- Si absence confirmée, contacter le producteur de données ou l’office de tourisme pour régulariser la diffusion.
- Critère de clôture : cause documentée et référencement confirmé ou démarche de correction engagée. Ne pas ajouter de fausse fiche DATAtourisme.

## DT-002 — Valider V9.1
- Priorité : haute
- Statut : développé, tests en attente
- Vérifier workflow Chromium mobile, publication Pages et validation utilisateur des paramètres indépendants.

## DT-003 — Enrichir les critères et fiches
- Priorité : normale
- Statut : à faire
- Normaliser équipements, labels, conditions de pratique, contacts, GPX et afficher les critères dans les fiches.

## DT-004 — Actualisation et intégration
- Priorité : haute
- Statut : à faire
- Vérifier coordonnées exactes, automatiser V9 après validation, intégrer aux trois applications, prévoir traductions.

## DT-005 — Étendre la couverture à 60 km
- Priorité : haute
- Statut : demandé, à développer et tester
- Collecte 60 km pour les trois territoires, conserver les données 30 km de secours. Vérifier pagination et limites API, tester un territoire puis généraliser. Rapports agrégés uniquement dans ChatGPT. Index légers segmentés par rayon/catégorie si nécessaire, détails à la demande, carte limitée à la zone visible ou regroupée. Sélecteur 5/10/20/30/40/50/60 km, défaut 30 km proposé. Mesurer volumes et performances avant publication, contrôler intégrité et anti-Base64.

### DT-005 — Jalon pilote 60 km
Collecteur isolé tools/datatourisme_collect_radius.py et workflow .github/workflows/datatourisme-radius-pilot.yml créés. Pilote Ispagnac en stockage temporaire, lecture seule, limite 500 pages, rapport agrégé et comparaison UUID 30 km. Résultat à vérifier avant généralisation. Les données temporaires ne sont pas conservées après le job ; prévoir publication séparée après validation. Versions 30 km intactes.

### DT-005 — Pilote Ispagnac réussi
Run 48490408522 : 6781 fiches, 39398021 octets, 1473/1473 anciennes conservées, 5308 nouvelles. Workflow datatourisme-radius-all.yml créé pour Jalberterie et Savignac séquentiellement, résultats en attente. Aucun changement de données publiées. Prochaine étape : contrôler les deux résultats, préparer index segmentés et publication 60 km distincte.

### DT-005 — Segmentation V9.2
Composant tools/datatourisme_segment.py créé (7 bandes disjointes). Tests tools/test_datatourisme_segment.py et workflow datatourisme-segment-test.yml créés : données 30 km existantes, limites synthétiques jusqu’à 60 km, doublons et intégrité. Résultats en attente. Le chargement progressif navigateur et la publication distincte restent à développer. Run 48491312480 : Jalberterie en cours, Savignac en attente au dernier contrôle. Prochaine action : vérifier les deux workflows, traiter les éventuelles distances hors couverture sans perte silencieuse, puis intégrer le chargeur V9.2.

### DT-005 — Décision utilisateur : couverture souple
Conserver toutes les fiches retournées par DATAtourisme, sans exclusion pour dépassement du rayon calculé. Dernier segment 60 km inclusif des dépassements ; le filtre maximal devra afficher toutes les fiches collectées. Conserver les contrôles d’intégrité et UUID. Segmentation et tests adaptés ; validation en attente.

### DT-005 — Interface V9.2
Prototype indépendant prototype-tourisme-v92/ créé, chargeur manifest/bandes, cache par session et territoire, rayon maximal inclusif, préservation des filtres disponibles. Workflow datatourisme-v92-test.yml créé : tests navigateur avec données 30 km segmentées temporairement, vérification des requêtes et cache. Tests en attente. Base data/tourisme-index-60 non publiée ; ne pas présenter V9.2 comme utilisable avant publication. Collectes restantes à vérifier, puis génération et publication distincte et tests sur données réelles 60 km.

### DT-005 — Tests V9.2 réussis
Segmentation run 48491932309 et navigateur run 48492116283 : succès sur données existantes 30 km, cache et changement de territoire. Collecte Jalberterie toujours en cours, Savignac en attente (48491312480). Ne pas publier avant résultats. Prochaine action : préparer génération distincte et vérifier volume GitHub Pages, puis tests sur données 60 km. Validation utilisateur en attente.

## UI-001 — Ergonomie portail Ispagnac
Priorité haute. Essai isolé accueil-essai.html et css/accueil-essai.css, basé sur V1.10.22, mêmes scripts et ressources, données locales partagées avec la démo. Accès principaux renforcés, raccourcis plus lisibles, cible tactile et adaptation petits écrans. Aucun changement de l’index principal. Tests navigateur, publication Pages et validation utilisateur à vérifier avant promotion. Reprendre en parallèle de DT-005.

### UI-001 — Libellés validés
Séjours et Alertes approuvés par Sylvain ; titre Signalements et suivi. Essai isolé js/app-accueil-essai.js et accueil-essai.html, balises anti-traduction automatique (cause probable des libellés Profession/Échangeur). Index principal inchangé. Tests navigateur et confirmation utilisateur après déploiement en attente.

## UI-002 — Alertes familiales Ispagnac uniquement
Badge nombre d’alertes ouvertes sur raccourcis et navigation, onglets en cours/historique, résolution confirmée avec auteur/date, réouverture conservant ancienne résolution. Développé dans essai v3. Stockage local uniquement. À tester : syntaxe, création/résolution/réouverture, persistance, affichage mobile, photos. À faire : priorité, prise en charge, notifications WhatsApp facultatives, contributions, synchronisation familiale sécurisée. Vérifier maintien de la suppression photo (retirée du nouveau rendu, à réintégrer). Ne pas transposer à Savignac-Mona ou Jalberterie. Index principal inchangé.

## UI-003 — Unification décidée par Sylvain
Une seule URL principale et une seule version utilisateur. Branche reference-v1.10.22 créée pour retour arrière. Intégration V1.10.23 préparée sur branche integration-accueil, PR #1, cache PWA actualisé, suppression photo réintégrée. Workflow ispagnac-ui-validation.yml : syntaxe, ressources, anti-Base64, cycle alerte et persistance. Attendre succès avant fusion et vérifier Pages. Après fusion rediriger accueil-essai.html vers index, supprimer script d’essai devenu inutile. Les branches techniques ne sont pas des versions utilisateur. Ne pas oublier UI-002 et DT-005.

UI-003 : run 48495082565 échec navigateur : locator.check attend une case cochée persistante alors que résolution retire la fiche. Syntaxe, anti-Base64 et liens HTML réussis. Test corrigé en clic puis assertion compteur zéro et disparition de la case ; relance automatique. Fusion toujours bloquée jusqu’au succès.

UI-003 : run 48495420483 réussi. PR #1 fusionnée, V1.10.23 sur main, ancienne page d’essai redirigée. Pages et validation utilisateur à confirmer. Stockage local uniquement ; synchronisation, priorités et notifications restent à faire. Script essai inutilisé à nettoyer après contrôle des références.

## UI-004 — Feuille de route ergonomique (décision Sylvain)
Priorité haute, en cours : revue page par page sur application principale V1.10.23 ; homogénéiser bandeaux, titres, cartes, pictogrammes, formulaires, boutons, navigation, états vides et cas d’usage mobile. Stabiliser présentation avant approfondissement fonctionnel. UI-002-COLLAB — priorité haute, reporté après revue : synchronisation sécurisée des alertes entre membres, identité, prise en charge, priorité, notifications WhatsApp facultatives, historique des contributions et résolution. Ispagnac uniquement. Ne pas perdre les tâches DT-005 ni les données existantes. Tests avant publication, validation utilisateur distincte. Prochaine étape : inventaire des pages et revue navigation/présentation.

UI-004-A — Bandeaux : présentation nom centré/version dessous, roue crantée, état actif navigation, titres avec pictogramme disponible, suppression mentions démo demandée. V1.10.24 préparée sur branche technique ui-navigation-1124 ; tests avant fusion. Les données restent locales, aucune authentification ni paiement réel. Prochaine revue : Séjours et calendrier. Vérifier les messages de bienvenue déjà personnalisés (non écrasés) et les pictogrammes des rubriques sans navIcons.

## Feuille de route opérationnelle — 10 décembre 2026
Phase 1 (priorité haute) : revue ergonomique, dans l’ordre : accueil (revu), bandeaux/navigation (tests réussis), Séjours/calendrier (prochaine étape), Alertes, Maison/checklists, Carte/bonnes adresses, Activités/sorties, Météo, Carburants/recharge, Photos/livre d’or, Famille, Suggestions, Factures/cagnotte, Tableau de bord, Jeux, Réglages/aide. Pour chaque page : titres, pictogrammes, boutons, formulaires, navigation, états vides, cas d’usage mobile, validation utilisateur. Phase 2 : approfondissement fonctionnel, dont UI-002-COLLAB (priorité haute, reporté) et synchronisation sécurisée. DT-005 reste suivi séparément, sans perdre les acquis ni le protocole. Une seule URL utilisateur : https://didoun31770-ui.github.io/ispagnac-demo/ ; branches techniques pour tests avant fusion. V1.10.24 : run 48496789684 réussi ; PR #2 fusionnée, Pages et validation utilisateur à confirmer.

## DT-005 — Chantier parallèle prioritaire confirmé
Sylvain confirme que DATAtourisme doit être terminé, sans attendre la fin de la revue ergonomique. Run 48491312480 : pilotes 60 km Savignac et Jalberterie réussis. Résultats agrégés : 2026-12-10T07:07:45.5590601Z {"records": 5628, "bytes": 27293944, "previous": 1123, "retained": 1123, "new": 4505, "missingPrevious": 0, "categories": {"lieux": 4657, "itineraires": 89, "restaurants": 514, "evenements": 860, "catalogue": 119}}
2026-12-10T07:03:39.3342757Z {"records": 9225, "bytes": 46679603, "previous": 1805, "retained": 1805, "new": 7420, "missingPrevious": 0, "categories": {"lieux": 7620, "restaurants": 678, "itineraires": 579, "evenements": 1062, "catalogue": 136}}
Prochaines actions : publication distincte 60 km avec contrôle volumes/UUID/liens, segmentation et tests navigateur sur données réelles, validation utilisateur, intégration Ispagnac puis autres portails, automatisation quotidienne 60 km après validation. Respecter protocole permanent dans REGISTRE-REPRISE.md. Ne pas confondre pilotes temporaires et publication effective.

## Jalon reprise — 10 décembre 2026, 08:40
DT-005 : workflow .github/workflows/datatourisme-60-publish.yml créé sur main (79c4493). Collecte séquentielle, conservation UUID 30 km, segmentation, limite de volume 800 Mo pour data, tests Chromium trois territoires avant commit de données. Première publication uniquement, pas de récurrence. Résultats et Pages à vérifier. UI-004-B : branche ui-sejours-1125, PR #3 ouverte (ee1945a), séparation prochains séjours/historique, dates françaises, jour courant, tests mobiles ajoutés. Aucun changement de stockage. Ne pas fusionner avant succès et contrôle version/cache PWA ; validation utilisateur distincte. UI-002-COLLAB reste reporté. Prochaine action : vérifier les deux workflows, corriger si nécessaire, actualiser version/cache et tests avant fusion, puis poursuivre Alertes. V1.10.24 reste active.

## UI-004-B / SEJ-002 — 10 décembre 2026
Priorité haute, statut à développer : interdire dates antérieures au jour local dans sélection et validation ; chevauchement de séjour confirmé ou en attente autorisé pour demande de partage avec avertissement et confirmation explicite ; proposer partage WhatsApp avec lien vers demande. Proposition à valider par Sylvain : confirmation automatique famille sur dates libres, accord d’un référent par séjour concerné en cas de partage, arbitrage par un administrateur si silence, validation administrateur pour amis/location ; pas d’unanimité du groupe. Ne jamais assimiler silence à accord pour un séjour partagé. Lien WhatsApp et validation multi-appareils nécessitent stockage partagé sécurisé, identifiants de demande et droits vérifiés côté serveur ; stockage local actuel insuffisant. Distinguer ergonomie immédiate et collaboration future, ne pas simuler une validation distante. PR #3 : tests ee1945a réussis ; version/cache 1125 actualisés sur branche, dernier commit 0c92344, nouveau contrôle avant fusion. Reprise : vérifier tests, intégrer règles calendrier validées, confirmer politique de validation avec Sylvain, puis poursuivre Alertes et DT-005 en parallèle.

## SEJ-003 — Référents volontaires et aide contextuelle (10 décembre 2026)
Priorité haute, statut spécification validée partiellement, développement à faire. Sylvain approuve le principe de concertation et demande une rubrique Réglages permettant de cocher les participants volontaires comme référents (exemples Bruno, Magui, Cathy, Harry, Sylvain ; liste réelle dynamique, aucun statut présumé). Chaque membre peut choisir son propre engagement ; droits administrateur à sécuriser. Référents invités à répondre aux demandes. Aide étoffée sur rôle, règles, chevauchements, WhatsApp, délais et arbitrage ; bouton d’aide visible à côté du titre de la page Séjours et lien depuis Réglages. Proposition non encore validée : quorum configurable, initialement deux accords pour arbitrages ordinaires, sans opposition d’un occupant concerné ; pas d’unanimité, silence non assimilé à accord de partage. Confirmer quorum et règles de décision avant implémentation collaborative. Stockage partagé sécurisé et identité vérifiée nécessaires ; ne pas exposer données privées dans dépôt public. Reprise : SEJ-002 dates passées et chevauchements, SEJ-003 interface et aide, validation politique, puis collaboration après ergonomie ; DT-005 en parallèle. Aucun code SEJ-003 livré à ce stade.

## SEJ-002 — Mise en œuvre ergonomique 10 décembre 2026
Maquette validée par Sylvain : effectifs facultatifs sans valeur présélectionnée, explication et ouverture en cas de partage. Branche ui-sejours-1125 : commits 6c97036, ce34fb9, 763b2bf ; dates passées bloquées, chevauchements confirmés/en attente avec accord explicite de proposition, effectifs nullables, note, aide, partage WhatsApp manuel avec lien général (pas de lien individuel distant). Demandes restent en attente localement, pas de confirmation automatique ni de validation distante. Tests ajoutés, résultats à vérifier avant fusion. À faire : édition effectifs, cohérence édition dates/confirmation partage, référents et quorum sécurisé, aide complète, validation utilisateur. Prompt de reprise : vérifier branche et PR #3, résultats tests, corriger les cas d’édition/confirmation, fusionner uniquement après contrôles, vérifier Pages, poursuivre Alertes et DT-005 en parallèle. Ne pas redévelopper les acquis.

## DT-006 — Agenda local et carte mutualisés (10 décembre 2026)
Priorité haute, principe validé par Sylvain, développement à faire. Distinguer Séjours (occupation familiale), Carte (lieux/activités/événements géolocalisés) et Sorties (actualité locale datée). Exploiter une source DATAtourisme commune, sans duplication des données ; filtres aujourd’hui, week-end, 7/30 jours, dates personnalisées et dates de séjour, rayon jusqu’à 60 km, catégories (fêtes village, bals, marchés, brocantes, gastronomie, concerts, sports, culture). Navigation fiche/carte réciproque, événements expirés exclus des résultats à venir, occurrences récurrentes et horaires inconnus correctement traités. Vérifier sur données réelles les dates, couverture locale, coordonnées, fraîcheur et dédoublonnage avant intégration. Prévoir ajout manuel et étude OpenAgenda ultérieurement. Réutilisation envisagée Jalberterie et Savignac-Mona. Dépendance DT-005 publication et validation 60 km ; ne pas charger les bases massives dans le chat. Reprise : maintenir revue ergonomique Séjours puis Alertes, préparer Carte/Sorties selon DT-006 en parallèle de DT-005. Aucun développement DT-006 livré à ce stade.

## CARTE-002 — Nos petits coins de paradis (10 décembre 2026)
Priorité haute, demande utilisateur : préserver les découvertes et recommandations personnelles partageables par chaque membre. Proposition ergonomique à valider : rubrique dédiée avec liste par auteur/catégorie et carte commune à trois modes (DATAtourisme, découvertes familiales, tout), ajout par GPS/point carte, nom, catégorie, commentaire, photo facultative, avis des autres membres. Préserver les fonctions existantes d'ajout de lieu, notes, auteur, filtres et géolocalisation ; ne pas redévelopper. Données familiales séparées de DATAtourisme, stockage partagé privé et identité vérifiée nécessaires avant partage réel ; aucune donnée personnelle dans dépôt public. Reprise : auditer acquis Carte, valider ergonomie avec Sylvain, intégrer DT-006 et CARTE-002 sans régression ; collaboration sécurisée ultérieure. Aucun code modifié pour cette proposition.

### CARTE-002 — Recommandations sur lieux DATAtourisme
Demande utilisateur : un lieu déjà présent dans DATAtourisme doit pouvoir être recommandé par plusieurs membres, avec attribution visible par auteur. Proposition : fiche et marqueur uniques, recommandations privées séparées reliées à l'identifiant stable DATAtourisme, commentaires/photos facultatifs, filtres par auteur et source, distinction lieu inédit/lieu touristique recommandé. Recherche de correspondance avant création, rapprochement manuel si ambigu, conserver les recommandations si la source disparaît. Aucun code livré ; intégrer à la reprise CARTE-002/DT-006 après audit des acquis et validation ergonomique. Synchronisation privée requise.

### CARTE-002 — Validation ergonomique
Utilisateur valide la fiche unique et les recommandations attribuées, les filtres par auteur et la distinction des sources. Première contribution familiale à importer depuis la conversation de validation à rattacher à la fiche DATAtourisme correspondante après vérification de son identifiant et mise en place du stockage familial privé. Ne pas publier cette contribution nominative dans les données publiques de l’application ; inscription effective en attente.

### CARTE-002 — Trois vues et sélection multi-auteurs
Demande utilisateur validée : rubrique Nos petits coins de paradis avec sélection directe des participants (un, plusieurs, tous), couleurs individuelles cohérentes, filtres catégories et trois vues interchangeables Carte, Mosaïque photographique, Liste de fiches compacte. Conserver filtres lors du changement de vue ; un seul marqueur/fiche par lieu, afficher les couleurs/initiales de tous les auteurs pertinents, filtrage inclusif (au moins un auteur sélectionné). Proposition à valider : mémoriser préférences locales et vue, couleurs accessibles avec initiales, fiche détaillée commune. Réutiliser carte et données existantes ; aucune implémentation livrée. Reprise CARTE-002 : intégrer ces exigences après audit et validation DT-005, synchronisation privée nécessaire.

## Jalon V1.10.25 — 10 décembre 2026
PR #3 fusionnée sur main b70a79d après succès du contrôle 48499921444 sur 763b2bf. Séjours : tests automatisés réussis, publication Pages et validation utilisateur à confirmer. Édition des séjours partagés et effectifs, référents et synchronisation restent à faire. Orthographe permanente Maggy. Reprise : vérifier Pages V1.10.25, poursuivre CARTE-002 trois vues et recommandations attribuées, Alertes et DT-005/006 selon dépendances ; préserver acquis et données.

## V1.10.26 — première étape CARTE-002
Branche ui-decouvertes-1126, dernier commit dae7e64 : réutilisation Carte locale, filtres multi-auteurs, couleurs/initiales, vues carte/mosaïque de fiches sans photos/liste, mémorisation vue, normalisation Maggy dans filtres. Tests ajoutés, résultats à vérifier avant fusion. Reste liaison DATAtourisme, photos, recommandation réelle privée, synchronisation, accès dédié et validation utilisateur. Reprise : contrôler CI, corriger anomalies, vérifier DT-005 et Pages 1.10.25 ; ne pas présenter cette étape comme fonctionnalité collaborative achevée.

## Publication V1.10.26
PR #4 fusionnée c5e3bfc, CI 48503509705 réussie sur dae7e64. Pages et validation utilisateur à confirmer. Première étape locale uniquement : photos, liaison DATAtourisme, accès dédié, contribution privée et synchronisation restent à faire. Reprise : vérifier déploiement, tester trois vues et filtres sur téléphone, poursuivre CARTE-002 et DT-005 sans redévelopper les acquis.

## CARTE-003 — Régression ergonomique V1.10.26, constat utilisateur 10 décembre 2026
Priorité bloquante. Capture utilisateur confirme V1.10.26 publiée mais page Carte remplacée visuellement par Nos petits coins de paradis. Correction V1.10.27 : page indépendante accessible depuis accueil/navigation configurable ; restaurer Carte générale et filtres, vérifier intégration réelle DATAtourisme (prototype distinct, DT-005 à contrôler), ne pas prétendre que la base 60 km est déjà intégrée. Réutiliser moteur et références, recommandations privées distinctes, conserver données locales. Ajouter tests navigation distincte, filtres généraux et familiaux, retour, persistance. Validation utilisateur V1.10.26 refusée sur séparation des pages. Reprise prioritaire CARTE-003 avant autres évolutions.

## CARTE-004 — Création de découvertes familiales hors DATAtourisme
Priorité haute, demande utilisateur : créer une fiche privée indépendante pour lieu absent de DATAtourisme, origine visuellement distincte, géolocalisation, photo et traitement photo, champs descriptifs. Rechercher doublons avant création ; réutiliser d.places et moteur existant après audit. Propositions à valider : bordure terracotta, nom/catégorie/coordonnées obligatoires, autres champs facultatifs ; GPS actuel, repère carte, adresse ou coordonnées ; photo import/capture, rotation/recadrage/luminosité/contraste/compression, photo principale et contributions ; GPS EXIF facultatif avec consentement, retirer métadonnées sensibles des copies partagées. Stockage fichiers séparés sans Base64, données et photos privées hors dépôt public, droits serveur avant collaboration réelle. Reprise : CARTE-003 séparation pages prioritaire, puis CARTE-004 et liaison UUID DATAtourisme ; vérifier DT-005, tests et validation utilisateur. Aucun code livré pour CARTE-004.

### CARTE-004-A — Aide contextuelle géolocalisation
Demande utilisateur validée : bouton aide dépliable près du champ localisation, tutoriel illustré Google Maps (ouvrir, appui long, repère, copier coordonnées, retour Ispagnac). Prévoir GPS direct avec permission, placement carte, saisie manuelle et proposition de collage automatique des deux coordonnées, validation des plages et aperçu du repère avant sauvegarde. Tester Android et refus GPS. À développer avec CARTE-004 ; CARTE-003 reste prioritaire. Aucun code livré.

## V1.10.27 — correction CARTE-003 en validation
PR #5, branche ui-carte-1127, c0d0316 : séparation Carte/Découvertes, accès accueil et navigation configurable, lien prototype DATAtourisme V9.2 (solution transitoire, pas intégration native), filtres auteurs isolés, boutons compacts, tests navigation ajoutés. CI et publication à vérifier. CARTE-004/A restent à développer. Reprise : vérifier syntaxe et CI, vérifier DT-005 et intégration native, corriger avant fusion, validation utilisateur puis création de fiches et aide GPS.

## Jalon V1.10.27 et DT-005 — 10 décembre 2026
PR #5 fusionnée 350345a après CI 48515051412 réussie. Pages et validation utilisateur à confirmer. DT-005 workflow 48497455180 réussi ; manifestes data/tourisme-index-60/{ispagnac,jalberterie,savignac}/manifest.json vérifiés sur main : 6781, 9225, 5628 fiches, total 21634, sept bandes par territoire. Publication dépôt confirmée ; accès HTTP Pages, intégration native, contrôle utilisateur et actualisation quotidienne restent à vérifier/mettre en place. Reprise : vérifier Pages V1.10.27, intégrer moteur DT existant à Carte générale, CARTE-004/A création privée géolocalisée et aide, photos et synchronisation ensuite. Ne pas charger bases massives dans chat.

## DT-007 — Revue ergonomique avant intégration native
Priorité haute, demande utilisateur : revoir prototype DATAtourisme V9.2 avant intégration Carte, charte Ispagnac et commandes principales sur un écran mobile. Proposition à valider : territoire fixé par portail, recherche compacte, rayon 5–60 km, catégories pictogrammes, sous-catégories et critères avancés escamotables, favoris, carte par défaut, vues photos/liste, fiche détaillée, recommandation familiale liée UUID. Préserver tous filtres existants, chargement segmenté et moteur commun. Maquette illustrative présentée, aucun code modifié. Reprise : obtenir validation ergonomique DT-007, développer/tester avant intégration native ; CARTE-004/A ensuite.

### DT-007-A — Raccourcis catégories personnalisables
Demande utilisateur : sélectionner en amont les catégories affichées au-dessus de la carte, par exemple Visites, Activités, Restaurants. Propositions : réglages à cases à cocher, ordre modifiable, préférences locales, Tout et Autres permanents, accès ponctuel à toutes catégories sans masquer les données du moteur. Liste réelle à dériver de la taxonomie existante, exemples de maquette non contractuels. Préserver sous-catégories et filtres avancés. À développer avec DT-007 après validation ergonomique ; aucun code applicatif modifié.

### DT-007-B — Filtrage multiple et densité cartographique
Demande utilisateur : bouton Autres ouvrant menu déroulant à cases à cocher pour ajouter/retirer les catégories affichées, indépendamment des raccourcis permanents DT-007-A. Sélection simultanée inclusive, accès à toutes catégories réelles, état actif visible, fermeture sans perte de sélection. Propositions : désélection globale, rappel des filtres actifs, regroupement des repères selon zoom et densité, avertissement selon nombre réel de repères, sans limite arbitraire de catégories ; conserver rayon et filtres entre vues. Maquette présentée, seuil illustratif non validé. À développer/tester avec DT-007, aucun code applicatif modifié.

### DT-007-C — Commandes persistantes et navigation tactile
Demande utilisateur : maintenir menu supérieur et sélecteur Carte/Mosaïque/Liste visibles lors du défilement et manipulation de la carte, éviter capture tactile empêchant sortie. Proposition : shell mobile à zones supérieure/inférieure fixes, contenu central seul défilant ou carte manipulable, hauteur dynamique viewport et safe areas, conserver recherche/rayon/catégories/filtres et position/zoom carte entre vues. Tester petits écrans Android, gestes, retour, clavier, orientation et absence de chevauchement. Prévoir accès permanent à la sortie du plein écran si proposé. À développer avec DT-007 ; maquette uniquement, aucun code applicatif modifié.

## DT-007 — prototype V9.3 initial
Dossier prototype-tourisme-v93 sur main, commits 93a7546, 2a8b8e3, e202949. Prototype isolé, moteur V9.2 repris, barre fixe et contenu central, catégories multiples, raccourcis mémorisés, trois vues. Mosaïque avec placeholders seulement ; regroupement repères, ordre raccourcis, navigation inférieure et tests restent à faire. Aucun remplacement de V9.2 ni intégration portail. Reprise : vérifier syntaxe, ressources, anti-Base64, tests navigateur mobile et Pages avant validation, puis compléter les écarts DT-007 A/B/C.

## Décision utilisateur — prototype touristique unique
Ne plus créer de répertoire prototype à chaque version. Conserver prototype-tourisme-v92/ comme URL stable et faire évoluer son contenu/version. Le dossier v93 créé précédemment est un brouillon à réconcilier avec v92 après audit des écarts et tests, puis retirer du parcours actif ; ne pas écraser les acquis ni supprimer avant validation. Utiliser branches/commits Git pour sauvegarde et retour arrière. Reprise prioritaire : consolider DT-007 A/B/C dans le prototype existant, vérifier non-régression, anti-Base64, ressources et déploiement. Aucun transfert de code effectué à ce jalon.

## DT-008 — Architecture mutualisée multi-sites
Objectif confirmé par utilisateur : un seul module touristique maintenu et publié centralement, consommé par Ispagnac, Jalberterie, Savignac-Mona et futurs sites sans duplication du code. Configuration par site (territoire, coordonnées, thème, logo), données territoriales segmentées, préférences et contributions privées isolées. Prévoir contrat de configuration, compatibilité, version stable commune, tests multi-sites avant promotion, gestion cache/PWA et retour arrière. Une publication commune doit propager les évolutions aux sites consommateurs sans redéveloppement ni copie manuelle. Architecture cible, pas encore réalisée : prototype actuel dans ispagnac-demo. Reprise : finaliser DT-007 dans URL existante puis extraire/intégrer module partagé et vérifier propagation réelle sur trois sites.

## Jalon de consolidation DT-007 / DT-008 — 10 décembre 2026
Feu vert utilisateur. PR #6 branche ui-tourisme-consolidation, tête d413cb1 : reprise du brouillon V9.3 dans le répertoire stable prototype-tourisme-v92, vues carte/mosaïque/liste, filtres multiples, raccourcis, commandes persistantes, pied retour, paramètre zone pour intégration future. Contrôle anti-Base64 des trois fichiers modifiés réussi avant commit ; CI modifiée pour utiliser les vraies bases 60 km et tester vues et filtres, résultat non encore vérifié. Pas de fusion avant succès. Restent mosaïque photos réelles, regroupement repères, ordre raccourcis, cohérence anciens réglages catégories, tests tactiles et validation utilisateur, retrait brouillon v93 après validation. DT-008 mutualisation automatique non réalisée.
## Prompt de reprise actualisé — prioritaire sur les anciens prompts
Reprendre didoun31770-ui/ispagnac-demo. Lire intégralement les deux registres et vérifier main, PR #6 et CI. Consolider DT-007 A/B/C dans URL unique existante sans multiplier prototypes ; compléter écarts et tester trois territoires réels (6781/9225/5628 fiches), ressources, anti-Base64, non-régression et Pages avant promotion. Puis DT-008 module central configurable partagé Ispagnac/Jalberterie/Savignac, cache et retour arrière ; DT-005 actualisation quotidienne après validation ; DT-006 agenda sorties distinct des séjours ; CARTE-003 vérifier séparation réelle, CARTE-002/004/A recommandations UUID, fiches privées, photos et aide GPS ; SEJ-002/003 référents volontaires, partage, effectifs facultatifs et WhatsApp ; UI-002-COLLAB alertes privées après ergonomie. Préserver acquis, données privées hors dépôt public, orthographe Maggy, ne pas charger bases massives. Actualiser registres à chaque jalon, distinguer code/tests/validation utilisateur. Ne pas supprimer brouillon avant consolidation validée.

## Jalon V9.3 consolidée — 10 décembre 2026
PR #6 fusionnée fa041664 après CI tourisme 48517254071 et portail 48517254013 réussies sur d413cb1. URL stable prototype-tourisme-v92/. Déploiement Pages et validation utilisateur non confirmés. Reprise prioritaire : vérifier Pages, compléter mosaïque photos réelles, regroupement des repères, ordre des raccourcis et cohérence des réglages, tester sur trois territoires et petits écrans. Brouillon v93 à retirer après validation. DT-008 reste à réaliser ; autres priorités du prompt précédent conservées.

## V9.4 — photos et densité cartographique
Branche ui-tourisme-photos : miniatures à la demande via IntersectionObserver et détails existants, crédits et périodes de droits, repli si image absente, regroupement spatial par zoom (grille 48 px, seuil zoom 17 proposé), version cache actualisée. Anti-Base64 contrôlé sur fichiers modifiés. CI et tests spécifiques photos/densité à vérifier avant fusion ; tester cache mémoire, repères superposés, performances Android, réglages et ordre raccourcis encore en attente. Aucun nouveau prototype. Reprise : vérifier PR V9.4, compléter tests puis valider avant DT-008.

## V9.4 — réglages raccourcis
CI tourisme 48542862054 réussie sur d228c99 avant nouveaux changements. Branche ui-tourisme-photos : ordre des raccourcis modifiable par flèches, mémorisation par territoire, compteur Autres, suppression interface redondante des anciens réglages catégories. Tests ajoutés ordre/persistance et présence conteneurs photos ; résultats nouveaux commits non vérifiés. Vérifier sous-catégories, rendu réel des photos, regroupement et CI portail avant fusion PR #7. Aucun nouveau prototype.

## Diagnostic V9.4
CI 48543057068 échouée sur persistance ordre : test modifiait Jalberterie puis rechargeait Ispagnac (territoire par défaut). Correction du scénario : sélectionner à nouveau Jalberterie avant comparaison, sans affaiblir assertion. CI portail 48543057268 réussie. Nouvelle CI à vérifier avant fusion ; pas de publication.

## Jalon V9.4 — validation automatisée et fusion
CI tourisme 48543317274 et portail 48543317144 réussies sur bdd0ed5. PR #7 fusionnée. URL stable inchangée. Tests ordre/persistance et présence conteneurs photos réussis ; affichage effectif des images, densité et gestes Android, troisième territoire en navigateur et Pages restent à confirmer. Reprise : vérifier publication et validation visuelle, corriger écarts, puis DT-008 module central configurable. Ne pas supprimer ancien brouillon avant validation.

## DT-009 — anomalie mosaïque V9.4
Utilisateur confirme photos visibles en fiche mais absentes mosaïque. Cause probable : image lazy détachée du DOM jusqu'à onload, double différé. V9.4.1 branche ui-tourisme-photo-fix : attacher image avant src, eager après IntersectionObserver, conserver crédits et droits ; test navigateur avec image SVG servie par route HTTP simulée, décodage et crédit exigés. CI et test réel utilisateur à confirmer avant clôture. Priorité bloquante avant mutualisation. URL stable.

## Version visible DATAtourisme
Demande utilisateur : version permanente sous nom propriété pour diagnostiquer cache. Ajout DATAtourisme · V9.4.1 dans bandeau existant sur branche ui-tourisme-photo-fix, PR #8. Validation CI et publication encore nécessaires. Maintenir cohérence version visible, titre et ressources à chaque livraison.

## Jalon V9.4.1
CI tourisme 48544496169 et portail 48544496243 réussies sur 651b71f ; PR #8 fusionnée. Version visible dans bandeau. DT-009 reste ouvert jusqu'à confirmation des photos réelles sur smartphone ; test image contrôlée réussi. Vérifier Pages, puis validation utilisateur avant mutualisation DT-008. URL stable.

## Validation utilisateur V9.4.1 et DT-010 — ergonomie compacte
10/12/2026 : capture Android V9.4.1 et confirmation utilisateur : photos mosaïque et fiches OK, commandes accessibles pendant manipulation carte. DT-009 validé utilisateur. Nouvelle anomalie ergonomique : filtres permanents trop imposants, surface exploration insuffisante. Priorité avant DT-008 : refonte compacte V9.5 dans même URL, proposition à valider : recherche/rayon/filtres sur ligne compacte, raccourcis horizontaux, modes permanents, paramètres et sous-catégories dans panneau escamotable, territoire fixé depuis portail, suppression doublons pied/header, pagination en fin de contenu, objectif 70–80% surface utile exploration selon écran. Préserver toutes fonctions et tester petits écrans, gestes carte, photos, filtres, trois territoires. Aucun code V9.5 encore modifié.

## V9.5 — DT-010 proposition validée utilisateur
Branche ui-tourisme-95 : bandeau compact, recherche/rayon/filtres sur ligne, raccourcis et Autres, panneau escamotable pour territoire/sous-catégorie/favoris/avancés/réglages, modes permanents, pied supprimé. Test navigateur adapté et seuil carte 65% viewport 390×844 (objectif 70–80% à mesurer). Restent à finaliser cœur rapide, pagination en fin de contenu (actuellement bouton compact fixe), tests ressources/anti-Base64/CI et validation Android avant fusion. Reprendre PR V9.5 puis DT-008. URL unique conservée.

## Règle permanente de suivi CI
À chaque lancement de contrôles GitHub Actions, communiquer spontanément à Sylvain les liens directs des exécutions, avec leur état et la version concernée, pour permettre le suivi autonome. Règle applicable à tous les projets.

## V9.5 — correction rayon
CI 48545601786 : aucun segment chargé car libellés km sans value numérique. Correction 06d31c0 : valeurs explicites 5/10/20/30/40/50/60, libellés km conservés. Assertion chargement inchangée. Nouvelle CI à vérifier avant fusion.

## V9.5 — environnement CI
48545956093 interrompue avant navigateur : dépendances polices indisponibles Ubuntu 26.04. Runner tourisme fixé ubuntu-24.04, assertions inchangées. Portail 48545955967 réussi. Nouvelle CI nécessaire ; publication non effectuée.

## V9.5 — fusion validée CI
Tests tourisme 48546205447 et portail 48546205674 réussis sur 59c717c0. PR #9 fusionnée 191cf031. Validation visuelle Android et publication Pages à vérifier. DT-010 reste ouvert : cœur rapide et pagination en fin de contenu, puis DT-008 mutualisation. Reprendre en lisant les deux registres et vérifier main/Pages, conserver URL unique et communiquer liens CI.


## DT-011 — V9.6 simplification des filtres
Priorité haute, ergonomie approuvée par Sylvain le 10 décembre 2026. Branche technique tourisme-v96 créée depuis main ; V9.5 préservée. À développer : Tout sans ambiguïté, catégories multiples, sous-types et facettes contextuels, récapitulatif supprimable, favoris directs, dates contextuelles, réglages séparés, pagination dans le contenu. Préserver stockage et raccourcis, URL unique, données 60 km. Tests anti-Base64, intégrité et navigateur avant fusion. Mutualisation DT-008 et actualisation DT-005 restent à faire. Reprise : lire les deux registres, vérifier branche tourisme-v96 et main, terminer développement et tests ; aucune validation utilisateur V9.6 ni publication à ce stade.

### DT-011 — avancement technique V9.6
HTML 5b0cf44, JavaScript 2899752, CSS 721cee4 enregistrés sur tourisme-v96. Contrôles locaux syntaxe JS et absence de ressources encodées sur fichiers modifiés réussis. Vérification fonctionnelle, cohérence des sélections et conservation des facettes, intégrité des liens et CI restent à réaliser avant fusion. V9.5 main inchangée. Aucun test utilisateur V9.6.


## 10 décembre 2026 — V9.6 : validation automatisée
- Correctifs filtres et territoires : `d396a0b` ; tests navigateur : `1f0ed37`.
- GitHub Actions nº 33 : succès (https://github.com/didoun31770-ui/ispagnac-demo/actions/runs/48555766245).
- DT-011 : développement et CI réussis ; fusion, publication et validation smartphone encore à confirmer.
- Reprise : lire les deux registres, vérifier PR #10 et Pages, puis faire tester la V9.6 sur smartphone. Après validation utilisateur, reprendre DT-008 (moteur mutualisé) et actualisation quotidienne DATAtourisme 60 km. Préserver V9.5, ressources séparées, contrôle anti-Base64 et non-régression.


## DT-012 — Arbitrage architecture touristique reporté
Priorité haute, statut EN ATTENTE de validation utilisateur du module Ispagnac. Décision Sylvain du 10/12/2026 : terminer DATAtourisme Ispagnac et le présenter sur smartphone avant de choisir entre moteur mutualisé et modules autonomes par propriété (éventuellement collecte commune). Ne pas engager DT-008 avant cet arbitrage. Dès validation du module, demander explicitement à Sylvain de trancher ; examiner charte graphique, cartographie, autonomie, volumes territoriaux et maintenance. Conserver l'objectif d'actualisation quotidienne des données à 60 km. Cette décision doit figurer dans tout prompt de reprise jusqu'à arbitrage.


## DT-013 — V9.7 ergonomie et charte validées
Priorité haute, à développer. Capture Android confirme V9.6 publiée, validation fonctionnelle non acquise. Supprimer raccourcis, pastilles, Affiner et attribution permanente (conserver attribution dans réglages). Barre unique Catégories (Toutes ou nombre), loupe avec recherche escamotable et état actif, rayon 5–60 km, cœur favoris harmonisé. Deuxième ligne Carte/Mosaïque/Liste. Catégories mères à cocher, enfants tous sélectionnés par défaut, exclusions individuelles, masquer enfants si mère décochée, replier panneau via Afficher les résultats. Gérer multi-appartenance et état zéro explicite. Propriété dans réglages. Préserver code des critères avancés sans les imposer. Charte validée bleu ardoise #34495E, actif #45627B, écru #F3EEE4, inactif blanc. Préserver V9.6, tests CI et Android, anti-Base64, liens et données. DT-012 arbitrage architecture après validation utilisateur, pas de mutualisation avant décision.


### Précision DT-013 — arborescence
Sélection mère et déploiement indépendants : cocher sélectionne tous les enfants sans ouvrir, chevron ouvre/replie à la demande, décocher mère masque et désactive les enfants, état intermédiaire si sélection partielle. Toutes les branches repliées par défaut. Auditer les types source réellement collectés à 60 km et leurs regroupements avant de figer la taxonomie ; les 14 groupes actuels sont applicatifs et non la nomenclature native. Audit à faire, ne pas prétendre exhaustivité ni supprimer de types.


### DT-013 — Libellés validés
Sylvain valide les 14 regroupements actuels et le remplacement du libellé Nature par Nature et paysages. Conserver la clé technique nature. Audit des types toujours prévu, sans refonte arbitraire des regroupements validés.


### DT-013 — Pictogrammes
Sylvain valide les pictogrammes des 14 catégories mères et souhaite les retrouver sur la carte. Prévoir SVG externes dans assets/icons, chemins relatifs, aucun Base64/data URI. Proposition de conception : pictogrammes bleu ardoise dans menus, couleurs distinctives sur marqueurs individuels, clusters numériques au dézoom, contour doré pour favoris, réutilisation dans liste/mosaïque/fiches. Pour multi-appartenance définir une priorité stable et conserver toutes les catégories en fiche. Tester lisibilité et performance à 60 km. Intégration à réaliser, palette cartographique proposée non encore testée.


### DT-013 — développement V9.7
Branche tourisme-v97 : HTML ca270a6, JS 95cc281 puis pictogrammes, CSS 9571674 puis styles carte, 14 SVG externes. Code en cours, non testé. Restent audit des types, vérification multi-appartenance, réglages/attribution, adaptation CI, contrôle intégrité et anti-Base64 global, publication et validation smartphone. Main V9.6 préservée. Reprendre sur tourisme-v97, lire les deux registres et vérifier état réel, ne pas engager DT-008 avant arbitrage DT-012.


### DT-013 — livraison V9.7
CI 48623639620 réussie, audit types exécuté (nombreux libellés natifs anglais, traduction et hiérarchie à affiner), PR 11 fusionnée d300610272dad43c63be6e8df460b178bf081c9c. Publication Pages à vérifier, validation smartphone attendue. DT-012 : demander arbitrage mutualisation après validation utilisateur, actualisation quotidienne à réaliser. Reprise : lire registres, vérifier main et Pages, recueillir retour smartphone, corriger anomalies et traductions sans modifier arbitrairement les 14 groupes. V9.6 préservée dans historique.


## DT-014 — V9.8
Réglages limités au territoire et crédit DATAtourisme, filtres avancés conservés mais masqués. Recentrage zoom 14, marqueur permanent indépendant des filtres, SVG externes. Coordonnées reprises du moteur existant, approximatives : vérifier coordonnées exactes des propriétés avant validation finale. Développement et tests adaptés sur tourisme-v98 ; CI, fusion et publication à confirmer. DT-012 reste en attente. Préserver V9.7. Reprise : lire registres, vérifier PR et CI, publier après succès, notifier Sylvain.

DT-014 : CI 65 timeout initialisation Leaflet corrigé ; CI 68 chargement OK mais doublon tooltip au recentrage. Correction : marqueur conservé par territoire, tooltip détaché au changement. Nouveau test requis. Surveillance automatique abandonnée à la demande de Sylvain.

DT-014 : CI 70 (48626771194) réussie ; PR 12 fusionnée acdb96430924b73f894121f8b28c5ae473afc430. Publication Pages et validation smartphone à confirmer. Coordonnées exactes à vérifier. DT-012 arbitrage après validation.


## DT-015 — V9.9 ergonomie touristique (priorité haute, à réaliser)
Retour smartphone Sylvain : V9.8 publiée, corrections attendues confirmées. Corriger bandes système olive (theme-color, manifeste, cache), bouton recentrage coupé en bas. Supprimer roue crantée et changement de territoire côté visiteur ; territoire déterminé par site d'entrée, titre dynamique proposé. Mosaïque compacte photo dominante, carte entière cliquable sauf favori. Fiche plein écran, croix fixe, galerie flèches superposées gauche/droite et swipe, indicateur et crédits, actions téléphone/carte/itinéraire/favori/web par pictogrammes accessibles, liens réellement cliquables, tarifs formatés sans perte de données. Vérifier retour à la position de défilement, absence de régression et Base64, SVG externes. Proposition ergonomique à mettre en œuvre ; V9.8 préservée. DT-012 arbitrage mutualisation après validation complète, ne pas engager avant. Reprise : lire registres, vérifier main, développer DT-015 sur branche dédiée et tester.

DT-015 : Sylvain valide la proposition. Branche tourisme-v99 : HTML, JS, galerie, CSS, 4 SVG externes, CI adaptée. Territoire via paramètre zone, défaut Ispagnac. Tests et publication en attente ; vérifier manifeste PWA parent et bandes système sur smartphone, liens et swipe. V9.8 préservée. Reprise : vérifier CI, corriger, fusionner après succès, demander test smartphone puis arbitrage DT-012.

DT-015 : CI 83 (48630270163) réussie, PR 13 fusionnée 683b10e69bef5149b1701103e2dc4fb3a8bd42f0. Publication Pages et validation smartphone à confirmer ; bandes système, swipe, rendu et liens à vérifier. DT-012 reste en attente de validation complète.

DT-016 — V9.9.1 (priorité haute, à réaliser) : retour smartphone V9.9 positif, bande système Android basse encore olive ; manifeste parent theme_color #626c43 identifié, corriger sans modifier inutilement la charte du portail, vérifier cache/installation. Favoris : cœur vide bleu ardoise si inactif, cœur plein rouge contrasté si actif (palette proposée), supprimer coche, harmoniser fiche/mosaïque/liste/bouton favoris, état immédiat et accessible, SVG externes. Tests avant fusion. V9.9 préservée. Reprise : lire registres, vérifier main, développer DT-016 puis tester. DT-012 reste en attente.

DT-016 : Sylvain valide l'ergonomie V9.9 sous réserve des corrections ciblées. Ajouter un seul pictogramme téléphone : numéro unique appel direct, plusieurs numéros distincts sélecteur explicite, aucun numéro valide bouton absent. Préserver toutes les coordonnées et tester les trois cas. Proposition validée par Sylvain. À développer avec les deux corrections précédentes.

DT-016 : développement sur tourisme-v991, cœur SVG externe actif, état accessible, téléphone dédupliqué et choix, thème système parent ardoise (CSS portail inchangé), version 9.9.1. CI adaptée ; résultat, fusion et validation Android à confirmer. Reprise : vérifier CI, tester les trois cas téléphone, publier après succès. DT-012 après validation.

DT-016 : CI 90 (48632872328) réussie, PR 14 fusionnée 1b72cb986b2f82ff54bfeceddafcfc38ffd59168. Publication Pages et validation smartphone des trois corrections à confirmer. DT-012 arbitrage après validation.

DT-016 : test smartphone V9.9.1 confirme cœur rouge et barre Android ardoise dans Chrome ; ancienne PWA conserve olive, cause cache/installation probable. Sylvain accepte de différer la réinstallation pour préserver favoris. Téléphone multi-numéros non confirmé explicitement sur appareil. DT-012 : arbitrage ouvert, proposition collecte commune et trois modules autonomes issus du même code, décision utilisateur attendue. Ne pas engager DT-008 avant décision.

DT-012 / DT-017 — pérennité des données (priorité haute, conception à valider) : Sylvain souhaite une base touristique indépendante de DATAtourisme, alimentée quotidiennement, conservant le dernier état valide en cas de panne ou disparition du fournisseur. Prévoir collecte en staging, contrôles schéma/volumes/intégrité, publication atomique, sauvegardes versionnées, date de fraîcheur et alertes, exports territoriaux 60 km autonomes. Vérifier droits de conservation des médias et crédits, dépendances cartographiques, stockage local des ressources autorisées sans Base64. Examiner les fichiers JSON territoriaux existants avant de choisir un SGBD ; éviter complexité inutile. Architecture de déploiement et mutualisation du code à arbitrer séparément. Aucun développement engagé à ce stade.

DT-017 raccordement : branche tourisme-mutualise-integration, app.js 75635cb, CI 17e3e79. Source mutualisée Pages validée CI 48652992633 ; repli local complet sur erreur manifeste/bande, délai 12 s. Test navigateur historique et panne simulée ajoutés. Reste à vérifier détails en panne, version/cache, CI et fusion ; main inchangé. Reprise : lire registres des deux dépôts, vérifier branche et CI, terminer tests et publier sans modifier favoris.

DT-017 : CI 48653877500 réussie, régression navigateur et panne initiale du serveur mutualisé validées. Panne sur fiche après chargement, version/cache et fusion restent à traiter. Main préservé.

DT-017 V9.9.2 : repli fiche détaillée d99cd3e, version/cache script 80d9bd1, test panne tardive 42813a8. Fiche nouvelle absente du secours non récupérable ; repli réinitialise filtres. CI à vérifier avant fusion, validation smartphone distincte. Main intact.

DT-017 : V9.9.2 CI 48654340715 réussie, panne tardive incluse ; PR 15 fusionnée 15c6bb2278d1196709a568b05ec59a5b1d9355b6. Publication Pages et validation smartphone à confirmer. Reprise prioritaire : vérifier publication, puis clôturer sécurisation avec registre tourisme-mutualise ; photothèque reportée.

DT-017 — V9.9.2 publiée Ispagnac : CI après fusion 48654788390 réussie ; capture smartphone utilisateur confirme version, carte et 1471 résultats à 30 km. Validation visuelle initiale uniquement. Reste première collecte déclenchée par cron et chaîne publication automatique ; autres portails non raccordés. Photothèque reportée. Reprise : lire les deux registres des deux dépôts, vérifier exécution cron et publication, traiter anomalies de continuité avant clôture.

DT-016-B — Haute / En cours : capture V9.9.2 barre Android olive. Manifeste et meta déjà #34495e. V9.9.3 branche tourisme-v993-system : référence manifeste versionnée commune, cache SW renouvelé, aucun effacement localStorage. Correction expérimentale, Android/WebAPK peut conserver ancienne couleur. Vérifier CI et smartphone avant clôture ; ne pas désinstaller ni effacer données. Reprise : vérifier branche et CI, fusion si succès, tester appareil ; préserver V9.9.2.

DT-016-B : CI 48655751414 réussie, PR 16 fusionnée cc86ce78. Publication et couleur Android à vérifier sur appareil. Aucun effacement de données ; correctif expérimental.

DT-016-B : capture utilisateur V9.9.3 confirme barre Android toujours olive. Correctif manifeste/cache inefficace sur appareil installé. Anomalie ouverte ; diagnostic comparatif Chrome/PWA avant autre modification. Ne pas effacer données ni désinstaller sans sauvegarde vérifiée.

DT-016-B : comparaison utilisateur V9.9.3 Chrome bleu ardoise / PWA installée olive confirmée par captures. Métadonnées Android anciennes suspectées, non prouvées. Pas de nouvelle version pour cette seule anomalie ; test installation neuve sur autre appareil ou sauvegarde vérifiée avant réinstallation. Statut ouvert, non bloquant pour sécurisation DATAtourisme.

DT-016-B : utilisateur indique que la réinstallation PWA semble résoudre la couleur olive. Validation utilisateur favorable, sans nouvelle capture ; V9.9.3 conservée. Anomalie considérée résolue sous réserve de réapparition. Aucun développement supplémentaire prévu. Reprendre vérification cron DATAtourisme et publication automatique.

## Reprise portail — UI-REV-001 (haute, à faire)
Reprends le portail familial Ispagnac, dépôt didoun31770-ui/ispagnac-demo. Lis intégralement REGISTRE-REPRISE.md et REGISTRE-A-FAIRE.md puis vérifie main, Actions et Pages. Portail V1.10.27, module touristique V9.9.3 validé favorablement après réinstallation PWA. Priorité : revue et refonte ergonomique page par page, commencer par accueil, puis navigation, séjours, carte, proximité, mobilité, météo, vie maison, espace familial, paramètres. Préserver acquis et données, proposer puis valider progressivement sur smartphone. DATAtourisme : base indépendante opérationnelle, première collecte cron et republication à vérifier séparément dans tourisme-mutualise ; extraction moteur JS commun et raccordement natif à planifier, photothèque reportée. Collaboration Alertes reportée après revue. Aucun Base64, ressources séparées, tests et liens CI, registres actualisés à chaque jalon, retour arrière.
Aucune modification applicative engagée pour cette revue.


## UI-REV-001-A — Accueil, orientation validée le 10 décembre 2026
Priorité haute ; ergonomie validée par Sylvain, développement à faire. Supprimer de l’accueil la photographie d’en-tête et le message de bienvenue permanent (conserver données et animation de démarrage). Météo existante en tête ; quatre cartes principales : Les séjours, Explorer, Nos petits coins de paradis, La vie de la maison. Conserver raccourcis personnalisables, modes d’accueil, navigation, favoris et données. Version cible proposée V1.10.28 ; branche technique, tests anti-Base64, liens, navigateur mobile et persistance avant fusion. Validation smartphone distincte. Ne pas modifier le module touristique V9.9.3. Reprise : vérifier main/Actions/Pages, examiner rendu Accueil et Weather, développer uniquement cette évolution puis communiquer les liens CI.

UI-REV-001-A — précision utilisateur : conserver le numéro de version réel, discret sous ISPAGNAC, sans mention « version envisagée » ni notification. Minimiser la hauteur du bandeau ; logo et réglages conservés. Version actuelle V1.10.27 jusqu’à livraison effective. Aucun changement applicatif à ce stade.

UI-REV-001-A — développement initial sur ui-refonte-accueil, PR #17 : quatre tuiles en modes essentiel/équilibré, mode compact préservé ; quatrième tuile ouvre la rubrique existante ; CSS bandeau accueil, cache busting, version affichée V1.10.27. Contrôle ciblé data:image Base64 négatif sur trois fichiers. CI, intégrité des liens, validation mobile et fusion encore à vérifier. Reprise : consulter PR 17 et Actions, corriger si nécessaire, ne fusionner qu'après contrôles. Main fonctionnel préservé.

## Méthode de prototypage ergonomique validée
Contrôles proportionnés : CSS/textes/disposition = contrôle ciblé et visuel ; interaction/navigation = tests fonctionnels ciblés ; stockage/données/architecture = CI complète. Publication sur URL habituelle après contrôles ciblés, validation smartphone, puis page suivante. Campagne complète en fin des dix rubriques. Anti-Base64, intégrité des ressources, non-régression adaptée, registres et retour arrière restent obligatoires. Accord utilisateur du 10 décembre 2026.

UI-REV-001-A — PR 17 fusionnée a7eace4b5844a2a0f0efde063d10c705c60bed7c. Syntaxe JS valide, trois SVG présents, absence data:image Base64 contrôlée, météo et ancre rubrique vérifiées statiquement. Déploiement Pages et validation smartphone à confirmer ; tests navigateur et CI complète non réalisés. Reprise : vérifier publication, tester accueil puis navigation.

UI-REV-001-B — huit chartes validées en conception, développées PR 18. Indices historiques 0–4 conservés (ambiances révisées), 5–7 ajoutés ; ardoise par défaut nouvelle installation. Sélecteur 2 colonnes, variables CSS, accueil harmonisé, meta theme-color dynamique. Tests JS simulés : huit choix, stockage, défaut, grille ; anti-Base64 ciblé. Validation visuelle de toutes pages, pictogrammes, Android et DATAtourisme encore à faire ; pas de modification du module touristique. Reprise : vérifier PR18, publication puis smartphone.

## UI-REV-001-C — accueil fixe et vie de la maison
Conception validée utilisateur : Carburants, Nos photos, Échanger, Alertes, La maison, Livre d’or, Nos idées, Jeux. Page indépendante : Partager et échanger (photos, livre, idées, WhatsApp), Prendre soin de la maison (entretien et checklists, alertes, comptes avec trois onglets). Gestion des membres dans réglages. Préférences anciennes conservées sans exploitation à l’accueil ; restrictions invité conservées. Développement branche ui-accueil-fixe, version cible V1.10.28. Syntaxe JS et présence SVG vérifiées ; contrôle ciblé anti-Base64. À vérifier : navigation réelle, smartphone, publication, CI. Pictogrammes adaptatifs et splash : à faire (priorité haute), branche splash partielle non fusionnée. Reprise : lire les deux registres, vérifier branche et main, terminer contrôles et publication, puis harmoniser pictogrammes et splash avant navigation. Ne pas modifier DATAtourisme ni données personnelles.

UI-REV-001-C : filtres SVG externes (8 palettes + 2 contrastes), logo header/splash monochrome, véhicules préservés, cache PWA synchronisé. Tests ciblés JS : ordre 8 raccourcis, page vie maison, absence personnalisation, restrictions invité, 10 filtres, cache et anti-Base64 réussis. Rendu réel des filtres Android et navigation navigateur non vérifiés ; validation smartphone et CI à suivre. Reprise : vérifier PR et Pages, tester V1.10.28 puis navigation.

## UI-REV-005-S — Sorties DATAtourisme (priorité haute, conception validée, développement à faire)
Décision utilisateur : bouton Sorties = mode événementiel du moteur mutualisé, fêtes, marchés, brocantes, concerts, expositions temporaires, spectacles, sport et autres manifestations. Filtres aujourd’hui, demain, week-end, 7/30 jours, dates libres, pendant mon séjour, rayon jusqu’à 60 km ; vues liste, carte, agenda. Vérifier conservation des périodes et récurrences dans la base indépendante tourisme-mutualise ; exclure événements terminés même si collecte échoue. Préserver événements familiaux existants, données et favoris ; ne pas dupliquer moteur ni base. Décliner Ispagnac, Jalberterie, Savignac-Mona. UI-REV-004 : carte générale maximisée, recherche/filtres et accès tourisme/coins de paradis flottants, conception à valider. Reprise : vérifier publication V1.10.28, auditer schéma événementiel réel et moteur mutualisé avant développement, tests dates/récurrences et non-régression. Aucun développement événementiel réalisé à ce stade.

UI-REV-004 — carte générale flottante validée utilisateur, développée branche ui-carte-flottante V1.10.29. Titre supprimé, recherche et filtres superposés, accès tourisme et coins flottants, zoom/GPS/maison/agrandissement et ajout lieu conservés. Découvertes inchangée. Tests syntaxe et anti-Base64 ciblés ; rendu mobile et navigation réelle à vérifier. Sorties UI-REV-005-S reste à développer après audit données. Reprise : vérifier PR, Pages, tester V1.10.29 sur smartphone.

UI-REV-004-B — V1.10.30 : capture utilisateur V1.10.29 confirme publication et chevauchement du panneau catégorie avec commandes carte. Correction demandée : une seule ligne recherche + sélecteur natif catégorie, suppression panneau sur Carte uniquement, icônes GPS/agrandissement suivant palette. Validation visuelle smartphone à faire. Découvertes inchangée.

## UI-REV-004-C — Carte unique participative (priorité haute, conception en discussion)
Demande utilisateur : loupe seule ouvrant recherche et dictée, commandes GPS/maison/agrandissement en ligne haute, zoom tactile, trois commandes en pied de carte DATAtourisme / Nos petits coins de paradis / Ajouter un lieu. Superposer sources touristiques et recommandations familiales, filtrer catégories et membres, identité cartographique individuelle, fiche ajout avec photo, GPS ou position manuelle, commentaire et métadonnées. Favoris DATAtourisme associés aux membres. Proposition à valider : identité gérée dans Gestion des membres plutôt que WhatsApp, distinction favori privé/recommandation partagée, déduplication par identifiant touristique, plusieurs photos, zoom accessible secondaire. Auditer stockage collaboratif, droits, synchronisation, données existantes et moteur mutualisé avant développement ; ne pas supposer partage WhatsApp ou stockage local équivalent à synchronisation. V1.10.30 fusionnée PR21, validation smartphone restante. Ne pas modifier le code avant validation ergonomique et fonctionnelle de cette conception. Préserver UI-REV-005-S Sorties événementielles.

UI-REV-004-C — Conception validée explicitement par utilisateur. Préserver intégralement catégories, sous-catégories et sous-sous-catégories DATAtourisme dans filtre escamotable. Ordre : ergonomie, intégration moteur, identités/recommandations, fiche ajout et synchronisation. Développement restant à faire ; V1.10.30 préservée.

## UI-REV-004-D — Popularité familiale (priorité haute, demande utilisateur, à développer)
Afficher sur chaque fiche la liste exhaustive des membres ayant partagé leur favori, identité visuelle et compteur distinct par membre. Classement décroissant des lieux populaires, actualisé à chaque ajout/retrait, sans doublon par identifiant stable du lieu et du membre. Propositions complémentaires : tri par catégorie, filtre cartographique incontournables familiaux, exclusion des favoris privés, égalités de classement. Dépend de UI-REV-004-C et du stockage collaboratif authentifié ; préserver favoris existants et distinguer favoris privés/partagés. Aucun code applicatif modifié à ce stade.

UI-REV-004-C étape 1 V1.10.31 : loupe escamotable, filtre escamotable, commandes GPS/maison/agrandissement en haut, zoom tactile, trois accès pied de carte. Dictée via clavier Android, pas de moteur vocal dédié. Liens touristiques et familiaux existants conservés temporairement, fusion des sources et fiche collaborative restent à développer. Validation smartphone et CI complète restantes.

UI-REV-008-A — V1.10.32 : suppression individuelle signalement actif ou archivé, confirmation adaptée, compteur recalculé, rollback si stockage local échoue, nettoyage photo seulement si non référencée. Demande utilisateur ; développement réalisé, validation smartphone restante. Fonctionnement local uniquement, synchronisation collaborative toujours reportée. Carte unique UI-REV-004-C/D et Sorties UI-REV-005-S restent au programme.

## UI-REV-004-E — Carte unique, facettes dynamiques (priorité haute, à développer)
Retour utilisateur V1.10.31/32 : les deux accès ouvrent encore des pages distinctes, étape ergonomique seulement. Exigence confirmée : DATAtourisme et Nos petits coins de paradis deviennent des sélecteurs de sources sur la même carte, sans navigation ni perte de zoom/centre. Source familiale : favoris partagés des participants uniquement. Calculer catégories, sous-catégories et sous-sous-catégories à partir des données disponibles des sources actives ; masquer les branches vides, réapparition automatique dès ajout d’un lieu. Union sans doublon si deux sources actives (modalité proposée). Préserver taxonomie touristique existante, identité des membres, popularité UI-REV-004-D, données locales et favoris privés. Auditer moteur touristique et stockage avant intégration ; aucune modification applicative dans ce tour.

## UI-REV-004-F — Architecture Explorer unifiée, arbitrage utilisateur
Remplacer la page Carte par le moteur DATAtourisme existant enrichi des favoris familiaux. Supprimer la page Découvertes indépendante après migration sans perte ; raccourci accueil vers Explorer source famille. Deux sources mutuellement exclusives (arbitrage utilisateur remplaçant la proposition de superposition UI-REV-004-E), sélecteurs compacts horizontaux avec surbrillance active, trois vues carte/mosaïque/liste, conservation centre/zoom/vue, facettes dynamiques par source, identité et popularité familiale également visibles sur fiches touristiques. Maquette compacte présentée ; développement à faire, aucune modification applicative dans ce tour.

## UI-REV-004-G — Photothèque familiale et fiche enrichie (priorité haute, conception validée, développement à faire)
Validation utilisateur : reproduire la maquette de fiche enrichie avec photo touristique, « Les photos de la famille » (galerie et auteur), « Ajouter mes photos » (appareil photo ou galerie), « Les membres qui apprécient ce lieu » (identités exhaustives et compteur distinct), commentaires familiaux. Applicable aux lieux DATAtourisme et familiaux. Import multiple, compression avant transfert, miniatures, chargement progressif, plein écran/balayage, auteur/date/légende facultative, suppression de ses propres photos. Stockage fichiers indépendant, privé et sécurisé, références en base collaborative, aucun Base64/data URI ni photos personnelles dans GitHub. Pas de limite arbitraire par lieu ; quota global à définir (hypothèse 2 Go, 250 Ko/photo miniature comprise, non contractuelle). Préserver les contributions même si la fiche source disparaît via référence locale stable. Dépendances : Explorer unifié UI-REV-004-F, identité/authentification réelle et stockage collaboratif, popularité UI-REV-004-D. Distinguer photothèque touristique pérenne déjà reportée et photos privées familiales. Ne pas retarder la refonte carte. Tests à prévoir : import, compression, droits, suppression, synchronisation, persistance, quota et non-régression. Aucun code applicatif modifié dans ce tour.

UI-REV-004-F — Branche ui-explorer-unifie : sélecteurs compacts et adaptation initiale du moteur V9.9.3 aux lieux familiaux locaux en lecture seule, activation explorer=1. Syntaxe JS et absence data:image base64 contrôlées. Non fusionné. Restent validation schéma coordonnées, chargement asynchrone/rayon, filtres, intégration navigation portail, ajout de lieux, favoris partagés et tests navigateur/CI. Ne pas supprimer ancienne page avant reprise complète.

UI-REV-004-F — Adaptateur familial : rayon et catégories disponibles recalculés, cœur privé masqué en source famille. Test JS conversion lieu géolocalisé, catégorie nature, distance zéro, auteur conservé et exclusion exemple non géolocalisé réussi. Les lieux sans coordonnées restent à reprendre en liste avant retrait ancienne page. Intégration navigation, tests navigateur, ajout/édition et synchronisation encore à faire. Branche non fusionnée.

UI-REV-004-F — Intégration transitoire iframe même origine dans portail, Carte et Découvertes ouvrent même moteur avec source initiale respective ; bandeaux portail conservés, ancien écran accessible via Gestion des lieux pour éviter perte de fonctions. Syntaxe JS et contrôle anti-Base64 ciblé réussis. Décision technique transitoire non validée visuellement ; restent harmonisation palette, cache/version, lieux sans GPS, navigation historique, tests navigateur et CI complète, migration ajout/édition et retrait définitif ancien écran. Non fusionné.

UI-REV-004-F — Palette du portail transmise à iframe même origine (surfaces principales et sélecteurs), version candidate V1.10.33, cache v1134. Validation visuelle huit palettes et contrôles navigateur/CI restent requis. Ancienne gestion des lieux conservée ; lieux non géolocalisés, historique et migration ajout/édition encore à traiter. Non publié.

UI-REV-004-F — Ajout local dans Explorer : formulaire nom/catégorie/recommandation, GPS ou centre carte ou sans coordonnées, contrôle doublon, écriture stockage existant et notification hôte même origine. Lieux sans GPS repris en liste/mosaïque. Syntaxe contrôlée ; test navigateur et persistance réelle à faire. Photos, édition, recommandations partagées et synchronisation distante non réalisées. Ancienne gestion conservée. Non fusionné.

UI-REV-004-F — Contrôle ciblé filterRecords réussi (lieu familial sans GPS conservé, lieu hors rayon exclu). Correction rechargement source touristique et catégories disponibles. Ouvrir PR de contrôle sans fusion ; tests navigateur, ajout réel et retrait ancien écran encore requis.

UI-REV-004-F — PR #24 : workflow 48673950112 réussi sur commit d7165e2. Audit complémentaire a détecté champs placeSearch/catfilter absents de la gestion historique ; corrigés avec retour Explorer. Nouveau contrôle CI requis sur dernier commit ; pas de fusion avant vérification.

UI-REV-004-F — V1.10.33 fusionnée PR24 ef4f27d3cfb23ab0f01f1d6143ee5b4135a7fbb4 ; CI 48674582553 succès. Déploiement Pages et validation smartphone non confirmés. Gestion historique transitoire conservée ; photos, collaboration, retrait définitif et validation ergonomique restent à faire. Retour possible V1.10.32.

UI-REV-004-F — V1.10.33 : intégration validée par utilisateur sur smartphone ; ergonomie boutons à reprendre ultérieurement (priorité normale, ouverte).
UI-REV-005-S — Priorité haute : agenda Sorties exclusivement DATAtourisme, événements ponctuels futurs ou en cours avec périodes exploitables, filtres dates libres et séjour, aucun ajout manuel dans interface ; conserver anciennes données locales sans suppression. Réutiliser moteur commun, rayon 60 km, vues liste/mosaïque/carte. Développement à engager ; auditer périodes et récurrences réelles.

UI-REV-005-S — Précision utilisateur : ouverture Sorties en mosaïque photographique par défaut (remplace liste par défaut), trois modes carte géographique/mosaïque/liste, conserver période et filtres au basculement. Tri chronologique mosaïque et liste ; vignette date, photo, nom, commune, distance. Développement en attente.

UI-REV-005-S — Branche ui-sorties-agenda : mode agenda dans moteur commun, mosaïque initiale, périodes prédéfinies et libres, filtre chevauchement dates et tri, ancienne interface manuelle remplacée sans suppression données. Test unitaire chevauchement/expiration réussi. Restent audit données réelles et ponctualité, dates séjour, ergonomie, cache/version, tests complets et publication.

UI-REV-005-S — Sélecteur Pendant mon séjour ajouté en lecture seule sur réservations locales du profil courant, hors annulées/refusées/terminées ; dates en cours bornées à aujourd’hui. Validation intervalle et CSS compact. Syntaxe OK, tests navigateur et données réelles encore nécessaires. Non publié.

UI-REV-005-S — Candidate V1.10.34, cache v1135. Audit sauvegarde 10/12 : 235 fiches événementielles jusqu’à 30 km ; filtre Event et périodes valides non expirées : 76 résultats du 11 au 17/12, 131 du 11/12 au 09/01. Syntaxe JS et absence data:image base64 contrôlées sur six fichiers modifiés. Récurrences, ergonomie et intégration navigateur à valider ; CI avant fusion. Anciennes données manuelles conservées.

UI-REV-005-S — V1.10.34 fusionnée PR25, SHA 64a4ba6801051105fd2e87bdf2c1ff665a4dfbc7 ; CI 123 (48676677183) success. Déploiement Pages et validation smartphone non confirmés. Vérifier mosaïque initiale, trois vues, dates, séjour, récurrences, ergonomie et Explorer. Secours V1.10.33.

UI-REV-004-H — Validé utilisateur : un seul marqueur par lieu, repère cartographique à pointe avec cœur blanc, couleur personnelle si recommandation individuelle, rouge monochrome et compteur exact dès deux membres. Cœur arrondi dans fiches/mosaïques. Couleurs membres et catégories indépendantes des palettes. Identifiant stable, liste exhaustive des membres et popularité ; favoris privés distincts. Ressources SVG externes, sans Base64. Priorité haute, conception validée, développement collaboratif à faire.
UI-REV-005-T — V1.10.34 déployée et mosaïque Sorties/week-end validée sur capture (43 résultats à 30 km). V1.10.35 à faire : harmonisation complète des huit palettes Explorer/Sorties, filtres dates compacts, catégories événementielles précises, fraîcheur réelle des données. Tests autres vues et séjour restent ouverts. Collecte mutualisée planifiée n°2 success, promotion 11/12 à 06:08 CET ; distribution effective à vérifier.

UI-REV-005-T — V1.10.35 candidate : CSS hôte renforcé sur commandes, sélecteurs, panneaux et fiches ; filtres dates deux lignes ; cache v1136. Syntaxe JS contrôlée. Validation visuelle huit palettes nécessaire. Restent pictogrammes harmonisés, catégories précises et fraîcheur réelle ; marqueurs collaboratifs UI-REV-004-H reportés au moteur partagé. Pas de publication avant CI.

UI-REV-005-U — Retour smartphone V1.10.34 : calendrier fin ouvre mois courant malgré début futur ; proposer calendrier unique intervalle (deux appuis, troisième réinitialise, glissement facultatif, dates passées interdites, journée unique), période et séjour même ligne, calendrier escamotable. Catégories agenda à nettoyer (ActivityProvider, artisans, etc.), facettes événementielles réellement présentes dans période/rayon, panneau ne doit jamais chevaucher sélecteurs Carte/Mosaïque/Liste ni bouton résultats. Priorité haute, conception à valider, développement non effectué.

UI-REV-005-V — Séparer les usages Explorer (lieux et activités pérennes, recommandations familiales) et Sorties (manifestations datées ponctuelles, favoris événementiels). Même moteur et base, filtrage par nature réelle de la fiche, pas de suppression des données ni des favoris. Préserver lieux permanents ayant horaires/périodes et distinguer événement associé. Facettes dynamiques selon périmètre. Priorité haute, proposition à confirmer ; calendrier unique et ergonomie UI-REV-005-U validés utilisateur. Développement restant.

UI-REV-005-V — Validation utilisateur : séparation stricte Explorer/Sorties, classification par nature et temporalité (jamais dates seules), favoris événementiels uniquement Sorties tant que futurs/en cours, puis historique distinct hors cartes ; aucune remontée d'événements dans les recommandations Explorer ni son classement de popularité, même via filtre membre. Conserver données familiales indépendamment de la source, distinguer éditions récurrentes, aucune conversion automatique d'un événement en recommandation de lieu. Audit taxonomie réelle et cas ambigus avant développement. Priorité haute, conception validée, développement à faire.

V1.10.35 candidate PR26 : séparation explicite type Event dans Explorer/Sorties, favoris conservés, calendrier modal unique à deux appuis et troisième réinitialisation, journée unique, période/séjour même ligne, panneau catégories superposé sans chevauchement, liste blanche de types événementiels et libellés français. Audit échantillon réel band-10 : types mixtes commerce/théâtre/événement. Syntaxe JS OK. Glissement tactile, classification fine des cours permanents, historique et partage, date de fraîcheur, pictogrammes et validation smartphone restent à faire. CI avant fusion.


### 11/12/2026 — V1.10.35 : validation CI et fusion
- Workflow portail corrigé : version dynamique, navigation Explorer/Agenda actualisée, annulation des exécutions obsolètes. Tests portail 48732637583 et tourisme 48732646132 réussis.
- PR #26 fusionnée : 7a09e1e3f64327c39c80fe5680aba1dece76376e. Déploiement Pages et validation smartphone restant à vérifier.
- Restent ouverts : pictogrammes favoris, historique événements, photothèque et synchronisation familiale, fraîcheur réelle des données, ergonomie fine des catégories. Ne pas considérer ces travaux comme livrés.


### COLLAB-001 — P0 — cadrage validé le 11/12/2026, réalisation en attente
Le calendrier familial partagé est le socle du portail. Base centrale privée, identité et droits des membres, consultation des séjours de tous à l’ouverture et relecture avant enregistrement. Dates occupées grisées mais sélectionnables ; dates passées interdites ; distinguer demandes et confirmations ; afficher membres et dates communes, permettre demande de partage et réponse des concernés. Le sélecteur Sorties doit proposer tous les séjours accessibles, personnels et familiaux. Préserver les données locales et la version fonctionnelle. Décision utilisateur : aucune gestion des heures d’arrivée/départ ni procédure spécifique de demandes simultanées ; aucune logique de verrouillage hôtelier. Coordination familiale par dates et demandes de partage uniquement. Accès hors ligne à préciser. Priorité avant finitions esthétiques. Aucun backend collaboratif livré à ce stade.


### COLLAB-002 / DOC-001 — décision utilisateur du 11/12/2026 — P0
Firebase Firestore Spark retenu pour le registre familial ; Supabase écarté pour mise en veille. Aucun abonnement payant sans autorisation. Projet Firebase, authentification, règles privées, export JSON et tests multi-utilisateurs à réaliser. Aucune base créée à ce stade. DOC-001 : maintenir DOSSIER-ARCHITECTURE.md au fil du développement et livrer en fin de projet un rapport PDF illustré, autonome, couvrant GitHub, DATAtourisme, Firebase, flux, dépendances, coûts, sauvegarde, restauration, maintenance, migration, accès et reprise. Ne jamais publier de secrets ni de données familiales dans le dépôt public.


### COLLAB-002 / DOC-001 — 11/12/2026 — décisions validées, réalisation en attente
Firebase Firestore Spark retenu par Sylvain ; Supabase écarté pour mise en veille. Aucun projet Firebase créé ou connecté confirmé. Calendrier partagé prioritaire COLLAB-001, dates occupées grisées mais sélectionnables, demandes de partage simples, aucune heure ni verrouillage hôtelier. Sélecteur Sorties : tous les séjours familiaux. DOC-001 : créer et maintenir un dossier technique permanent, puis livrer un PDF final illustré : architecture, GitHub Pages, DATAtourisme mutualisé, Firebase, droits, stockage, coûts, sauvegardes, restauration, migration, maintenance et liens. Vérifier PR27 V1.10.36 (conflit documentaire traité sur branche, commit 1158d146d4a5548f8b6294f9be06f1335105ffa0), CI et fusion avant modifications. Vérifier aussi consommation effective du snapshot touristique distant. 
Prompt de reprise : Reprendre didoun31770-ui/ispagnac-demo, lire intégralement les deux registres et vérifier le dépôt et PR27. Priorité Firebase Spark et calendrier familial partagé selon COLLAB-001/002 ; créer dossier technique DOC-001. Préserver données locales, versions, ressources séparées, tests et liens CI. Aucun abonnement payant sans autorisation.

### UI-REV-005-W — V1.10.36
Déploiement automatique des sous-critères Sorties : CI portail 48734022212 et tourisme 48734028635 réussies sur la PR27 initiale. Conflit documentaire résolu en conservant COLLAB-001 ; nouvelle validation en attente.

### DEV-001 — Limitation des branches (règle validée)
Une seule branche de développement active lorsque nécessaire ; petites corrections contrôlées directement sur main. Préserver les versions par historique Git, éviter les branches redondantes. PR27 : réconciliation documentaire, fusion et CI encore à vérifier.

### 11/12/2026 — Clôture PR27 et reprise Firebase
V1.10.36 récupérée directement sur main (6839d1eeff25809392583fc58e09c2c4619b17cb), six fichiers identiques vérifiés, contrôle anti-Base64 ciblé réussi. Utilisateur confirme fonctionnement et capture main 4/4 contrôles verts ; PR27 clôturée sans fusion, branche ui-agenda-deploiement supprimée par utilisateur. DEV-001 : minimiser les branches, privilégier main pour changements contrôlés et réversibles. COLLAB-002 / DOC-001 : prochaine priorité Firebase Firestore Spark, calendrier familial privé ; configuration et tests multi-utilisateurs encore à réaliser. Prompt de reprise : lire les deux registres, vérifier main V1.10.36, poursuivre Firebase et dossier architecture sans récupérer les gros JSON touristiques.

### Firebase — configuration console du 11/12/2026
Projet ispagnac-famille créé sur Spark ; application Web enregistrée, configuration SDK reçue (13.5.0). Firestore Standard (default), Paris choisi, mode production avec accès client refusés par défaut. Authentification Google et email/mot de passe activées ; domaine didoun31770-ui.github.io autorisé. Sauvegardes natives Blaze non activées ; prévoir export/restauration JSON privés. Raccordement applicatif, habilitations individuelles, règles Firestore et tests réels restent à réaliser. Ne pas publier de données familiales ni de secrets administratifs.

### COLLAB-002 — socle SDK isolé
Modules js/firebase-config.js et js/firebase-auth.js ajoutés sans activation dans le portail. Aucun accès Firestore ouvert. Interface, habilitations, règles, dossier architecture et tests réels restent à réaliser. Version publique inchangée V1.10.36.

### COLLAB-002 / DOC-001 — écran de connexion isolé
connexion.html, css/connexion.css, js/connexion.js et DOSSIER-ARCHITECTURE.md ajoutés. Test Google/email avec comptes existants, sans création de compte ni accès Firestore. Portail V1.10.36 inchangé. Tests navigateur, habilitations, règles et calendrier restent à faire.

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


### 11/12/2026 — COLLAB-001 : raccordement participants
CI 48841622708 success sur d322d45 (64 contrôles programmés, logs détaillés non consultés). Commit 57a2e37 : firebase-sharing.js accepte destinataire participant, refuse demandeur déjà participant et borne la demande à l'intersection des dates. Compatibilité propriétaire par défaut. Contrôle ciblé anti-Base64 réussi ; tests spécifiques du module, intégrité et CI à confirmer. Confirmation définitive, dates serveur et concurrence restent ouvertes. Production inchangée.


### COLLAB-001 — couverture CI des adaptateurs
Commit 42530b5 : déclenchement CI sur js/firebase-*.js, contrôle syntaxe et anti-Base64 ciblé. Le commit 57a2e37 n'avait déclenché aucun run. Nouvelle CI à vérifier ; tests fonctionnels spécifiques adaptateur et confirmation serveur restent à réaliser. Production inchangée.


### COLLAB-001 — dates civiles serveur
CI 48845511782 success. Règles candidates 4da07e1 : validation civile via timestamp.date ; tests 7ef9ac1 : quatre dates impossibles refusées et jour bissextile valide accepté. 69 contrôles programmés (42 sécurité, 12 dates, 15 confirmation), résultats à vérifier. Dates passées serveur, concurrence, confirmation définitive et tests adaptateur restent ouverts. Production inchangée.


### COLLAB-001 — dates passées serveur
CI 48845865676 success (69 contrôles programmés). Règles candidates 20186c2 : jour civil Paris calculé depuis request.time selon transitions européennes actuelles ; tests fedca40 : passé refusé, aujourd'hui accepté. 71 contrôles programmés, CI et tests frontières horaires/saison à confirmer. Vérifier également cohérence client Paris. Confirmation définitive et concurrence restent ouvertes. Production inchangée.


### COLLAB-001 — preuves de confirmation
CI 48846073050 success (71 contrôles programmés). 6c475e7 aligne le jour client Europe/Paris. 06f91db ajoute confirmationEvidence, sélection d'un identifiant d'accord exact par séjour distinct ; 11f6721 ajoute six tests (77 contrôles programmés). Ce planificateur client ne constitue pas une autorisation serveur. Index d'occupation envisagé, non validé : les règles Firestore ne peuvent pas énumérer arbitrairement les chevauchements, limites d'accès aux documents à respecter. Ne pas déployer avant résolution ; production inchangée. CI et tests frontières horaires à confirmer.


### COLLAB-001 — arbitrage confirmation Spark
CI 48846317815 et 48846426401 success (77 contrôles programmés). Dossier architecture 6c8a7d7 documente limite des règles Firestore : impossibilité de requêter exhaustivement les chevauchements, index journalier non retenu en l'état. Arbitrage utilisateur requis entre convention applicative pour membres habilités et garantie serveur exhaustive nécessitant architecture supplémentaire. Priorité haute, statut ouvert. Aucun déploiement ni modification production.


### 11/12/2026 — arbitrage familial validé par Sylvain
Solution familiale simple voire très simple explicitement validée. Abandon index occupation et verrouillage hôtelier. Convention de partage contrôlée côté application, habilitations et intégrité côté serveur ; contournement volontaire par membre habilité accepté comme limite. Commit 6927082 raccorde createFamilyStay aux accords exacts relus depuis Firestore ; sans accord requis, pas de création. CI et tests spécifiques adaptateur à vérifier ; intégration UI, identité participants et essais multiutilisateurs restent ouverts. Production inchangée.


### COLLAB-001 — tests adaptateur calendrier
61a76d3 ajoute huit scénarios avec Firestore simulé : libre, accord absent, accord participant, attente, dates incorrectes, tiers, second séjour sans accord, membre inactif. dfeaac5 raccorde les tests à CI (85 contrôles programmés). Résultats à vérifier ; essais Firebase réels et UI non réalisés. Production inchangée.


### COLLAB-001 — adaptateur interface
CI 48847099646 success (85 contrôles programmés). fb5cebe crée js/firebase-calendar-ui.js isolé : session, lecture séjours/demandes, confirmation, proposition à tous les participants avec exclusion des demandes déjà en attente, réponse. Choix technique : solliciter tous les participants, un accord suffit ; écritures séquentielles, doublons concurrents possibles. CI et tests spécifiques à compléter. app.js et production inchangés ; identité affichée, raccordement visuel et Sorties restent ouverts.


### COLLAB-001 — tests demandes interface
b84a0cd ajoute six scénarios simulés : tous participants sans doublon, demande existante, accord existant, refus puis nouvelle demande, demandeur déjà participant, maison libre. a1571c3 active ces tests en CI (91 contrôles programmés). Résultats à vérifier. Raccordement visuel et production inchangés.


### COLLAB-001 — écran calendrier candidat
CI 48847633867 success (91 contrôles programmés). Prototype isolé calendrier-famille.html, css/calendrier-famille.css, js/calendrier-famille.js créé (f39459d). Calendrier mensuel, sélection, occupation, demandes, réponses, actualisation. Noms provisoires génériques sauf Moi. Règles production interdisent encore lecture/écriture calendrier : écran non utilisable avec données réelles avant validation et déploiement autorisé. Tests syntaxe, liens, interface Android, session et identité à compléter ; app.js inchangé. Pas de données personnelles intégrées ni Base64 dans nouveaux fichiers.


### COLLAB-001 — intégrité écran candidat
cfaff39 étend CI aux trois fichiers calendrier-famille : syntaxe JS, ressources locales, identifiants DOM statiques, anti-Base64, non-régression des 91 scénarios. Résultat à vérifier. Prochaine étape : autorisation explicite de publier les règles candidates dans Firebase Console, puis essai réel. Aucun changement de règles production effectué.


### Validation écran candidat
CI 48851358528 terminée success : contrôles statiques écran et 91 scénarios programmés. En attente de publication manuelle des règles candidates par Sylvain dans Firebase Console. Aucun déploiement Firestore confirmé ; conserver firestore.rules comme référence de retour arrière.


### 11/12/2026 20:41 — publication Firebase
Sylvain a publié manuellement les règles candidates dans la console ispagnac-famille ; capture montrant disparition du bandeau modifications non publiées et règles candidates actives. Validation visuelle, pas de vérification API indépendante. Premier essai réel de lecture calendrier à effectuer. firestore.rules historique conservé pour retour arrière ; candidat firestore.calendar-proposed.rules référence publiée.


### 11/12/2026 20:44 — premier accès réel
Capture Android du calendrier candidat dans Chrome : « Calendrier familial actualisé », occupation du 11 au 16 décembre inclus. Lecture Firestore et habilitation validées visuellement. PWA installée ouvre encore ancien calendrier local ; accès direct Chrome fonctionnel. Écriture réelle et partage restent à tester. Prévoir nettoyage des séjours de test via console (suppression client interdite).


### 11/12/2026 20:45 — écriture réelle validée
Capture Android : nouveau séjour Moi du 18 au 19 décembre 2026, 18 grisé, 19 libre ; ancien séjour du 11 au 17 toujours présent. Création et relecture réelle validées visuellement. Persistance après fermeture à vérifier, puis partage avec second compte habilité. Nettoyage du séjour test 18–19 via console à prévoir.


### 11/12/2026 — second compte et vérification e-mail
Actualisation réelle des deux séjours validée visuellement. Compte test alias Gmail créé par Sylvain dans Authentication, non encore habilité. Console ne propose pas de vérification directe. Commits 9ac9c33, 278df44, 29e2768 ajoutent envoi vérification, rechargement identité et jeton, boutons connexion. Règles production inchangées. Déploiement Pages et essai réel à vérifier ; habiliter second UID après vérification, nettoyer compte et données de test ensuite. Aucun mot de passe consigné.


### 11/12/2026 21:05 — deuxième membre
Captures utilisateur : connexion e-mail réussie, envoi et validation e-mail, habilitation manuelle active=true dans members, lecture du calendrier avec les mêmes occupations que le compte principal. Validation visuelle ; partage réel à tester du 14 au 16 décembre. Nettoyage du compte et des données de test à prévoir. Aucun changement des règles.


### 11/12/2026 21:08 — demande réelle
Captures Android : second compte détecte le chevauchement du 14 au 16 décembre, propose un partage, puis affiche la demande envoyée En attente. Deux séjours initiaux inchangés. Réception, acceptation et confirmation finale à tester. Libellés génériques et ergonomie de confirmation à améliorer.


### 11/12/2026 21:12 — réception et acceptation réelles
Captures Android : compte principal reçoit la demande du 14 au 16 décembre, puis statut Acceptée après action et disparition des boutons. Réception et réponse validées visuellement. Reste à vérifier la relecture de l'accord et la confirmation finale par le second compte. Nettoyage des données de test toujours à prévoir.


### 11/12/2026 21:13 — scénario réel de partage réussi
Capture Android du second compte : séjour 14–16 décembre affiché Moi, demande envoyée Acceptée, deux séjours initiaux conservés. Parcours nominal à deux comptes validé visuellement de bout en bout. Restent relecture après actualisation, scénario refus, nettoyage des données de test, affichage des prénoms, intégration UI principale et tests multi-participants. Aucun changement applicatif ni des règles dans cette étape.


### 11/12/2026 21:14 — persistance validée
Capture utilisateur après actualisation : trois séjours conservés, demande acceptée conservée. Parcours nominal complet validé visuellement. Prochain test : refus d'une demande distincte du 12 au 13 décembre, puis contrôle de non-création du séjour. Aucun changement de code ni de règles.


### 11/12/2026 21:18 — essais complémentaires
Capture second compte : demandes 14–16 et 12–13 acceptées, séjours correspondants affichés Moi ; demande 15–16 refusée. Transmission du refus validée visuellement, mais période refusée incluse dans un séjour déjà accepté : blocage indépendant après refus reste à vérifier sur 18–19 décembre. Aucun changement de code ni de règles.


### 11/12/2026 — clôture des essais de partage
Sylvain confirme avoir refait le scénario de refus après une erreur de manipulation et valide le résultat. Il demande explicitement de ne pas répéter le test. Clôture de la campagne nominale à deux comptes sur validation utilisateur ; blocage après refus non observé indépendamment par l'assistant. Priorité suivante : intégration du calendrier collaboratif dans l'interface principale, simplicité familiale, prénoms et liaison Sorties. Nettoyage des données de test à prévoir. Aucun changement de code ni de règles.


### UX-FAM-001 — Simplification du parcours familial
Priorité haute — à concevoir et valider. Sylvain juge le prototype technique peu pratique et craint une faible adoption familiale. Propositions non encore validées : session persistante, calendrier avec prénoms, déclaration en deux dates et une action, partage simple, confirmation automatique après accord requis (faisabilité et sécurité à étudier, sans supposer un backend payant). Préserver le moteur validé et les règles de sécurité. Aucun changement applicatif.


### UX-FAM-002 — 11/12/2026 — priorité à la déclaration de présence
Sylvain souligne la rareté des chevauchements, souvent réglés par WhatsApp, et le risque de non-adoption d'un parcours institutionnel. Conserver le moteur testé mais simplifier radicalement l'interface. Proposition à valider : action Je viens sur dates libres ; en cas de chevauchement, afficher les présents, proposer WhatsApp ou demande intégrée, et permettre une déclaration directe si accord déjà obtenu hors portail. Cette dernière option modifie la convention antérieure et nécessite validation explicite avant développement. Ne pas modifier les règles ni le moteur à ce stade. Priorité haute.


### UX-FAM-003 — 11/12/2026 — convention WhatsApp et calendrier validée
Décision utilisateur : WhatsApp demeure le canal naturel de discussion ; calendrier Ispagnac référence des présences confirmées. Autoriser la déclaration immédiate même en chevauchement après case attestant que les membres concernés sont informés et d'accord, sans validation intégrée obligatoire. Dates libres : déclaration simple. Depuis une sélection arrivée/départ, préparer un message WhatsApp personnalisé avec prénom et dates, demandant l'accord familial ; l'utilisateur envoie puis revient confirmer selon réponses. Proposition complémentaire : conserver localement les dates en brouillon, sans bloquer le calendrier ni créer un séjour confirmé ; à valider. WhatsApp ne fournit pas de lecture automatique des réponses via ce parcours. Préserver le moteur de demandes existant comme capacité facultative, sans l'imposer. Adapter code, tests, documentation et sécurité avant intégration ; aucune modification applicative à cette étape. Priorité haute.


### UX-FAM-004 — projets de séjour partagés
Sylvain propose de rendre les projets discutés sur WhatsApp visibles dans le calendrier commun, plutôt que de conserver uniquement un brouillon local. Proposition de conception : état projet partagé non bloquant, couleur ambre distincte du gris confirmé, prénom et dates, création lors de l'action WhatsApp, confirmation ou abandon par son auteur. Ne pas prétendre que le message WhatsApp a été envoyé : ouverture seulement, envoi manuel. Prévoir annulation, coexistence des projets et séjours confirmés, règles Firestore et gestion des projets périmés. À développer après validation des modalités. Aucun changement applicatif ni des règles à ce stade.


### UX-FAM-005 — gestion personnelle et WhatsApp contextuel
Décisions utilisateur : rubrique Mes séjours listant projets et séjours confirmés à venir du membre connecté ; suppression de ses propres périodes uniquement, répercutée dans le calendrier partagé. Recalcul des couleurs selon les autres séjours/projets restants ; aucune date occupée interdite à la sélection. Détection automatique des chevauchements et message WhatsApp personnalisé avec prénoms, dates souhaitées et périodes communes, ton familial, distinction projet/confirmé. Accord externe puis confirmation directe avec case si chevauchement. Propositions complémentaires : confirmation légère avant suppression, formulation plurielle si plusieurs membres. Sécurité Firestore : contrôle propriétaire côté serveur pour suppression, tests refus suppression autrui, persistance et recalcul des chevauchements. Préserver moteur existant, aucune suppression réelle de données ni modification applicative à ce stade. Priorité haute.


### UX-FAM-006 — validation définitive du parcours simplifié
Sylvain valide UX-FAM-003 à 005 et confirme que les demandes de validation internes ne sont plus nécessaires. Retirer ce parcours de l'interface familiale ; conserver le code historique et les tests utiles pour retour arrière, sans imposer leur usage. Firebase reste le référentiel partagé des identités, projets non bloquants et séjours confirmés, avec suppression réservée à l'auteur. WhatsApp assure les discussions et accords. Prochaine étape : adaptation progressive du moteur et des règles, puis intégration graphique et tests ciblés. Aucun changement applicatif effectué par cette inscription.


### MEDIA-FAM — stockage des souvenirs photographiques
À étudier avant développement : Cloud Storage for Firebase exige Blaze depuis février 2026 (documentation officielle https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024). Préserver Spark pour Auth/Firestore ; comparer stockage privé séparé R2/OVH ou Blaze uniquement après accord explicite. Compression locale WebP, proposition 1600 px et 150–300 Ko, fichiers indépendants, métadonnées et références Firestore, accès familial authentifié, suppression par auteur, sauvegarde et export. Aucun service activé, aucun changement de facturation. Priorité à planifier.


### INFRA-OVH-001 — orientation mutualisation multisite
Sylvain privilégie OVH comme hébergeur de référence et envisage une offre permettant environ cinq domaines, notamment Jalberterie et Savignac. Étudier l'offre multisite réelle, domaines distincts et sous-domaines, stockage privé hors racine publique, PHP/API sécurisée avec vérification des jetons Firebase, quotas par application, sauvegardes et isolation. Concevoir ultérieurement un moteur photographique générique (WebP, miniatures, transfert, suppression, export) réutilisable entre projets. Firebase Spark reste référentiel collaboratif ; aucune migration, commande ou modification d'abonnement autorisée à ce stade. Ne pas bloquer le calendrier familial sur ce chantier. À planifier dans le portail maître/développeur.


### DOC-FAM-001 — guide familial illustré
Demande utilisateur : consigner les différents parcours du calendrier et produire une documentation accessible aux personnes peu familiarisées avec l'informatique. Livrables proposés : PDF illustré imprimable et partageable sur WhatsApp, aide intégrée Comment ça marche ?, distincts du dossier technique de maintenance. Couvrir connexion, lecture des couleurs, sélection arrivée/départ, séjour libre, projet en discussion, chevauchement, message WhatsApp contextualisé, accord externe, confirmation, Mes séjours et suppression personnelle, disponibilité recalculée. Captures de la version finale, gros caractères, flèches et pictogrammes, vocabulaire familial, exemples concrets. Actualiser au fil des fonctionnalités et vérifier la concordance avec le produit final. Priorité haute avant livraison familiale. Documentation finale non encore produite ; aucune modification applicative à cette étape.


### UX-FAM-007 — règles candidates et tests
Commit 57f6642 : collection stayProjects séparée, lecture membres actifs, création propriétaire, suppression projet par auteur et séjour confirmé par auteur si début >= aujourd'hui Paris. CI 48872862829 verte pour suite existante. Commit 13bdc55 : 16 assertions supplémentaires (accès, usurpation, dates, suppression, conversion atomique), résultat à vérifier. Aucun déploiement Firebase. Préserver les données existantes ; moteur et UI simplifiés à réaliser. Suppression des séjours déjà commencés non autorisée par cette proposition.


### UX-FAM-008 — moteur simplifié indépendant
CI 48873173103 verte pour règles candidates et 16 assertions ajoutées. Commit fec8baf : js/firebase-family-stays.js, lecture projets/confirmés, filtrage périodes terminées, conflits autres auteurs, création projet, confirmation directe avec accord client si conflit, transaction de conversion vérifiant auteur et dates, annulation propriétaire. Ancien moteur intact. Contrôle anti-Base64 du nouveau fichier effectué ; CI et tests unitaires ciblés à vérifier/ajouter. Limites : accord déclaratif client, concurrence entre lectures et créations possible (convention familiale), double clic création directe/projet à protéger dans UI ; pas de déploiement règles ni intégration UI. Prochaine étape prénoms, messages WhatsApp et interface.


### UX-FAM-009 — messages WhatsApp contextuels
CI 48873389531 verte pour moteur simplifié (suite existante). Commits a42dfd5, 27f5cd0, 9055b33 : js/family-whatsapp.js, 9 assertions et intégration CI. Génération prénom(s), dates, intersection, statut projet/confirmé, repli si prénom inconnu, lien wa.me texte encodé. Tests nouveaux à vérifier. Pas d'envoi automatique ni ciblage groupe. Contrôle anti-images encodées du module effectué ; test Node utilise data:text/javascript uniquement pour importer du code de test, aucune ressource graphique. Prénoms Firestore et interface restent à intégrer. Aucun déploiement Firebase.


### UX-FAM-010 — prénoms familiaux
Commits a6382eb, d7c20a3, 84f1198 : collection familyProfiles/{uid} contenant uniquement firstName, lecture membres actifs vérifiés, écritures administrateur via console uniquement ; module firebase-family-profiles.js et sept assertions sécurité. Ne pas y stocker emails ou autres données privées (lecture du document entier). Les profils réels restent à créer dans Firebase après publication des règles ; prévoir procédure d'inscription/révocation dans dossier technique. CI WhatsApp 48873611732 en cours lors du contrôle ; nouveaux tests profils à vérifier. Interface non modifiée. Choix technique : attribution des prénoms par administrateur, à valider utilisateur.


### UX-FAM-011 — héritage obligatoire du thème graphique
Demande explicite utilisateur : le nouveau calendrier doit suivre le thème choisi dans les paramètres (roue crantée) du portail, y compris après navigation/rechargement. Réutiliser le mécanisme et les variables CSS existants après inspection, sans palette indépendante figée. Préserver la distinction fonctionnelle confirmé/projet/chevauchement/sélection et le contraste dans tous les thèmes. Ajouter contrôle de non-régression pour chaque thème disponible. Structure HTML/CSS créée aux commits 81c7a32 et c7aa07d ; couleurs actuellement fixes à remplacer, JS non raccordé. Priorité haute avant validation mobile. Exigence applicable aux futures pages du portail.


### UX-FAM-012 — identité familiale personnalisée
Demande utilisateur : première appropriation du portail avec prénom ou alias connu de la famille, texte explicatif, choix d'une couleur personnelle dans une palette prédéfinie sans doublons ; réutilisation favoris et calendrier. Remplace le principe d'attribution exclusivement administrateur de UX-FAM-010, sous réserve de concevoir les nouvelles règles. Proposition à valider : 12 couleurs initiales extensibles, réservation atomique par identifiant de couleur dans Firestore (unicité serveur, pas seulement UI), profil associé UID, distinct du thème graphique personnel ; bandes calendaires nominatives pleines pour confirmés, pointillées pour projets, empilement et détail mobile si débordement ; couleur réutilisable dans recommandations, sorties et signalements. Respecter confidentialité des favoris personnels, contraste et identification textuelle sans dépendre uniquement de la couleur. Prévoir modification ultérieure du profil et libération atomique de l'ancienne couleur, révocation, migration des profils existants, tests de concurrence et guide utilisateur. Priorité haute avant livraison. Aucun changement de code ni de règles dans cette étape ; maquette et propositions à valider.


### UX-FAM-013 — calendrier à deux couleurs fonctionnelles
Décision utilisateur : abandon des bandes calendaires aux couleurs personnelles proposées dans UX-FAM-012. Deux couleurs seulement pour les séjours : gris confirmé, ambre en discussion, prénom/alias inscrit sur chaque bande. Dates libres neutres, sélection distincte via contour du thème. Superpositions affichées sans masquer les autres séjours ; détail accessible sur mobile. Couleurs personnelles conservées pour profils, favoris et contributions, pas pour les bandes de séjour. Proposition complémentaire : pointillés pour projets afin de renforcer la distinction sans dépendre uniquement de la couleur. Respecter convention arrivée incluse/départ exclu et héritage du thème UX-FAM-011. Priorité haute, décision ergonomique consignée ; implémentation et tests restent à réaliser.


### UX-FAM-014 — validation utilisateur
Validation explicite de l'ensemble des propositions UX-FAM-011 à 013, notamment bordure pointillée des projets ambre, bandes grises pleines nominatives pour confirmés, identité personnelle prénom/alias et couleur unique hors calendrier, héritage du thème. Statut : conception validée utilisateur ; développement et tests à poursuivre. Priorité haute.


### UX-FAM-015 — profils autonomes et couleurs uniques
Commits 782ef14, f28b7fa, 9c21f21 : règles candidates familyProfiles et familyColors liées par getAfter, palette 12 identifiants, transaction de création/changement avec libération ancienne couleur, lecture profils et réservations, 12 assertions ajoutées. CI précédente 48873761757 verte. Nouveaux tests à vérifier, dont concurrence réelle à compléter. Aucun déploiement Firebase. Interface première connexion et paramètres, révocation administrateur/libération des couleurs, thème et calendrier nominatif restent à réaliser. Contrôle anti-images encodées sur fichiers modifiés effectué. Conserver anciennes pages fonctionnelles.


### UX-FAM-016 — écran profil familial
CI sécurité 48875750756 réussie. Création profil-famille.html, css/profil-famille.css, js/profil-famille.js (c9ea1d5, 6f94743, 9283e39), contrôle des liens/DOM/syntaxe étendu par 25a850d. Écran autonome avec alias, pastilles nommées, couleurs occupées désactivées, récupération profil existant et gestion conflit. Anti-images encodées vérifié sur fichiers créés. Raccord première connexion/paramètres, héritage thème, publication règles et tests navigateur restent à faire ; nouvelle CI à vérifier. Ne pas présenter comme opérationnel en production.


### UX-FAM-017 — héritage graphique
CI profil 48876048106 verte. Inspection appearance.js et style.css : huit thèmes, clé ispagnac.theme, data-palette, variables --bg/--surface/--main/--ink/--border/--on-main. Pages profil et séjours chargent directement ces ressources existantes (c89e495, c2d6ed1), connexion.css utilise variables avec valeurs de secours (01e26f7), calendrier CSS conserve statuts gris/ambre et pointillés (5170603). Pas de duplication des palettes. Vérification navigateur huit thèmes et contrôle intégrité global à faire ; JS séjours, raccord connexion et réglages restent à faire. Ancien calendrier conserve ses valeurs de secours.


### UX-FAM-018 — accès profil depuis connexion et réglages
Commits 2975efe, aad99b4, 4a8626b : lien profil visible après habilitation, détection profil existant et invitation création ou modification, lien identité familiale dans Appearance.settings. Ancien calendrier accessible, pas de redirection obligatoire avant publication règles et finalisation nouveau calendrier. CI étendue connexion/appearance par 285d93e ; résultats à vérifier. Reste raccord automatique final, cache/version PWA, tests navigateur et calendrier nominatif. Aucun changement de règles production.


### UX-FAM-019 — calendrier nominatif assemblé
Commits 9f1c2a3, b341b18, d13f3e6, 0b9e700 : moteur de bandes hebdomadaires et lignes non chevauchantes, sélection arrivée/départ, noms, statuts gris/ambre pointillé, liste familiale et personnelle, création projet, confirmation/conversion et suppression, lien WhatsApp prérempli après enregistrement (clic explicite pour éviter blocage navigateur). Profil obligatoire pour créer. Tests layout 6c49324 et CI f8924e7, résultats à vérifier. Anti-images encodées sur fichiers applicatifs modifiés effectué. Limites : actualisation manuelle, lectures collections entières, concurrence et changement session pendant écriture à auditer, accord externe convention client, pas de test navigateur ni publication règles. Vérifier liens sans href initial, noms longs, contraste huit thèmes, cache PWA et raccord portail avant validation. Ancienne page conservée.


### UX-FAM-020 — audit de robustesse calendrier
CI connexion 48876742146 réussie. Commits 0cef973, 0d3c0f2, 4e8d2a0 : garde de révision session sur actions asynchrones, vérification fraîche des chevauchements personnels avant écriture, accès au nom complet et dates par clic/clavier sur bande. Contrôle anti-images encodées sur modifications applicatives. Les lectures préalables ne garantissent pas l'absence de doublons lors de créations simultanées depuis deux appareils ; à traiter avant validation ou documenter explicitement. CI calendrier 48877068066 et dernières modifications à vérifier. Pas de publication Firebase ni bascule portail ; tests navigateur et huit thèmes à faire.


### UX-FAM-021 — économie lectures et doublons identiques
CI 48877232861 et 48877253474 réussies. Commits f65d5bf et 9c4cb61 : requêtes Firestore filtrées end > date Paris, identifiant déterministe UID+arrivée+départ par collection et transaction création sans écrasement, actualisation au retour au premier plan si dernière lecture >60s, sans polling. Préserve anciens documents. Limites : protège doublons identiques dans même collection via nouveau client, pas chevauchements distincts ni création projet/confirmé simultanée entre collections ; règles historiques restent compatibles. Tests ciblés concurrence et requêtes, CI récente, validation navigateur, publication et bascule restent à faire. Anti-images encodées vérifié sur modifications. Ne pas supprimer historique.


### UX-FAM-022 — feu vert CI avant publication candidate
CI 48877280175, 48877462017, 48877485774 terminées avec succès. Règles candidates firestore.calendar-proposed.rules blob b0bdbfb5d6a97ac303afb75619baff9502966bc7 à publier manuellement dans Firebase ispagnac-famille après sauvegarde des règles actuellement actives. Aucun déploiement effectué. Tester profil et calendrier via pages indépendantes avant bascule principale ; tests concurrence ciblés et validation mobile restent ouverts. Ne pas remplacer par firestore.rules initial.


### UX-FAM-023 — sauvegarde règles production avant publication
Règles intégrales communiquées par utilisateur, archive backups/firestore-before-family-profiles-2026-12-11.rules (commit cf0c9951cb9f9762a29354bd54b5d5cce5d0083a), contenu concordant avec ancienne version. Publication candidate encore à effectuer manuellement ; aucune donnée modifiée.


### UX-FAM-024 — publication Firebase
Publication manuelle par utilisateur le 11/12/2026 vers 22h31, capture montrant disparition du bandeau modifications non publiées, aucune erreur visible. Vérification fonctionnelle production encore à effectuer via profil-famille.html puis sejours-famille.html. Anciennes règles archivées UX-FAM-023. Portail principal non basculé.


### UX-FAM-025 — premier profil en production
Captures utilisateur 11/12/2026 22h36 : profil rouvert affichant Sylvain et Framboise sélectionnée, thème Pierre naturelle cohérent. Persistance observée lors de la réouverture selon parcours utilisateur ; pas de vérification indépendante Firestore ni inter-appareils. Ancienne gestion locale V1.10.36 toujours présente, à remplacer lors de la bascule. Prochain test : calendrier nominatif indépendant.


### UX-FAM-026 — premier affichage calendrier nominatif production
Capture Android utilisateur 11/12/2026 22h39 après accès sejours-famille.html?v=20261211 : séjours existants visibles, Sylvain nommé, bandes grises empilées et réparties sur semaines, légende ambre pointillée, thème Pierre naturelle. Autres profils non résolus affichés Membre de la famille. Nom tronqué sur bande courte ; détail tactile à tester. En-tête trop volumineux à compacter avant intégration. Accès initial avait affiché anciennes interfaces, cause non établie. Création projet, WhatsApp, confirmation et suppression nouvelle UI restent à valider. Aucun changement de code ni données dans cette étape.


### UX-FAM-027 — ergonomie confirmation directe validée
Utilisateur valide proposition : un seul intitulé Confirmer mon séjour, confirmation directe depuis Mes séjours, dialogue accord si chevauchement, corbeille compacte et confirmation suppression, pas de prénom répété. Capture production 22h41-42 confirme projet Sylvain 20–24 décembre, bandes ambre sur deux semaines et liste personnelle. Commits b72cd29, 9680682, fdaf465 : confirmation directe, cartes compactes, en-tête réduit, version ressources v2. Anti-images encodées vérifié, icône existante alert-trash.svg. CI et test mobile à vérifier, projet existant à conserver pour essai. Aucun changement de règles ni bascule portail. Revoir accord si nouveaux conflits entre deux lectures, et ergonomie globale après essai.


### UX-FAM-028 — contrôle ressources versionnées
CI confirmation directe 48882275190 réussie ; CI 48882306998 et 48882317549 échouées, contrôle de chemin incompatible avec suffixe ?v=2 identifié dans workflow. Correctifs 267f7f3 puis b0fbc35 (regex Python corrigée), vérification des références dynamiques images ajoutée, existence alert-trash.svg vérifiée. CI finale à confirmer. Test mobile confirmation directe du projet 20–24 décembre et suppression restent ouverts. Aucun changement de données ou règles.


### UX-FAM-029 — validation visuelle confirmation
CI 48882569408 réussie. Capture Android 22h52 : séjour Sylvain 20–24 décembre confirmé, une seule entrée visible dans chaque liste, cartes personnelles compactes et corbeilles affichées. Conversion observée par comparaison avec capture projet précédente ; nombre de clics non observé. Suppression du séjour test et vérification calendrier restant à effectuer. Aucun changement applicatif ni données effectué par assistant.


### UX-FAM-030 — dialogues intégrés
Utilisateur demande suppression du nom de domaine dans confirmation. Remplacement confirm() natif par dialog HTML accessible, dates pour suppression, noms pour accord, boutons Annuler/Confirmer ou Supprimer, thème hérité. Commit JS 7349f41, CSS et ressources v4. Contrôle anti-images encodées effectué ; CI et validation mobile en attente. Capture précédente montre dialogue natif et séjour 20–24 absent de liste visible, suppression exacte non confirmée ; ne pas supprimer autres séjours sans accord.


### UX-FAM-031 — priorité ergonomie calendrier compact
Utilisateur valide fenêtre personnalisée sur Android (capture 22h57), CI 48883877579 réussie. Demande de remplacer bandes sous dates par cellules teintées avec noms intégrés, réduire hauteur calendrier et rendre visibles les deux entêtes déroulantes Qui sera à la maison ? et Mes séjours. Proposition : grille fixe, gris confirmé, ambre pointillé projet, indicateur nombre si plusieurs personnes, détail tactile, actions de sélection seulement lorsque pertinentes, accordéons avec compteurs. Priorité haute avant bascule. Maquette proposée, implémentation et validation à faire. Aucun changement de données.


### UX-FAM-032 — grille compacte approuvée et implémentée
Utilisateur valide maquette. Commits a7c886b, 0a25262, f64420e : cellules 44px avec prénom ou nombre de personnes distinctes, gris confirmé, ambre pointillé projet, mixte dégradé et pointillé, détail au toucher (sélection simultanée), actions contextuelles, deux accordéons fermés avec compteurs, ressources v5. Ancien moteur de bandes conservé pour retour arrière. Contrôle absence images encodées effectué ; CI et validation mobile à vérifier, détail tactile et lisibilité des noms longs à contrôler. Aucune modification Firebase ni bascule principale.


### UX-FAM-033 — fusion visuelle des cellules
Utilisateur valide principe après capture V5 compacte (CI 48884965878 réussie). JS 7c1e06f : fusion par semaine uniquement lorsque occupants et statuts identiques, pour ne pas masquer les chevauchements partiels ; libellé centré sur groupe, boutons dates indépendants. CSS jointures et ressources v6. Aucun changement Firebase. Contrôle anti-images encodées effectué ; CI et validation mobile à vérifier, notamment bordures mixtes et noms longs. Ancienne version récupérable par historique Git.


### UX-FAM-034 — observation mobile V6
Capture Android 23h09 : cellules fusionnées 14–15 décembre (deux occupants) et 23–26 décembre (projet Sylvain, départ présumé 27), bordure ambre et prénom centré, accordéon ouvert. Rendu visuel constaté, sélection individuelle et envoi WhatsApp non encore validés. Optimisation future : message de succès temporaire, accès WhatsApp compact et libellés des profils manquants. Aucun changement applicatif ni données.


### UX-FAM-035 — WhatsApp validé utilisateur
Sylvain confirme avoir déjà testé WhatsApp avec succès. Ne pas répéter ce test. CI V6 48885733777 réussie. Prochaines étapes : notification compacte, bouton WhatsApp, intégration au portail principal après contrôles. Aucun changement de code ni de données dans cette étape.


### UX-FAM-036 — optimisations V7 réalisées
Notifications succès fixes 4 secondes (projet, confirmation, suppression), erreurs persistantes, bouton WhatsApp compact vert et SVG séparé. Commits 6e1817c, cf39888, c0c0f7f, ec219b7. Ressources v7, absence images encodées contrôlée avant commits. CI et rendu mobile à vérifier. Aucune modification Firebase ni du texte WhatsApp déjà validé. Intégration portail principal encore à faire.


### UX-FAM-037 — diagnostic version publiée
CI V7 48886620867 réussie. Utilisateur ne constate pas les optimisations malgré URL renouvelée. Cause non établie. Vérification source main : toast et bouton présents, SW réseau prioritaire. Commit e73f45c ajoute version visible V7.1 et suffixes ressources correspondants. Attendre CI et déploiement, vérifier version affichée avant autre changement. Aucun changement de données.


### DEV-002 — méthode validée : portail unique
Abandon de la V8 autonome. Pendant le prototypage, développer directement dans le portail principal sur main, sans branche ni module de test parallèle sauf risque technique avéré et accord préalable de Sylvain. Préserver les commits fonctionnels comme points de restauration. Contrôles automatisés et tests utilisateur ciblés, sans répéter les validations inchangées. Priorité : intégrer le calendrier Firebase V7.1, puis corriger les pop-ups et la sélection dans le portail, relier profils, accueil et Sorties. Intégration non encore réalisée.


### CAL-INT-001 — première intégration directe
Navigation Calendrier du portail principal redirigée vers le calendrier Firebase existant (commit 0a0cde3), cache JS index v1136. Pas de branche ni V8 autonome. Ancien moteur local conservé pour retour arrière ; accueil et Sorties encore locaux, à traiter. Pop-ups et nouvelle sélection à réaliser ensuite. Contrôles images encodées sur fichiers modifiés réussis ; CI et navigation réelle à vérifier.


### CAL-INT-002 — quatre corrections ergonomiques réalisées sur main
Pop-ups persistantes avec dates, lien WhatsApp dans la fenêtre, suppression du lien résiduel, état de sélection explicite et bouton Prévoir un nouveau séjour. Commits b2f7482, 27a114c, c3440f1. Ressources v1138. Aucun changement Firebase, aucune branche. Contrôle anti-images encodées sur fichiers modifiés réussi. CI et validation mobile restent à vérifier. Accueil et Sorties encore locaux.


### CAL-INT-002 — contrôle de reprise du 12 décembre 2026
CI 48937216228 terminée avec succès sur c3440f1 ; dernier main observé 508e06be50b351721571cefff86196b0bae8be66, publication Pages 48937710423 réussie. Validation mobile des quatre nouveautés encore attendue, depuis le portail principal uniquement. Ne pas répéter les tests fonctionnels antérieurs. Après validation, raccord profil aux réglages, puis accueil et Sorties Firebase. Aucun changement applicatif ni de données à ce jalon.


### CAL-INT-003 — 12 décembre 2026 — priorité haute
CAL-INT-002 : quatre corrections validées explicitement par Sylvain sur smartphone. CAL-INT-003 : lien vers profil-famille.html dans Réglages · Mon profil, retrait des champs simulés prénom/rôle de cette rubrique, conservation des préférences locales accueil et WhatsApp et des données existantes. Commits 868ad62, 98a1c06, 67dd786 ; version V1.10.39, cache 1139. Lien cible existant et contrôle anti-images encodées sur app.js/index.html réussis. CI globale et publication finale à vérifier ; test mobile ciblé en attente. Lien redondant dans Apparence conservé ; gestion des membres simulée et identité locale des autres modules non migrées. Aucun changement Firebase. Prochaines étapes : vérifier CI, tester accès et retour profil, synchroniser accueil puis Sorties. DEV-002 respecté.


### CAL-INT-004 — priorité haute — ergonomie calendrier
Retour smartphone : message Connexion et trois boutons redondants sous calendrier. Actions déplacées dans dialogue ouvert après sélection valide, dates rappelées, annulation et retour Android via cancel, fermeture avant notification de succès. Message initial différé 1500 ms, erreurs et authentification conservées. Ressources v1140. Aucun changement Firebase. CI et validation mobile à vérifier ; reprise accueil et Sorties reportée jusqu'à finalisation calendrier. CAL-INT-003 validation mobile encore attendue.


### CAL-INT-005 — priorité haute — distinction option et confirmation
Demande Sylvain : WhatsApp en premier, dissocier option et confirmation définitive. HTML 52152d5 et CSS 58c1097 : deux blocs explicatifs, WhatsApp vert en premier, confirmation distincte, accord dans bloc confirmation, ressources v1141. Moteur existant inchangé, confirmation directe dates libres conservée. Contrôle anti-images encodées fichiers modifiés réussi. CI, Pages et validation mobile à vérifier. CAL-INT-004 et 005 à valider ensemble avant accueil/Sorties.


### CAL-INT-006 — intégration native du calendrier — priorité haute
Retour utilisateur : rupture visuelle et lien Retour au portail avant chargement. Calendrier monté dans un panneau persistant du portail principal, navigation interne et historique conservés, moteur Firebase existant initialisé une fois au démarrage, rafraîchissement à ouverture si données >60 s, CSS isolée, lien retour autonome retiré du panneau. Ancienne page conservée comme secours, pas de nouvelle page de test. Version V1.10.42, ressources 1142. Contrôle anti-images encodées effectué ; CI, publication et test mobile à vérifier. Aucune modification des règles ou données Firebase. Accueil et Sorties restent à synchroniser.


### CAL-INT-007 — priorité haute — finition ergonomique
CAL-INT-006 validé par Sylvain sur smartphone : fluidité et intégration native. V1.10.43 : instruction de sélection reformulée, dialogue différé de 1000 ms après départ, temporisation annulée si sélection modifiée ou navigation hors calendrier, légende espacée avec séparateur. Firebase inchangé. CI et validation mobile ciblée à vérifier. Splash non bloquant conservé.


### CAL-INT-008 — vocabulaire familial — priorité normale
Validation Sylvain : Confirmé / Souhaité / Libre, Exprimer un souhait de séjour, notification Ton souhait de séjour est enregistré !. Libellés calendrier principal et secours harmonisés, statuts internes Firebase inchangés. V1.10.44, ressources 1144. Contrôle anti-images encodées sur HTML/JS réussi. CI, publication et validation mobile à vérifier avec CAL-INT-007.


### CAL-INT-009 — gestion du cycle de vie des séjours — priorité haute — à réaliser
Demande utilisateur : confirmation de suppression avec choix informer le groupe WhatsApp (message préparé) ou non ; modification des dates depuis Mes séjours, sélection calendrier, récapitulatif anciennes/nouvelles dates, confirmation avec ou sans WhatsApp. Préserver le séjour initial jusqu'à validation effective, vérifier conflits et accords sur nouvelles dates, conserver les autres séjours partagés, ne pas annoncer un changement avant réussite Firebase. WhatsApp facultatif, envoi manuel. Proposition ergonomique présentée ; développement et tests non réalisés. Nettoyage des données de test demandé séparément, réalisation non confirmée.


### CAL-INT-009 — complément métier validé par Sylvain
Modification d'un séjour confirmé : si nouvel intervalle entièrement inclus dans l'ancien, conserver confirmé, sans nouvel accord, notification WhatsApp facultative. Si nouvelles dates hors intervalle initial (extension ou déplacement), proposer souhait de modification avec message WhatsApp préparé, ou confirmation si groupe déjà informé et accords nécessaires obtenus ; respecter les contrôles de chevauchement existants. Préserver les droits sur dates initialement confirmées pendant la concertation (modalité technique à arrêter), ne pas dégrader automatiquement un séjour confirmé avant accord. Un séjour souhaité reste souhaité sauf confirmation explicite. Développement et tests à réaliser.


### CAL-INT-010 — 12 décembre 2026 — sélection bidirectionnelle
Priorité haute, développement réalisé sur main V1.10.45 : deux dates distinctes dans tout ordre, tri chronologique automatique, messages neutres, bouton nouveau séjour conservé, délai 1 s inchangé. Commits ab01e5e, 7863757, 8d56a18. Contrôle logique ciblé des deux ordres et anti-Base64 des trois fichiers réussi ; CI, publication et validation smartphone à vérifier. CAL-INT-009 modification/suppression et WhatsApp restent à développer. Nouvelles règles Firebase fournies par Sylvain et publication apparente sur capture, tests non réalisés ; ne pas ouvrir le JSON problématique. Reprise : vérifier CI et Pages, tester sélection inverse entre mois sur portail principal, puis CAL-INT-009. Aucun changement Firebase lors de CAL-INT-010.


### CAL-INT-011 — V1.10.46 — 12 décembre 2026
Priorité haute. Visuel validé par Sylvain : demi-case arrivée et départ, deux couleurs si succession, couleurs profils, souhaits atténués et bordure pointillée. Développement réalisé main (67fb65a,155d685,7a188df). Chevauchements et Firebase inchangés ; JSON interdit non consulté. Contrôle logique des demi-journées et anti-Base64 fichiers modifiés réalisé. CI, intégrité globale, rendu smartphone, publication Pages et non-régression à vérifier. Reprise : tester V1.10.46 (arrivée, départ, succession, partage, souhait, sélection inverse), puis CAL-INT-009. Aucun changement de données Firebase.


### CAL-INT-012 — V1.10.47 — 12 décembre 2026
Priorité normale. Suppression du bandeau titre et pictogramme Les séjours à Ispagnac, libellé accessible conservé, mois et commandes inchangés. Commit d1c86e3. Contrôle anti-Base64 du fichier modifié réussi. Déploiement, CI et validation mobile à vérifier. Reprise : vérifier CAL-INT-010 à 012 sur portail principal puis CAL-INT-009. Firebase inchangé, JSON problématique non consulté.


### EXP-013 — V1.10.48 — 12 décembre 2026
Priorité normale. Explorer : bouton + accessible après Catégories, grille compacte cinq colonnes, suppression du bouton legacy Gérer les lieux et le repère maison du portail (ancienne page et données préservées). Formulaire ajout existant inchangé, agenda exclu. Commits 1f89bba,529c0d8,1100001,ce379d7,4773018. Contrôle anti-Base64 fichiers modifiés réussi. CI, intégrité globale, publication et test mobile à vérifier, notamment largeur catégorie et ajout de lieu. Reprise : vérifier EXP-013 et CAL-INT-010 à 012 sur portail puis CAL-INT-009. Firebase inchangé, JSON problématique non consulté.


### CAL-INT-013 — V1.10.49 — 12 décembre 2026
Priorité normale. Visuel validé : capsules horizontales de milieu de jour à milieu de jour, dates au-dessus, prénoms intégrés, contraste automatique, souhaits atténués et pointillés, séjours simultanés sur voies distinctes. Remplace diagonales CAL-INT-011. Commits 0f2f980,62a1dca,469c571. Anti-Base64 fichiers modifiés réussi ; rendu mobile, CI, intégrité globale et non-régression à vérifier, notamment semaines/mois et chevauchements multiples. Firebase inchangé, JSON problématique non consulté. Reprise : vérifier V1.10.49 et EXP-013 puis CAL-INT-009.


### MAISON-001 — V1.10.50 — 12 décembre 2026
Priorité haute. Conception validée : archivage documentaire et registre facultatif sans dette, répartition/cagnotte soumises à décision familiale. Interface locale existante réutilisée, deux accès Vie de la maison, avertissement explicite stockage local, anciennes contributions préservées mais masquées. Commits aca3ca2,a220366. Anti-Base64 fichiers modifiés réussi. CI, rendu mobile, non-régression et publication à vérifier. MAISON-002 à faire : stockage documentaire privé partagé, quotas/coûts, sauvegarde/export, authentification membres, règles Firestore et stockage, migration locale explicite, recherche/catégories, lien équipement/garantie, mode registre désactivable. MAISON-003 différé : répartition et remboursements uniquement après décision famille. Aucun document réel dans GitHub. Firebase inchangé, JSON problématique non consulté. Reprise : vérifier V1.10.50 et versions calendrier, terminer CAL-INT-009, puis étudier stockage MAISON-002 avant activation familiale.


### CAL-INT-014 — V1.10.51 — 12 décembre 2026
Priorité normale. Visuel pleine hauteur validé par Sylvain ; capsules arrondies, numéros contrastés et décalés aux extrémités, prénom en bas. Semaines avec chevauchements multiples : conservation des bandes basses pour lisibilité (choix technique à valider). Commits ec5e0e4,4ecb932,8db6bad. Anti-Base64 fichiers modifiés réussi. CI, intégrité globale, publication, rendu smartphone et non-régression à vérifier. Firebase inchangé, JSON problématique non consulté. Reprise : vérifier V1.10.51, CAL-INT-009 et MAISON-002.


### CAL-INT-015 — V1.10.52 — 12 décembre 2026
Priorité normale. Chevauchements localisés par intervalles, pleine hauteur hors partage, contours SVG calculés arrondis, un prénom par séjour et ligne dans la section la plus spacieuse. SVG natif sans ressource encodée. Commits 6738953,98d6461,ae5ae35. Contrôle logique des intervalles 1/2/3/1 et anti-Base64 fichiers modifiés réussi. Rendu mobile, contraste aux transitions, lisibilité des prénoms courts, CI, intégrité globale et non-régression à vérifier. Firebase inchangé, JSON problématique non consulté. Reprise : tester V1.10.52 puis CAL-INT-009 et MAISON-002.


### MSG-001 — V1.10.53 — 12 décembre 2026
Priorité haute. Convention permanente : aucune boîte native alert/confirm/prompt dans le portail, utiliser portalNotice/portalConfirm/portalPrompt asynchrones. Composant partagé dans js/help.js, styles css/style.css, migration app.js, appearance.js, startup.js. Audit statique des huit scripts locaux directement chargés par index.html et de index.html : aucun appel natif détecté. Anti-Base64 fichiers modifiés réussi. Calendrier conserve ses dialogues internes existants ; mutualisation de ceux-ci et audit des pages satellites à vérifier (MSG-002). Vérifier syntaxe JS, CI, déploiement, annulation et confirmation des suppressions, saisies, huit thèmes, non-régression et smartphone. Firebase inchangé, JSON problématique non consulté. Reprise : vérifier V1.10.53, MSG-002, CAL-INT-009 et MAISON-002.


### EXP-014 — Favoris collaboratifs — 12 décembre 2026
Priorité haute, décision utilisateur validée : un clic cœur = favori personnel automatiquement partagé avec la famille ; abandon de la distinction privé/partagé. Raccordement Firestore par UID et identifiant stable du lieu, récupération non destructive des favoris locaux existants après identification du propriétaire, retrait individuel, dédoublonnage, filtre par membre. Classement collectif décroissant par nombre de membres distincts confirmé dans son principe ; Top 5/10/20/Tous, libellé Les incontournables de la famille, trophée et filtres par catégorie proposés, ergonomie à valider. Favoris événementiels restent dans Sorties. Audit réel : prototype-tourisme-v92/app.js familyRecords lit uniquement ispagnac.places local ; favoris touristiques locaux séparés. Développement non commencé ; vérifier règles Firestore sans ouvrir le JSON problématique, préserver calendrier et données. Tests multi-comptes, migration, retrait, égalités, hors ligne, anti-Base64, intégrité et non-régression requis.


### EXP-014-A — étape 1
Service isolé js/firebase-family-favorites.js créé (e73038c), non chargé par le portail : contrôle membre, clé déterministe SHA-256 UID/lieu, instantané minimal, lecture/écriture/retrait et classement dédoublonné. Anti-Base64 contrôlé. Aucun accès Firestore exécuté, règles serveur familyFavorites à définir et vérifier avant activation, tests syntaxe et intégration à réaliser. Ne pas ouvrir le JSON problématique. Préserver favoris locaux, calendrier et version V1.10.53. Prochaine étape : obtenir les règles actuelles depuis la console utilisateur, préparer autorisations restrictives, puis raccordement Explorer et migration explicite des favoris locaux.


### EXP-014 — V1.10.54
Utilisateur a publié règles familyFavorites (capture notification verte). Raccordement Explorer Ispagnac uniquement, hors agenda, via auth existante et service Firebase ; cœurs écrivent puis relisent, source familiale fusionne instantanés et fiches disponibles. Commits c6886eb,59d5b97,4a51e3f,2887a8b. Contrôle anti-Base64 fichiers modifiés réussi. Migration anciens favoris non réalisée, stockage local intact mais anciens cœurs non affichés après connexion ; priorité suivante migration avec attribution explicite. Classement UI, couleurs, filtres membres, actualisation entre appareils, identifiants manuels stables, sécurité unicité serveur, tests syntaxe/CI/mobile/Firestore/non-régression et déploiement restent à vérifier. Version précédente V1.10.53. Ne pas ouvrir JSON règles. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1154


### EXP-014-B — V1.10.55
Migration explicite des anciens favoris : bouton avec compteur, confirmation prénom du profil Firebase, recherche dans tous segments du territoire, exclusion événements, écritures séquentielles, relecture serveur, archivage local par UID avant retrait des seuls identifiants confirmés du stock à migrer. Non retrouvés conservés. Commits 9729897,5bfece4,30ae5f8,8c078f0. Anti-Base64 fichiers modifiés réussi. Déploiement, syntaxe, tests réels migration et non-régression non vérifiés ; attention ancien stock commun agenda/tourisme, événements laissés localement. Classement UI et filtres/couleurs restent à réaliser. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1155


### EXP-014-E — V1.10.56
Marqueurs favoris individuels couleur profil, collectifs rouge avec compteur, cœur blanc, noms dans infobulle et liste/mosaïque. Lecture profils Firebase réutilisée. Commits 59da549,cc58129,59cfc2e,ff4c18d,82f5e77. Anti-Base64 fichiers modifiés réussi. Clusters existants conservés, rendu smartphone et contraste, syntaxe, déploiement, intégrité et non-régression non vérifiés. Fiches détaillées compteur, filtres membres, classement et synchronisation inter-appareils restent à réaliser. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1156


### EXP-014-D/F — V1.10.57
Filtres membre par UID et prénom, tous profils, trophée classement Top 5/10/20/Tous, tri voix distinctes décroissant puis ordre alphabétique, combinaison catégories/rayon/recherche/membre, même sélection carte/mosaïque/liste. Commits efc5d59,eeceb4f,9d601d3,ec68826,fc1780a. Anti-Base64 fichiers modifiés réussi. Égalités départagées alphabétiquement au seuil. Synchronisation temps réel, fiche détaillée, stabilité lieux manuels, unicité serveur, tests syntaxe/CI/Firebase/mobile/non-régression et déploiement restent à vérifier. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1157


### EXP-014 — V1.10.58
Abonnement Firestore onSnapshot aux favoris confirmés serveur, arrêt au changement de compte/pagehide, rechargement restauration bfcache. Actualise carte/liste/mosaïque et classement en préservant filtres lors des notifications distantes. Commits 66f8ae0,f7de485 et cache V1.10.58. Anti-Base64 fichiers modifiés réussi. Tests réels deux comptes, syntaxe, CI, déploiement, non-régression non vérifiés. Profils non abonnés en temps réel ; fiches détaillées, identifiants manuels, unicité serveur, gestion hors ligne et audit intégral restent à faire. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1158


### EXP-014 — V1.10.59
Fiches détaillées : panneau cœur personnel et compteur/noms famille, actualisé par render et notifications distantes ; disponible aussi pour instantanés familiaux et échec de chargement fiche. Agenda conserve ancien bouton. Commits 0b3cbf7,e08a82c,d2cbada,a37f1be,8c4c0a4. Anti-Base64 fichiers modifiés réussi. Tests syntaxe, navigateur, liens ressources, Firebase, CI, déploiement et non-régression non vérifiés. Identifiants manuels stables, partage des lieux manuels, unicité serveur, hors ligne et audit intégral restent à faire. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1159


### EXP-014 — V1.10.60
UUID familyId persistant pour lieux manuels locaux anciens et nouveaux ; nouvelle création Explorer écrit un favori initial Firebase avec snapshot minimal avant stockage local. Commit f0038cb et cache V1.10.60. Anti-Base64 fichiers modifiés réussi. Limites : anciens lieux non importés automatiquement, anciens identifiants family:index non remappés, notes restent locales, lieu partagé disparaît pour autres appareils si dernier favori retiré, risque doublon si écriture distante réussie puis stockage local échoue. Priorité : collection dédiée familyPlaces avec règles, migration explicite et idempotence, notes partagées, audit des autres chemins de création. Tests syntaxe/CI/Firebase/mobile/non-régression et déploiement non vérifiés. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1160


### EXP-014 — familyPlaces étape 1
Service indépendant js/firebase-family-places.js créé commit f3f54b7 : UUID, création transactionnelle idempotente, lecture serveur, abonnement temps réel, note initiale, coordonnées facultatives. Anti-Base64 réussi. Pas encore chargé par Explorer, version portail inchangée V1.10.60. Blocage : publier règles familyPlaces (lecture member(), création propriétaire authentifié et validation champs, modification/suppression interdites initialement). Ne pas ouvrir JSON règles. Puis intégrer service, migration explicite, tests et audit. Aucun test runtime/CI effectué.


### EXP-014 — V1.10.61
Raccordement familyPlaces à Explorer : abonnement séparé, fusion par UUID, note initiale partagée, création indépendante suivie du favori initial, UUID conservé pendant nouvelle tentative du formulaire. Règles présumées publiées après confirmation utilisateur de poursuivre ; capture ne montre pas bloc final. Commit c30235e et cache V1.10.61. Anti-Base64 fichiers modifiés réussi. Migration anciens lieux et favoris manuels, gestion des doublons inter-appareils, échec partiel création/favori, droits édition/suppression, commentaires multiples, tests syntaxe/CI/Firebase/mobile/non-régression et déploiement restent à traiter. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1161


### EXP-014 — V1.10.62
Migration volontaire anciens lieux depuis Explorer famille, confirmation profil, UUID conservé, originaux locaux non supprimés, commentaire du profil courant uniquement, exclusion prudente noms identiques distants. Commit ba0f1a2 et cache V1.10.62. Anti-Base64 fichiers modifiés réussi. Limites : noms identiques à réconcilier manuellement, notes autres membres et anciens favoris non migrés, doublons simultanés possibles, audit et tests runtime/CI/Firebase/mobile/non-régression/déploiement non effectués. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1162


### EXP-014 — Décision utilisateur : migration temporaire
Sylvain seul testeur avant diffusion familiale. Utiliser les outils existants de récupération des favoris et lieux locaux pour son transfert ponctuel, sans développer de moteur de migration générique supplémentaire. Après confirmation utilisateur du transfert et vérification Firebase, retirer les commandes et le code de migration devenus inutiles, préserver sauvegardes locales et historique Git. Priorité haute, statut à faire après validation du transfert. Version applicative inchangée V1.10.62.


### EXP-014 — V1.10.63 — migration temporaire terminée
Utilisateur confirme récupération de tous ses anciens favoris et lieux sous Sylvain. Retrait des deux boutons et fonctions de migration, sans suppression de données locales ou Firebase. Commit da684b4 et cache V1.10.63. Contrôle statique absence des symboles migration et anti-Base64 réussi. Validation utilisateur du transfert, pas de vérification indépendante Firebase. Tests syntaxe/CI/mobile/non-régression et déploiement restent à vérifier. Prochaine priorité audit moteur Explorer. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1163


### EXP-014 — V1.10.64 audit étape 1
Vérifié exports palette, readFamilyProfiles, checkMembership booléen, handlers cœur carte/liste et arrêt abonnements pagehide. Correction absence de repli favoris locaux en mode collaboratif, effacement affichage session précédente, préservation filtres lors refresh, invalidation favoris sur erreur abonnement. Commit af04ec0 et cache V1.10.64. Anti-Base64 fichiers modifiés réussi. Audit restant : lieux locaux résiduels et notes, erreurs abonnement lieux, concurrence auth, tests syntaxe/ressources/CI/Firebase/mobile/non-régression et déploiement. Aucun test runtime effectué. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1164


### EXP-014 — V1.10.65 audit étape 2
Firebase source unique des lieux en mode collaboratif, sauvegardes locales intactes, contrôle doublons sur lieux distants, invalidation lieux sur erreur abonnement, lieux indépendants des favoris, message échec partiel création/favori et UUID réutilisé. Commit 1491f4c et cache V1.10.65. Anti-Base64 fichiers modifiés réussi. Limites : doublons simultanés possibles, reconnexion automatique après erreur terminale et concurrence session à auditer, tests syntaxe/ressources/CI/Firebase/mobile/non-régression/déploiement non effectués. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1165


### EXP-014 — V1.10.66 audit étape 3
Génération session pour invalider lectures/abonnements obsolètes, arrêt abonnements et temporisation pagehide, reprise bornée 5 tentatives 2/4/8/16/30 secondes hors permission-denied/unauthenticated, protection toggle favori. Commit ea8555d et cache V1.10.66. Anti-Base64 fichiers modifiés réussi. Limites : création lieu à auditer pour génération session, reprise après épuisement par rechargement, tests syntaxe/ressources/CI/Firebase/mobile/non-régression/déploiement non effectués. Prochaine priorité tests réels avant nouveaux modules. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1166


### EXP-015 — Haute — V1.10.67 — correction à valider
Test utilisateur V1.10.66 : catégories DATAtourisme normales mais résultats semblant limités aux coins familiaux. Cause exacte non reproduite. Correction défensive : source explicite au rendu, réinitialisation recherche/catégorie/classement membre et cadrage carte au changement de source, exclusion filtre favoris en mode famille. Commit 98954e3. Anti-Base64 fichiers modifiés réussi. Tests navigateur, déploiement et non-régression à vérifier. Aucun changement Firebase. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1167


### EXP-015 — Retour utilisateur
Anomalie de filtrage suspectée non confirmée lors des essais utilisateur ; comportement apparemment normal. V1.10.67 conservée, aucun nouveau changement applicatif. Clôture du signalement sous réserve de réapparition ; protocole complet de validation Explorer toujours en cours. Ne pas considérer la non-régression globale comme validée.


### EXP-016 — Priorité normale — À valider
Demande utilisateur : tri Mosaïque/Liste pour DATAtourisme et Nos petits coins de paradis, pictogramme compact sur ligne existante. Proposition : distance croissante/décroissante, A-Z/Z-A, favoris personnels en premier, recommandations familiales décroissantes. Préserver filtres, choix indépendant par source, lieux sans coordonnées en fin, tri avant pagination, aucun effet sur Carte. Ergonomie et valeurs par défaut à valider. Aucun développement effectué.


### EXP-014 — Validation utilisateur 8/8
Protocole transmis sous référence V1.10.66 : ouverture Explorer, anciens favoris Sylvain, ajout favori DATAtourisme, apparition coins de paradis, retrait favori, création lieu avec commentaire, conservation lieu après retrait cœur, persistance après fermeture/réouverture : tous réussis selon utilisateur. Version exacte effectivement chargée non vérifiée indépendamment (V1.10.67 disponible). Validation mono-utilisateur, pas de certification multi-compte, reconnexion ou non-régression globale. EXP-016 tri compact reste en attente de validation de la proposition. Aucun changement applicatif.


### EXP-017 — V1.10.68 — correction à valider
Capture utilisateur V1.10.67 : Le petit pont, fiche familiale mosaïque déformée. Cause identifiée CSS dernier bouton traité comme cœur alors que fiche familiale ne contient que bouton nom. Sélecteurs explicites .name/.star, zone sans photo 4:3. Commits 6631122 et c31c235. Anti-Base64 fichiers modifiés réussi. Validation navigateur/mobile et déploiement à vérifier. EXP-016 tri toujours en attente. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1168


### PROF-001 — Photo de profil membre — Priorité normale — À concevoir
Idée utilisateur : photo de profil facultative pour tous les membres. Proposition : import galerie/appareil photo, recadrage carré, compression, avatar rond, initiale de secours, modification/suppression par propriétaire, accès réservé membres actifs. Réutilisation dans gestion membres, détails séjours, recommandations, commentaires, livre d'or et signalements ; conserver couleurs carte/calendrier. Stockage binaire privé séparé du code et des métadonnées, sans Base64 ni Data URI ; étudier solution compatible Firebase Spark et coûts avant choix, pas de photos dans GitHub public. Mutualiser avec futur stockage médias privés. Aucun développement effectué.


### EXP-016 — V1.10.69 — intégré, validation mobile attendue
Six tris Mosaïque/Liste, pictogramme SVG séparé dans quick-search, choix local par territoire/source, défaut distance DATAtourisme et A-Z famille, tri avant pagination, coordonnées absentes en fin, popularité par membres distincts. Carte et Agenda inchangés. Top famille sélectionné avant tri. Commits c27b197/bde70b5/d958561. Tests isolés comparateur et contrôle anti-Base64 fichiers modifiés ; navigateur, déploiement, largeur mobile et non-régression globale à vérifier. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1169


### CAL-INT-016 — V1.10.70 — intégré, validation attendue
Capture V1.10.67 : prénom trop bas, angles trop peu arrondis, légende incohérente. Rayon SVG 10→25 unités borné par demi-segment, prénom remonté 12→24% max borné par demi-hauteur, souhait fond 35% et contour pointillé couleur membre, légende couleur membre connecté. Aucun changement métier/Firebase. Commits b201e65 et 766426b. Contrôle anti-Base64 JS/index réussi, tests visuels et chevauchements, intégrité globale et déploiement non vérifiés. Lien https://didoun31770-ui.github.io/ispagnac-demo/?v=1170


### CAL-INT-017 — V1.10.71 — convention impérative réaffirmée
Utilisateur rappelle UX-FAM-013 : gris #d4d4d4 confirmé, ambre #f2d59b souhaité contour #9b7028 pointillé, libre neutre, prénom identifie occupant. Aucune couleur personnelle dans calendrier, même avec nombreux membres. Cette décision prévaut sur CAL-INT-016 et toute mention contradictoire CAL-INT-012. Arrondis et prénom remonté conservés. Commits c4979a0/7d19e98. Anti-Base64 fichiers modifiés réussi. Aucun changement Firebase. Validation visuelle, chevauchements, intégrité globale et déploiement à vérifier. https://didoun31770-ui.github.io/ispagnac-demo/?v=1171


### EXP-016-B — V1.10.72 — correction ergonomique
Capture utilisateur V1.10.70 : tri sur seconde ligne, grille CSS fixe à cinq colonnes. Correction explorer.css : flex sans retour, catégorie flexible avec ellipse, boutons 34px, rayon max 76px, éléments masqués hors flux. Commit a645256. Cache CSS 6, iframe 1015, portail 1172. Anti-Base64 fichiers modifiés réussi. Rendu smartphone, intégrité globale et déploiement à vérifier. Aucun changement moteur de tri ni Firebase. https://didoun31770-ui.github.io/ispagnac-demo/?v=1172


### UX-TAB-001 — Priorité normale — Après stabilisation smartphone
Demande utilisateur : campagne ergonomique approfondie tablette après version smartphone aboutie, notamment cartographie et confort de lecture. Proposition : application unique, CSS responsive conditionnel selon largeur disponible/orientation, préserver rendu smartphone validé, carte et fiches côte à côte en paysage, mosaïque 3/4 colonnes, calendrier agrandi, navigation à étudier. UX-ACCESS-001 : réglage facultatif taille textes 100/115/130/150 %, local par appareil, respect zoom natif et tests débordement/accessibilité. Avant modifications : figer référence smartphone, vérifier état dépôt, tester portrait/paysage Android/iPad et non-régression smartphone. Aucun développement applicatif ni choix définitif de seuils effectué.


### UX-ACCESS-001 — Arbitrage
Priorité aux réglages natifs de taille de texte et zoom, audit responsive et unités relatives lors de la campagne tablette. Sélecteur interne uniquement si besoin démontré. Reprise finalisation smartphone V1.10.72, validation barre de tri et calendrier avant nouveaux développements.


### EXP-018 — V1.10.73 — correction à valider
Capture utilisateur V1.10.72 : lieu familial Le petit pont, favori comptabilisé mais bouton absent en liste. Cause confirmée condition if(!r.family) excluant bouton. Affichage désormais aussi pour lieux familiaux en mode collaboratif, réutilisation gestionnaire existant, liste et mosaïque. Commit 353f3bd. Anti-Base64 fichiers applicatifs modifiés réussi. Tests navigateur/mobile, intégrité globale et déploiement non vérifiés. Aucun changement Firebase. https://didoun31770-ui.github.io/ispagnac-demo/?v=1173


### EXP-019 — Priorité normale — Proposition à valider
Retour utilisateur : chantier calendrier arrondis/prénom/couleurs annoncé bon, tri et barre compacte explicitement validés. Demande suppression seconde ligne membres/trophée dans coins de paradis. Proposition : pictogramme membres ouvrant sélection, trophée monochrome ouvrant choix désactivé/Top 5/10/20/Tous, états actifs selon thème, intégration ligne filtres existante, catégorie textuelle si largeur suffisante sinon pictogramme, zones tactiles accessibles, critères actifs lisibles. Aucun changement applicatif. EXP-018 bouton cœur familial reste à vérifier explicitement. Validation globale non acquise.


### EXP-019 — V1.10.74 — intégré, validation attendue
Utilisateur valide pictogramme catégories formes géométriques. Trois SVG séparés catégories/membres/trophée, boutons membres et trophée intégrés quick-search, dialogues choix membre et Top 5/10/20/Tous/désactivé, états actifs et libellés accessibles, catégorie pictogramme dans Explorer uniquement, Agenda conservé. Commit 1ad80b5, CSS c1f53ec, cache iframe 1017 CSS 7 portail 1174. Anti-Base64 fichiers applicatifs modifiés réussi. Limites : rendu smartphone, contrastes thèmes, zones tactiles, ordre exact boutons, syntaxe complète et non-régression/déploiement non vérifiés. https://didoun31770-ui.github.io/ispagnac-demo/?v=1174


### MAISON-004 à MAISON-007 — Feuille de route vie de la maison — À développer
Arbitrages utilisateur : MAISON-004 Nos recettes collaboratives Firestore avec photos privées (stockage binaire à arbitrer avec PROF-001, aucun Base64/Data URI) ; MAISON-005 Nos jeux, réutiliser compteurs pétanque/Mölkky et générateur sudoku après vérification dépôt, clin d’œil Scalextric à définir avec Bruno après cadeau, pictogramme circuit/voiture à valider ; MAISON-006 Guide de la maison remplace raccourci Entretien et checklists, conserve ce module en sous-rubrique ; MAISON-007 Contacts utiles, annuaire privé collaboratif alimenté par tous les membres, Firestore, catégories et appels directs proposés. Liste de courses non retenue. Propositions de champs, catégories et droits de modification à préciser. Aucun développement applicatif dans ce tour. Priorité : terminer validation Explorer et chantiers collaboratifs en cours avant intégration progressive.


### MAISON-006 — Le cerisier connecté
Précision utilisateur : aucun Internet ni Wi-Fi dans la maison. Autrefois, le meilleur endroit pour téléphoner était sous le cerisier. Conserver une rubrique Téléphone et connexion dans le guide, avec cette anecdote familiale humoristique, sans garantir la réception actuelle. Proposition de titre : Le cerisier connecté. À intégrer lors du développement du guide ; aucun changement applicatif.


### MAISON-005 — Validation du pictogramme
Utilisateur valide option 5 « Duel de voitures » : deux voitures de compétition vues de dessus, décalées, monochromes et adaptées au thème actif. À réaliser en SVG séparé pour Nos jeux. Aucun changement applicatif dans ce tour.


### V1.10.75 — MAISON-005/006 première intégration
Nos jeux dans vie de la maison, SVG duel de voitures validé remplace nav-jeux, moteurs existants pétanque/Mölkky/sudoku/mots mêlés/quiz conservés, onglet Scalextric à définir avec Bruno. Guide remplace raccourci entretien et renvoie vers Gestion existante, anecdote cerisier intégrée. Commits c668d5d/7440f47. Syntaxe JS vérifiée par compilation, anti-Base64 JS/index réussi, SVG séparé. Tests navigateur, thème, intégrité globale et déploiement à vérifier. MAISON-004 recettes et MAISON-007 contacts restent à développer avec règles Firestore dédiées ; stockage photos privé à arbitrer. Aucun changement Firebase. https://didoun31770-ui.github.io/ispagnac-demo/?v=1175


### V1.10.76 — MAISON-005 agrandissement pictogramme
Capture utilisateur V1.10.75 confirme affichage accueil mais voitures trop petites. SVG recadré 90×76, voitures rapprochées, trait 3,8, roues élargies, lignes décoratives supprimées ; CSS ciblé Jeux scale 1,35 sans modification dimensions tuiles, cache SVG 1176 et CSS 12. Commits 2f147de/8a951b4/9ac6ee7/0cad8d7. Syntaxe JS et anti-Base64 fichiers modifiés réussis. Rendu smartphone, éventuel chevauchement, thèmes, déploiement et non-régression globale à vérifier. https://didoun31770-ui.github.io/ispagnac-demo/?v=1176


### NAV-001 — V1.10.77 — Option 7 validée et intégrée
Navigation basse sans relief ni fond actif, icônes pleines actives (10 SVG séparés), point actif, libellés normaux sauf actif, porte ouverte Rentrer. Personnalisation et actions conservées. Commits JS 4c3d953, CSS 30e47a5, index d7fcbaa, porte 8833179. Syntaxe JS et anti-Base64 fichiers modifiés vérifiés. Contraste des huit thèmes, rendu smartphone, hauteur effective, intégrité globale et déploiement à vérifier. https://didoun31770-ui.github.io/ispagnac-demo/?v=1177


### JEUX-001 — V1.10.78 — Refonte menu validée
Six tuiles 3×2, cinq SVG nouveaux et Scalextric existant, titre Nos jeux unique, ouverture individuelle et retour menu, moteurs existants conservés, réinitialisation score lors du changement de jeu conformément au comportement antérieur. Commits 6e3d713/77ef206/7998e80. Syntaxe JS et anti-Base64 fichiers modifiés réussis. Tests des six jeux, navigation Android, thèmes, déploiement et non-régression globale restent à vérifier. https://didoun31770-ui.github.io/ispagnac-demo/?v=1178


### JEUX-002 — V1.10.79 — Retrait du quiz familial
Décision utilisateur : supprimer le quiz familial pour limiter les rubriques prototypes. Menu cinq jeux (pétanque, Mölkky, sudoku, mots mêlés, Scalextric). Code et ressource quiz conservés pour retour arrière, sans accès par le menu. Scalextric maintenu à définir avec Bruno. Commits 76ed0cf/c935e6b. Syntaxe JS, liste de cinq entrées sans quiz et anti-Base64 vérifiés. Rendu smartphone, déploiement et non-régression globale à vérifier. https://didoun31770-ui.github.io/ispagnac-demo/?v=1179


### JEUX-002-B — V1.10.80 — Nettoyage définitif du quiz
Sur demande utilisateur, suppression du bloc quiz dans drawGame et du SVG game-quiz.svg. Décision remplace conservation du code en V1.10.79. Historique Git seul pour retour arrière. Commits dd474f2/da57b50/dcadfdb. Syntaxe JS, absence de référence quiz dans app.js et anti-Base64 fichiers modifiés vérifiés. Aucun changement des autres moteurs ni Firebase. Tests navigateur, audit global et déploiement à vérifier. https://didoun31770-ui.github.io/ispagnac-demo/?v=1180


### JEUX-003 — V1.10.81 — Retour Android
Anomalie utilisateur : retour depuis un jeu saute le menu. Entrée historique dédiée ispagnacGame lors de l'ouverture, restauration menu/jeu par popstate, bouton écran utilise history.back. Cinq moteurs conservés. Quiz déjà supprimé V1.10.80, absence dans app.js reconfirmée. Commits d1c87b9/0208aa6. Syntaxe JS et anti-Base64 fichiers modifiés réussis. Tests Android réel, navigation avant/arrière, intégrité globale et déploiement à vérifier. https://didoun31770-ui.github.io/ispagnac-demo/?v=1181


### JEUX-004 — V1.10.82 — intégré, validation attendue — priorité haute
Suppression définitive Mots mêlés (menu, état, moteur, SVG), grille 2×2, quatre pictogrammes via masques SVG externes et variable --main de la palette active. Retour Android préservé dans le code. Cache PWA et version actualisés. Commits c45e67c/89b96b1/f96f69d/3055cb9. Contrôle statique absence code mots mêlés, présence quatre SVG et anti-Base64 fichiers modifiés réussi. Tests syntaxe, navigateur, huit thèmes, non-régression globale et déploiement à vérifier. Aucun changement Firebase. Reprise : lire les deux registres, vérifier main/Actions/Pages, tester V1.10.82 sur smartphone avant poursuite. https://didoun31770-ui.github.io/ispagnac-demo/?v=1182


### SCALEX-001 — Idée application autonome — priorité basse — à étudier
Bruno : environ 50 voitures, principalement anciennes (années 1960 et suivantes, quelques récentes), deux circuits analogiques permanents décorés. Projet autonome éventuel : collection, encyclopédie historique (sources/licences à vérifier), atelier, circuits, recherches, export Prestige. Ne pas développer maintenant sans validation.
### SCALEX-002 — Module Ispagnac — priorité haute — à concevoir
Ma collection : fiches personnelles avec photos et saisie manuelle des modèles/références, recherche, sauvegarde; stockage photos à arbitrer. Concepteur 2D : plateau modulable (exemple 4×3 m), catalogue rails Scalextric Classic/Sport avec références et géométrie vérifiées, pictogrammes externes, zoom/pan, placement/rotation tactile, raccordement magnétique, décompte par référence, longueur par voie, sauvegarde, contrôle fermeture. Ponts/dénivelés reportés. Respect thèmes, absence Base64, séparation données/ressources. Prototype conceptuel présenté, aucun développement effectué. Confirmer gamme réelle de rails et dimensions avec Bruno ultérieurement.


### SCALEX-002-A — Catalogue pilote V1.10.83 — intégré, à tester
21 références historiques 1957–1965 (année documentée, pas nécessairement lancement), sources par fiche, JSON data/scalextric-catalogue.json, moteur js/scalextric.js, accès via Jeux > Scalextric. Recherche, filtres, cases exclusives possédée/recherchée, stockage local séparé. Aucun média copié. Anti-Base64 fichiers modifiés réussi; syntaxe, navigateur, cache PWA et non-régression à vérifier. Firebase partagé, photos, catalogue élargi sous réserve droits, variantes, statut absence confirmée et concepteur de circuits restent à faire. Commits 4959499/ac5e5d0/d9e54c2/4f57dca. Reprise : lire registres, vérifier Actions et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1183 avant extension.


### JEUX-005 — V1.10.84 — intégré, validation smartphone attendue
Pétanque/Mölkky : boutons Annuler et Nouvelle partie côte à côte, scores et marges compactés, clavier Mölkky 7+6, touches 44px minimum, styles isolés, règles repliées. Moteurs scores et retour inchangés. Cache actualisé avec catalogue Scalextric. Anti-Base64 fichiers modifiés réussi. Commits 8f77485/af0db1b/72d2561/abd07a5. Tests syntaxe, Actions, rendu sans scroll et non-régression à vérifier. Reprise : lire registres, vérifier dépôt et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1184.


### JEUX-006 — V1.10.85 — intégré, validation smartphone attendue
Sudoku compact : niveaux sur une ligne, clavier 5×2 (effacement ⌫ accessible), grille carrée adaptative à 100dvh, couleurs palette, bouton Vérifier pleine largeur, texte indicatif supprimé. Moteur et retour inchangés. Cache versionné. Anti-Base64 fichiers modifiés réussi. Commits 943e1f0/aa23992/2c90123/8d43595. Tests syntaxe, Actions, rendu sans scroll et non-régression à vérifier. Anomalie version ancienne observée sur téléphone (V1.10.81 puis V1.10.83), déploiement à contrôler avant conclusion cache. Reprise : lire registres, vérifier dépôt et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1185.


### SOUV-001 — V1.10.86 — intégré, validation smartphone attendue
Souvenirs : marges réduites, trois onglets sur une ligne, champs texte compacts, boutons 44px minimum, formulaire album compact. Historique défilable, données et fonctions inchangées. Cache versionné. Anti-Base64 fichiers modifiés réussi. Commits 573d3dc/c7e29b8/d15cf3d/7c2e952. Tests syntaxe, Actions, rendu sans scroll des commandes et non-régression à vérifier. Reprise : lire registres, vérifier dépôt et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1186.


### JEUX-007 — V1.10.87 — intégré, validation attendue
Suppression bouton retour redondant dans les quatre jeux; historique Android et navigation basse conservés. Pétanque/Mölkky : scores et espacements adaptatifs, touches minimum 44px, règles dépliables. Anti-Base64 fichiers modifiés réussi. Commits 128c0f9/3830ddc/1324af4/2f0fe8c. Vérifier retour Android, navigation basse, absence de scroll règles fermées, accessibilité et non-régression. V1.10.86 observée sur smartphone. Reprise : lire registres, vérifier Actions et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1187.


### SCALEX-002-B — V1.10.88 — intégré, validation attendue
Refonte catalogue : onglets Ma collection/Mes circuits (ce dernier réservé au futur concepteur), filtres sur une ligne, fiches compactes, cases alignées, compteur recherchées, couleurs thème, stockage local existant conservé. Script versionné v2 et cache 1188. Anti-Base64 fichiers modifiés réussi. Commits 943ebab/823fa49/395c0b1/4b01659. Tests navigateur, syntaxe, Actions et non-régression à confirmer. Photos, extension catalogue, Firebase et concepteur restent à faire. Reprise : lire registres, vérifier Actions et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1188.


### SCALEX-002-C — V1.10.89 — 37 références, validation attendue
Ajout ciblé de 16 références documentées 1966–1968, sources Collector Guide par référence, sans copie de photos ni extraction intégrale. Identifiants existants conservés, JSON valide, unicité et anti-Base64 fichiers modifiés contrôlés. Variantes de livrée, années 1970–2020 et droits d'extraction étendue restent à étudier. Tests navigateur et déploiement à confirmer. Reprise : lire registres, vérifier Actions et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1189.


### SCALEX-002-D — V1.10.90 — structure fiches intégrée, validation attendue
Mosaïque par défaut, liste alternative, fiches modales avec référence, année documentée, source et emplacement image. Pictogramme externe existant en attente de photos autorisées; aucune photo réelle intégrée. Sélections locales conservées. Photos personnelles, droits des visuels, variantes et Firebase à réaliser. Anti-Base64 fichiers modifiés et présence SVG contrôlés; syntaxe, rendu, liens documentaires et non-régression à tester. Reprise : lire registres, vérifier Actions et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1190.


### SCALEX-003 — P1 — À FAIRE — Paramétrage préalable du plateau
Exigence utilisateur : dimensions du plateau modifiables avant conception et pendant édition. Proposition : rectangle longueur/largeur en cm, défaut 400 × 300 cm, quadrillage 10/25/50 cm, échelle réelle, zoom, conservation des rails lors du redimensionnement, signalement des dépassements sans suppression automatique. Formes en L et obstacles à envisager ultérieurement. Maquette conversationnelle uniquement, aucun code applicatif livré. Reprise : lire les deux registres, vérifier le dépôt, commencer le concepteur par le paramétrage du plateau puis intégrer la bibliothèque géométrique des rails documentés.


### SCALEX-003 — V1.10.91 — plateau initial intégré, validation attendue
Dimensions 30–3000 cm, défaut 400×300, quadrillage 10/25/50/100 cm, zoom 50–300 %, nom et sauvegarde locale d'un plateau (clé ispagnac-slot-board-v1). Catalogue inchangé. Rails, collisions, sauvegarde multicircuit et géométrie à intégrer après livraison Work. Contrôle anti-Base64 fichiers modifiés réussi; syntaxe et tests navigateur/CI non exécutés. Reprise : lire registres, vérifier Actions et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1191 puis intégrer bibliothèque de rails.


### SCALEX-004 — P1 — V1.10.92 — édition générique intégrée, à tester
Paramètres repliables, placement au toucher de droites et courbes génériques (350 mm et rayon 300 mm, largeur 150 mm, valeurs provisoires non Scalextric), sélection, rotation 45°, suppression, annuler/rétablir, sauvegarde locale des pièces avec plateau. SVG géométrique dynamique, aucune image encodée. Anti-Base64 fichiers modifiés réussi. Tests navigateur, syntaxe et CI à confirmer. Restent raccordement magnétique, déplacement des pièces, collisions, multicircuit, import/export et bibliothèque Work. Reprise : lire registres, vérifier Actions et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1192.


### SCALEX-005 — P1 — Bibliothèque multicircuit — À FAIRE
Exigence utilisateur : enregistrer les circuits générés et les retrouver individuellement. Prévoir création, ouverture, modification, renommage, duplication, suppression avec confirmation, sauvegarde des dimensions, rails, positions, orientations et paramètres. Migration sans perte de la sauvegarde locale V1.10.92. Export/import JSON pour sauvegarde indépendante ; synchronisation Firebase à étudier, non validée. Aucun développement multicircuit effectué à cette étape.


### SCALEX-005 — V1.10.93 — implémenté, validation attendue
Bibliothèque locale, création, ouverture, renommage, duplication, suppression confirmée, export/import JSON, sauvegarde automatique des modifications et migration de la clé historique conservée. Pas de Firebase ni aperçu miniature pour le moment. Anti-Base64 statique réussi; tests syntaxe, navigateur, migration et CI à confirmer. Reprise : lire registres, vérifier Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1193 puis raccordement magnétique et bibliothèque Work.


### SCALEX-004 — V1.10.94 — raccordement générique
Aimantation de l'entrée à une extrémité libre dans un rayon de 150 mm, orientation automatique, déplacement par sélection puis toucher destination, extrémités libres visibles, dépassements potentiels estimés par échantillonnage et marge conservatrice. Pas de validation de fermeture topologique ni collision. Géométrie provisoire. Anti-Base64 statique réussi; tests syntaxe/navigateur/CI non exécutés. Reprise : lire registres, vérifier Actions et tester ?v=1194, puis intégrer géométrie Work et validation topologique.


### UI-ALBUM-DELETE / UI-GAMES-TEAMS — À FAIRE
Demande utilisateur : suppression d'un album photo avec confirmation, et encadrement individuel des équipes Pétanque/Mölkky. Propositions A cadre simple, B en-têtes contrastés (préférée), C cartes teintées ; attendre choix utilisateur avant modification. Corbeille en tête d'album, suppression réservée au créateur proposée, vérifier stockage et droits réels. Captures utilisateur affichent V1.10.90 alors que dépôt V1.10.94 annoncé : vérifier déploiement/cache sans effacer données locales. Aucun code modifié.


### V1.10.95 — UI-ALBUM-DELETE / UI-GAMES-TEAMS — implémenté, tests attendus
Choix C validé utilisateur : cartes équipes teintées selon thème, contour et équipe active Mölkky. Corbeille album, confirmation, créateur ou administrateur (cohérent droits existants), persistance locale avant nettoyage des médias non référencés. Anti-Base64 statique réussi; tests syntaxe, navigateur, suppression et CI non exécutés. Vérifier déploiement/cache sans effacer données. Reprise : lire registres, vérifier Actions, tester ?v=1195, puis reprendre SCALEX.


### SCALEX — V1.10.96 — essai images distantes
Archive Work inspectée dans le conteneur. Cinq fiches existantes C.51/C.52/C.54/C.55/C.56 enrichies avec URL exactes extraites du JSON (Commons et Scalextric Guide), visuels indicatifs, fallback et lazy loading. Catalogue 37 fiches conservé, clés de sélection inchangées. Transfert intégral du JSON 3,28 Mo du conteneur vers connecteur GitHub non disponible directement : intégration complète reportée. Vérifier affichage et conditions de réutilisation, puis transférer catalogue complet et gérer variantes. Anti-Base64 statique réussi; tests navigateur/CI non exécutés. Reprise : lire registres, tester ?v=1196.


### SCALEX — V1.10.97 — filtres validés, socle intégré
Recherche libre normalisée, année exacte, constructeur, filtres complémentaires dynamiques si données textuelles présentes, tri, réinitialisation, trois indicateurs indépendants via clé personnelle v2 avec lecture historique v1. Catalogue complet Work toujours à transférer ; 37 fiches actuelles, constructeur et critères complémentaires potentiellement vides. Restent décennie/période, cœur graphique, édition fiche détaillée, pagination, cadeaux Firebase, migration variantes explicite. Anti-Base64 statique réussi, tests syntaxe et navigateur/CI non exécutés. Reprise : lire registres, tester ?v=1197 puis importer catalogue complet.


### SCALEX-WISH-001 — Liste de souhaits — À FAIRE, priorité haute
Demande utilisateur : liste de souhaits pour faciliter les cadeaux à Bruno. Proposition : onglet dédié alimenté par Je recherche, distinct des favoris; priorité, variante/couleur, état, boîte, liens de recherche eBay/Leboncoin. Partage Firebase, réservation cadeau confidentielle entre autres membres, invisible à Bruno via règles serveur et documents séparés, prévention doublons; proposition de réservation à valider. Aucun développement effectué. Reprise : lire les deux registres, vérifier dépôt et catalogue, concevoir droits Firebase avant implémentation.


### SCALEX-WISH-001 — Rectification de conception utilisateur
Remplace la proposition Liste de souhaits/cadeaux : onglet sobre « Mes recherches », alimenté par Je recherche, outil personnel de collectionneur consultable par la famille. Supprimer priorité, formulations de sollicitation, cadeaux et réservation cadeau du périmètre actuel. Partage Firebase envisagé, écriture Bruno et lecture membres autorisés ; droits à vérifier. À FAIRE, priorité haute. Aucun code modifié.


### V1.10.98 — SCALEX-WISH-001 — interface locale intégrée
Onglets Catalogue / Mes recherches / Mes circuits. Mes recherches filtre automatiquement wanted, sans notion cadeau ni priorité, réutilise stockage v2 et lecture v1, filtres et mosaïque. Partage Firebase et droits Bruno/famille non réalisés, restent prioritaires; catalogue complet également en attente. Anti-Base64 statique réussi; syntaxe, navigateur et CI non vérifiés. Reprise : lire registres, tester ?v=1198, intégrer partage authentifié et catalogue Work.


### SCALEX-FINAL — feuille de route avant Noël 2026
Autorisation utilisateur de poursuivre sans validations intermédiaires mineures. Ordre : 1 import catalogue Work, pagination, filtres, migration des sélections; 2 Mes recherches et collection Firebase, écriture Bruno et lecture famille autorisée; 3 bibliothèque rails Work, géométrie nominale, raccords, longueurs, nomenclature, fermeture, sauvegardes. Reporter 3D, ponts complexes, estimation de valeur. Préserver V1.10.98 et tester smartphone, CI et anti-Base64. Archives reçues scalextric-catalogue-ispagnac.zip et scalextric-tracks-v1.0.0.zip. Reprise : lire registres, vérifier main, inspecter archives, importer sans écraser données personnelles. Priorité haute, en cours; aucune intégration des archives à ce stade.


### IDEES-001 — priorité haute — anomalie V1.10.98
Test utilisateur : Nos idées/Suggestions enregistre localement, pas de suppression. Finaliser partage Firestore membres autorisés, création, modification et suppression par auteur, date/prénom, libellé Publier mon idée, titre Nos idées. Préserver les idées locales et prévoir migration explicite. Vérifier règles serveur et test deux comptes. Sauvegarde préalable : branche sauvegarde-2026-12-13-avant-scalextric. À FAIRE, aucun code modifié.


### FINAL-COLLAB-001 — priorité haute
Finaliser avant intégration Scalextric autonome : Nos idées, Livre d’or, Alertes, Nos photos, Comptes, Entretien. Auditer stockage réel, réutiliser authentification Firebase, droits serveur, migration locale sans perte, tests deux comptes et non-régression. Photos : vérifier stockage et coût avant choix. Sauvegarde V1.10.98 dédiée intacte. En cours, audit initial.


### IDEES-001 — V1.10.99 — en test
Publication des règles familyIdeas confirmée par Sylvain le 13/12/2026, non vérifiée indépendamment. Module js/family-ideas.js : lecture serveur, publication, modification/suppression auteur, noms profils et dates, actualisation manuelle. Anciennes idées locales conservées en lecture séparée ; migration explicite automatisée reste à faire. Commits ed20389/c0a95a9/ffffeca/d9daeba. Contrôle anti-images encodées sur fichiers applicatifs modifiés réussi ; syntaxe, CI, intégrité, non-régression et tests deux comptes à vérifier. Reprise : lire registres, vérifier main et Actions, tester Nos idées et migration, puis Livre d’or. Ne pas republier firestore.rules historique. https://didoun31770-ui.github.io/ispagnac-demo/?v=1199


### ENTRETIEN-001 — V1.10.100 — prototype en test
Refonte Gestion en Entretien & checklists : six rubriques repliables, 22 cases exemples, compteur et réinitialisation par rubrique, stockage local indépendant. Ancien d.tasks préservé mais non affiché. Consignes à valider avec Bruno, aucun emplacement de clé ni secret dans dépôt public. À faire : édition des consignes, données privées Firebase, historique par séjour/auteur, migration si pertinente, tests syntaxe/CI/mobile/intégrité/non-régression. Anti-Base64 fichiers modifiés réussi. Commits 543cb0f/03fc2e7/71ba886/cc7517d/108c8c8. Reprise : lire registres, vérifier main et Actions, tester V1.10.100 puis poursuivre Nos idées et Livre d’or. https://didoun31770-ui.github.io/ispagnac-demo/?v=1200


### ENTRETIEN-002 — priorité haute — architecture hybride
Décision utilisateur : checklist d’usage strictement personnel, aucune remontée des coches, aucun historique collectif ni notification. Référentiel commun souhaité : création/renommage/suppression de rubriques et ajout/modification/suppression/réorganisation des consignes via Firebase privé. Coches et réinitialisation locales uniquement, identifiants stables pour éviter décalage après édition. Remplace la proposition d’historique collaboratif ENTRETIEN-001. Droits d’édition à confirmer (tous membres ou référents), règles serveur à préparer, migration des exemples et tests deux comptes à faire. Aucun code ni règle modifié dans cette étape.


ENTRETIEN-002 : droits édition tous membres validés. Bloc additif firebase-checklists-addition.rules préparé, collections familyChecklistGroups et familyChecklistItems, champs stricts sans état des coches. Publication manuelle nécessaire, compilation et tests non effectués. Suppression rubrique et lignes à traiter en lot côté client, gérer éventuels orphelins concurrents. Aucun changement portail. Reprise : publier bloc sans écraser règles existantes, puis moteur édition et migration identifiants stables.


ENTRETIEN-002 — complément utilisateur : réorganisation des consignes par flèches haut/bas en mode édition, numérotation dynamique, ordre partagé Firestore via champ order déjà prévu. Échange des positions atomique (transaction), identifiants immuables et coches locales conservées. Prévoir également réorganisation des rubriques. À développer et tester sur smartphone et deux comptes ; aucune modification applicative ni règle supplémentaire nécessaire à ce stade.


ENTRETIEN-002 V1.10.101 : utilisateur confirme publication règles. Moteur partagé intégré js/house-checklist-shared.js, wrapper classique, index et SW 1201. Ajout/édition/suppression, flèches transactionnelles, installation explicite exemples, actualisation manuelle, coches locales par UID, migration ancienne position vers identifiants exemples. Anti-Base64 moteur réussi. À vérifier : CI, syntaxe, mobile, deux comptes, concurrence initialisation et suppression, égalité des ordres en création concurrente, migration sur appareil partagé (ancien état non nominatif), accès hors ligne. Aucun test opérationnel confirmé. Reprise : lire registres, vérifier main/Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1201 puis corriger avant validation.


IDEES-001 V1.10.102 : utilisateur demande suppression des anciennes idées locales. Bloc retiré, d.suggestions vidé et sauvegardé à l’ouverture de Suggestions, aucune suppression Firebase. Index/SW 1202 ; anti-Base64 modification OK, tests CI/mobile et persistance à vérifier. Reprise : vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1202 puis valider checklists et idées.


IDEES-002 — priorité haute, proposition à valider : mini-forum par idée, votes nominatifs favorable/défavorable uniques par UID, modifiables/retirables, compteurs et noms, commentaires plats nominatifs datés, auteur seul modifie/supprime ses commentaires, discussions repliées, statuts à discuter/retenue/réalisée par auteur, réalisées repliées, aucune notification ni majorité automatique. Préparer règles Firebase additives, gestion suppression idée et données associées, tests deux comptes. Aucun code applicatif modifié.


IDEES-002 validé utilisateur. Règles candidates firebase-ideas-forum-addition.rules : sous-collections votes/{uid}, comments/{commentId}, statut optionnel sur idée. Suppression par auteur de l'idée des données associées uniquement lors suppression globale (interface), risque orphelins concurrents à traiter, tests règles requis. Attente bloc intégral actuel fourni par utilisateur selon procédure habituelle avant publication et intégration. Portail inchangé.


IDEES-002 V1.10.103 : règles publiées confirmées utilisateur ; votes UID, réponses, statuts et archive réalisés intégrés. Suppression groupée par batch, risque concurrence orphelins et limite batch à tester. Actualisation manuelle, contrôles syntaxe/CI/mobile/deux comptes non effectués ; anti-Base64 module OK. Nettoyage des idées de démonstration autorisé mais à effectuer dans console Firebase (aucun accès direct). Reprise : vérifier Actions et tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1203.


ALBUM-002 V1.10.104 : calendrier unique arrivée/départ, mois précédent/suivant, dates passées et futures, même jour permis selon validation existante, départ antérieur redémarre sélection, fermeture après départ, effacement, couleur thème. Stockage album inchangé. Anti-Base64 ajout OK ; syntaxe, CI, mobile, changement de mois et non-régression à vérifier. Reprise : vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1204.


JEUX-003 V1.10.105 : victoires locales indépendantes par jeu, annulation victoire, reset confirmé, animation dialog 5 s canvas procédural, fermeture manuelle, réduction mouvement, Mölkky élimination adverse distinguée. JS/CSS séparés, cache 1205. Quilles décoratives (5 fixe, pas encore calcul dernier lancer), aucun son. Anti-Base64 nouveaux fichiers OK ; syntaxe/CI/mobile/offline/non-régression à vérifier. Reprise : vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1205.


SCALEX-003 V1.10.106 : mini-portail 4 cartes, SVG indépendants, collection filtrée owned, recherches wanted, circuits existants, retour Scalextric. Stockages inchangés. SVG monochromes gris (colorisation thème complète à finaliser), dessins adaptés des maquettes. Work indépendant, aucune intégration de ses livrables. Tests syntaxe/CI/mobile/navigation Android et anti-Base64 global à faire. Reprise : vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1206.


SCALEX-003 V1.10.107 : colorisation des quatre illustrations par masque luminance SVG inversé et CSS --main, fond --surface, nuances préservées, cache versionné 1207. Contrôles statiques des quatre ressources, chemins/cache et absence encodage dans fichiers concernés effectués. Rendu réel des huit palettes (dont Nuit étoilée), compatibilité Android, CI et non-régression globale restent à valider. Reprise : vérifier https://didoun31770-ui.github.io/ispagnac-demo/?v=1207 et Actions ; ne pas modifier les travaux Work.


UI-DIALOG-001 priorité haute — V1.10.108 : remplacement des appels natifs alert/confirm/prompt dans app.js, scalextric.js, family-ideas.js, house-checklist-shared.js par portalNotice/Confirm/Prompt de help.js, adaptation callbacks async. Contrôle statique absence appels natifs non qualifiés et images Base64 dans ces quatre fichiers. Audit autres pages et contrôle automatisé global à faire ; syntaxe, CI, smartphone et annulation/confirmation à tester. Reprise : vérifier https://didoun31770-ui.github.io/ispagnac-demo/?v=1208 et Actions.


AGENDA-004 V1.10.109 : sélecteur unique dates, périodes prédéfinies et calendrier existant, lecture à la demande des séjours Firebase via readCalendar et noms familiaux. Aucun changement de règles ni données. Version iframe 1018, portail 1209. Contrôle anti-Base64 du JS modifié effectué ; syntaxe, CI, rendu mobile, accès Firebase et non-régression à vérifier. Reprise : https://didoun31770-ui.github.io/ispagnac-demo/?v=1209 ; vérifier Actions.


SOUVENIRS-001 V1.10.110 : suppression du mot par auteur local (nom d.name), corbeille existante, portalConfirm, contrôle auteur après confirmation et restauration si stockage échoue. Livre d’or encore local, identité non sécurisée par UID ; migration collaborative Firebase à faire. Anti-Base64 JS contrôlé ; syntaxe/CI/mobile/non-régression à valider. Reprise : vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1210.


SOUVENIRS-002 V1.10.111 : module familyGuestbook Firebase, lecture membres actifs, création UID authentifié, suppression auteur avec portalConfirm, dates serveur, actualisation manuelle et à l’ouverture. Anciens mots locaux conservés séparément sans publication automatique. Règles additives firebase-guestbook-addition.rules à fusionner avec règles de production fournies par utilisateur puis publier ; accès partagé bloqué avant publication. Audit statique alert/confirm/prompt sur 14 fichiers principaux (app, scalextric, idées, entretien, séjours, help, appearance, startup, storage, mobility, weather, tourisme, guestbook, connexion) : aucun appel direct détecté. Anti-Base64 nouveau module OK ; audit exhaustif et CI/syntaxe/mobile/deux comptes à faire. Reprise : demander règles Firebase complètes actuelles, fusionner, vérifier https://didoun31770-ui.github.io/ispagnac-demo/?v=1211 et Actions.


### SOUVENIRS-002 — 13 décembre 2026 — règles publiées
Publication des règles familyGuestbook confirmée par Sylvain. Vérification indépendante Firebase non disponible. Tests publication, persistance, suppression auteur, refus suppression autre membre et audit exhaustif des dialogues restent à faire. Procédure permanente Firebase : partir des règles de production transmises par Sylvain et restituer le bloc intégral fusionné prêt à copier-coller. V1.10.111 inchangée.


### MAISON-004/007 — V1.10.112 — architecture A validée
Réorganisation Vie de la maison : Partager et transmettre (photos, livre, idées), Profiter (recettes, jeux), Prendre soin (guide, contacts, alertes), Gestion discrète (documents et dépenses existants). WhatsApp accueil préservé. Pages recettes et contacts : exemples statiques identifiés, recherche fonctionnelle, détails, ajout désactivé ; aucun stockage ni modification Firebase. Icônes existantes réutilisées provisoirement. Syntaxe JS compilée, anti-Base64 JS/index et existence des SVG réutilisés vérifiés avant commit e9260904. CI, rendu mobile, retour, non-régression globale à vérifier. MAISON-004/007 restent à développer en collaboratif, droits et photos à arbitrer. Reprise : lire les deux registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1212 puis développer recettes et contacts avec règles complètes Firebase fournies par Sylvain.


### UI — V1.10.113
Accueil : raccourci fixe La maison remplacé par Nos recettes, même position ; navigation personnalisable et grande carte inchangées. SVG casserole séparé, utilisé aussi dans Vie de la maison. Syntaxe JS et anti-Base64 fichiers modifiés vérifiés ; CI, thème, mobile et non-régression globale à vérifier. Reprise : lire registres, vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1213 ; poursuivre MAISON-004/007.


### LISTES-001 — V1.10.114
Mes courses et Mon pense-bête remplacent Livre d’or et Nos idées dans les raccourcis fixes uniquement ; accès familiaux conservés. Moteur js/personal-lists.js, CSS dédié, trois SVG séparés. Clés localStorage indépendantes, ajout, édition, coche/barré, tri, suppression individuelle et collective avec portalConfirm, erreurs portalNotice, édition portalPrompt. Aucun Firebase. Syntaxe, anti-Base64, absence appels natifs dans module et tests simulés ajout/coche/édition/suppressions/séparation réussis. CI, rendu mobile, persistance réelle, fonctionnement hors connexion après chargement et thèmes à vérifier. Reprise : lire registres, vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1214 ; poursuivre MAISON-004/007.


### SOUVENIRS-003 — V1.10.115
Section ancien livre d’or local retirée de l’interface à la demande de Sylvain ; données locales préservées, module collaboratif et Firebase inchangés. Syntaxe JS et anti-Base64 fichiers modifiés OK. CI et validation mobile à vérifier. Reprise : lire registres, vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1215 ; poursuivre tâches ouvertes.


### MAISON-004 — V1.10.116
Catalogue découverte 12 recettes data/recipes-discovery.json intégré : mosaïque avec SVG générique, recherche, catégorie, détail, portions 1–50, sélection ingrédients et transfert local via PersonalLists.importCourses. Syntaxe JS, anti-Base64 et test simulé transfert cumulatif sans toucher notes OK. Pas de Firebase modifié. CI, navigation, rendu mobile, calcul et transfert réel à valider. Restent formulaire collaboratif, droits auteur, règles Firebase intégrales à fusionner depuis production, photos et import. Reprise : lire registres, vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1216 ; poursuivre MAISON-004/007.


### MAISON-004 — V1.10.117
Formulaire familial, création/édition/suppression auteur, catalogue mixte et règles additives firebase-recipes-addition.rules intégrés. Catalogue découverte indépendant. Syntaxe JS (module hors imports) et anti-Base64 vérifiés. Règles non publiées : obtenir règles production intégrales de Sylvain, fusionner et restituer intégralité. Validation des éléments individuels du tableau ingrédients côté règles à renforcer ; tests Firestore, CI et mobile en attente. Photos et import reportés. Reprise : lire registres, vérifier main et Actions, https://didoun31770-ui.github.io/ispagnac-demo/?v=1217 ; finaliser règles et tester deux comptes.


### MAISON-004 — Publication Firebase confirmée le 13/12/2026
Sylvain confirme la publication des règles intégrales incluant familyRecipes et validation individuelle des 40 ingrédients. Publication déclarée par utilisateur, non vérifiée indépendamment. Tests réels création, lecture second compte, édition/suppression auteur, refus non-auteur et transfert courses à réaliser. Reprise : vérifier dépôt et Actions, ouvrir https://didoun31770-ui.github.io/ispagnac-demo/?v=1217 et tester une recette temporaire.


### MAISON-004 — V1.10.118 annotations culinaires
Notes privées par UID et commentaires partagés par recette, prénom/couleur profil, édition/suppression auteur, dialogues personnalisés. Module js/recipe-annotations.js, complément firebase-recipe-annotations-addition.rules. Clés distinctes discovery/family. Syntaxe hors imports et anti-Base64 OK. Règles à fusionner intégralement avec production et publier ; tests deux comptes, confidentialité, CI et mobile en attente. Suppression recette rend annotations inaccessibles mais ne purge pas les documents : prévoir politique de nettoyage. Reprise : lire registres, vérifier main et Actions, https://didoun31770-ui.github.io/ispagnac-demo/?v=1218 ; finaliser règles et tests.


### MAISON-004 — V1.10.118 publication Firebase
13/12/2026 : publication des règles annotations confirmée par Sylvain. Validation fonctionnelle et confidentialité entre deux comptes non encore testées. Vérifier également non-régression calendrier, recettes, favoris, forum, checklist et livre d’or ; comparaison exacte des anciennes règles avec version publiée à effectuer. Prochaine étape après tests : photos et import recettes.


### LISTES-001 — V1.10.119 (13/12/2026)
Anomalie prioritaire signalée sur Android : champ écrasé par bouton + et validation native. Corrigé via grille minmax(0,1fr)/44px, dimensions explicites, novalidate et focus sur saisie vide. Stockage inchangé. Tests simulés saisie vide, ajout indépendant et import courses réussis, syntaxe et anti-Base64 OK. Validation visuelle Android et CI à faire. Reprise : lire registres, vérifier main, https://didoun31770-ui.github.io/ispagnac-demo/?v=1219 ; tester les deux listes puis reprendre recettes.


### LISTES-002 — V1.10.120
Corbeille permanente sur chaque ligne, suppression autorisée cochée ou non avec portalConfirm. Suppression groupée toujours limitée aux cochées. Test simulé suppression non cochée et affichage corbeilles OK, syntaxe et anti-Base64 OK. Validation mobile et CI en attente. Reprise : vérifier main et https://didoun31770-ui.github.io/ispagnac-demo/?v=1220 puis reprendre recettes.


### LISTES-003 — V1.10.121
Bouton Vider la liste dans courses et pense-bête, désactivé si vide, confirmation personnalisée, suppression de toutes les lignes de la liste courante uniquement. Tests simulés annulation, vidage mixte et isolation réussis ; syntaxe et anti-Base64 OK. Validation mobile et CI en attente. Reprise : vérifier main et https://didoun31770-ui.github.io/ispagnac-demo/?v=1221 puis reprendre recettes.


### MAISON-004 — V1.10.122
Publication V121 confirmée par capture utilisateur (run 1301, commit 4477dc8). Formulaire recette : lignes vides ignorées, lignes partielles refusées via portalNotice, un ingrédient minimum, libellé ajout ligne et aide, grille compacte et corbeille existante. Syntaxe, référence SVG et anti-Base64 vérifiés ; tests réels et rendu mobile à confirmer. Reprise : lire registres, vérifier main et Actions, https://didoun31770-ui.github.io/ispagnac-demo/?v=1222.


### MAISON-004 — V1.10.123
Catalogue découverte étendu de 12 à 24 recettes, adaptations originales non testées en cuisine, IDs initiaux conservés. JSON contrôlé (unicité, ingrédients numériques). Extension des règles annotations de 12 à 24 préparée dans firebase-recipe-annotations-addition.rules mais NON publiée : notes/commentaires nouvelles fiches bloqués jusque publication. Reprise : vérifier main et Actions, https://didoun31770-ui.github.io/ispagnac-demo/?v=1223 ; fusionner règles intégrales et tester.


### MAISON-004 — V1.10.124
40 recettes découverte : 16 ajouts traditionnels et contemporains, adaptations originales non testées, filtre Saveurs du terroir et encart Le saviez-vous pour les 16 ajouts. IDs stables. Règles annotations 1–40 préparées mais non publiées (production 1–12). Tests JSON, syntaxe et anti-Base64 OK ; validation mobile, Firebase et publication à confirmer. Reprise : vérifier main, Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1224 ; fusionner règles intégrales.


### MAISON-004 — V1.10.125 sources et photos (partiel)
13 références documentaires associées aux fiches (pages individuelles ou catalogues identifiés comme tels). Autres liens à rechercher individuellement ; aucune photo autorisée vérifiée à ce stade. Moteur photo avec licence, attribution et repli pictogramme, chemins séparés ; aucune photo ajoutée. Identifiants inchangés. Syntaxe et anti-Base64 vérifiés, rendu et déploiement à tester. Règles annotations 1–40 toujours à publier. Reprise : lire registres, vérifier main, https://didoun31770-ui.github.io/ispagnac-demo/?v=1225 ; compléter sources et licences.


### MAISON-004 — V1.10.126
Modes mosaïque/liste, préférence locale, compteur filtré, barre compacte sticky, miniatures et fiche commune. Syntaxe et anti-Base64 vérifiés. Rendu mobile, offset sticky et palette à tester. Documentation 13/40, photos 0/40 inchangées, règles annotations à publier. Reprise : lire registres, vérifier main et Actions, https://didoun31770-ui.github.io/ispagnac-demo/?v=1226.


### MAISON-004 — V1.10.127
Décision utilisateur : images HTTPS distantes sans copie locale ni licence explicite systématique, sous réserve d'intégration autorisée ; embeddingAllowed:false exclut la photo. Stockage local uniquement avec licence renseignée. Crédit/source, photo détaillée cliquable, repli sur pictogramme, referrerPolicy no-referrer. Six tests simulés URL, syntaxe et anti-Base64 réussis ; aucun ajout de photo, tests navigateur et déploiement à faire. Priorité : enrichir les 40 fiches et publier règles annotations. Reprise : lire les deux registres, vérifier main et Actions, https://didoun31770-ui.github.io/ispagnac-demo/?v=1227.


### MAISON-004 — V1.10.128
4 photos distantes Wikimedia Commons : aligot, truffade, clafoutis cerises, fouace. Pages sources et licences identifiées, URL Special:FilePath ; chargement réel à tester sur smartphone. 36 fiches à illustrer. Correction du comptage : 12 références documentaires existantes, 28 restantes. JSON 40 identifiants conservés, syntaxe et anti-Base64 OK. Reprise : lire registres, vérifier main et Actions, https://didoun31770-ui.github.io/ispagnac-demo/?v=1228. Règles annotations en attente.


### MAISON-004 — Extension à 150 recettes (mission Work)
V1.10.128 validée sur smartphone par Sylvain (affichage des quatre photos). Objectif validé : 40 fiches conservées + 110 nouvelles. Collecte documentaire externe uniquement, aucun accès en écriture au site demandé. Registre dédié REGISTRE-RECETTES-WORK.md, inventaire réel 40 fiches et contrat JSON. Catalogue actif inchangé. En attente ZIP Work, contrôle des sources/photos/données, intégration V1.10.129, tests non-régression et extension règles Firebase annotations à 150. Reprise : lire les deux registres et REGISTRE-RECETTES-WORK.md, vérifier main, préserver V1.10.128.


### SCALEXTRIC-001 — Priorité haute — raccordement préparé, publication en attente
Sylvain valide le module autonome V1.0.2 dans scalextric/ et la transmission des huit palettes du portail. Pas de nouvel audit documentaire ou photo. Archive locale scalextric-ispagnac-integration.zip préparée : start.js reçoit les neuf variables CSS via URL, retour portail, pas de nouveau service worker en mode lié ; RACCORDEMENT-ISPAGNAC.md contient le raccord openGame. Catalogues et ressources originaux inchangés, ZIP intègre, syntaxe start.js et absence data:image Base64 contrôlées. Blocage : connecteur GitHub ne sait pas importer directement le ZIP multifichier depuis le conteneur ; dossier non publié, raccourci existant non modifié pour éviter lien cassé. Reprise : déposer dossier complet, vérifier présence, appliquer raccord openGame, tester huit palettes et retour Android. Stockage local uniquement ; permissions Firebase et migration distinctes à traiter ultérieurement. V1.10.128 portail préservée.


### SCALEXTRIC-001 — Préparation du dépôt manuel
Les dix emplacements de dépôt sont créés via .gitkeep : scalextric/, css/, data/, js/, documentation/, tests/, images/icones/, images/scalextric/, images/scalextric/tracks/icons/, images/scalextric/tracks/photos/ (sous scalextric/). Archive inspectée : 91 fichiers dans le module et RACCORDEMENT-ISPAGNAC.md hors module. Sylvain dépose les fichiers par dossier ou glisser-déposer complet. Dernier commit de préparation des dossiers : 574313fe8bdaf2821f666610252c98aef072acf2. Aucun raccordement actif avant vérification de la présence des fichiers. Ensuite appliquer openGame, tester navigation et palettes, vérifier Pages. Pas de nouvel audit photo.


### SCALEXTRIC-001 — V1.10.129
Dépôt manuel confirmé par Sylvain. Présence vérifiée index, CSS, assets, neuf scripts et deux catalogues. Raccord openGame vers scalextric/ avec neuf variables CSS et mode sombre ; syntaxe JS et anti-Base64 du code modifié OK. Pas de modification des catalogues ni de Firebase. Déploiement Pages et tests navigateur/retour/palettes à vérifier ; inventaire exhaustif des 91 fichiers non contrôlé. Recettes Work : intégration reportée à version suivante. Reprise : vérifier Actions et https://didoun31770-ui.github.io/ispagnac-demo/?v=1229, lire registres.


### SCALEXTRIC-002 — V1.10.130
V129 publiée et ouverture/palettes validées par Sylvain ; retour et bandeau à corriger. V130 monte le moteur Shadow DOM dans Jeux, conserve stockage local et photos distantes, quatre onglets, bandeau secondaire sticky. Navigation historique intégrée ; syntaxe JS vérifiée, tests réels en attente (retour, sticky, sauvegarde, palettes, collection, autres jeux). Refonte fine des filtres et pictogrammes à poursuivre après validation. Aucun changement catalogue/Firebase. Reprise : lire registres, vérifier Pages V130 et tester sur mobile.


### SCALEXTRIC-003 — Refonte et collaboration (validations utilisateur, à réaliser)
Priorité haute. V130 publiée, intégration et palette confirmées sur capture smartphone. V131 : supprimer titre Nos jeux et cadre extérieur dans atelier, compacter bandeaux, navigation pictogrammes, recherche/filtres, supprimer doublons possédées/recherchées, actions explicites depuis fiche Ajouter à ma collection / Ajouter à mes envies, préférences personnelles des champs (prix/date masqués par défaut, données préservées). Décision utilisateur : collection et envies de Bruno consultables par tous les membres, édition réservée au compte Bruno identifié par UID vérifié ; circuits familiaux créables par chaque membre, auteur automatique, consultation commune. Proposition à confirmer : édition/suppression auteur seul, duplication des circuits des autres. Nécessite backend Firestore, règles complètes à fusionner avec production fournie par utilisateur, tests multi-comptes et migration non destructive du stockage local. Aucun changement de code ni de règles dans cette étape. Reprise : lire les deux registres, vérifier main, réaliser refonte graphique puis collaboration séparément ; préserver module autonome et données.


**SCALEXTRIC-003 — Arbitrage utilisateur :** aucune migration des données locales de test Scalextric nécessaire. Démarrer les collections, envies et circuits collaboratifs vides. Ne pas effacer les données des autres modules ni les catalogues documentaires. Les anciennes données locales peuvent rester isolées dans le mode autonome ; aucune suppression globale du stockage navigateur. Migration retirée des travaux obligatoires.


### SCALEXTRIC-004 — V1.10.131
Refonte première passe : suppression titre/cadre Jeux, bandeaux compacts, onglets avec symboles provisoires, filtres sans doublons, favoris, boutons fiche explicites, préférences locales via engrenage atelier (prix/date masqués, données intactes), retour direct Jeux. Syntaxe JS et contrôle anti-Base64 des sources modifiées OK. Tests navigateur, sticky, retour, préférences et non-régression à effectuer. Pictogrammes définitifs et intégration des préférences aux paramètres généraux à affiner. Firebase collaboratif V132 non réalisé, pas de migration des tests. Reprise : lire registres, vérifier Pages V131, tester avant collaboration.


**SCALEXTRIC-005 — Régression bloquante V131 :** capture utilisateur confirme affichage mais aucune commande atelier ne répond. V132 correctif candidat : écoute clic sur ShadowRoot en capture avec composedPath et AbortSignal, garde toggles, pointerEvents auto sur hôte, cache versionné. Syntaxe JS OK, cause exacte non démontrée, test smartphone impératif. Collaboration reportée après validation, prochaine version V133 ou ultérieure. Aucun changement données ni Firebase.


**SCALEXTRIC-005 — V132 échec confirmé utilisateur. V133 diagnostic par retour arrière :** restauration des trois sources js/app.js, scalextric/js/app.js, scalextric/css/app.css depuis commit V130 3bb2ff3115682f6efd69d1a2cba2802fdcf58a63, cache versionné 133. Refonte V131 temporairement retirée, conservée dans historique Git. V130 affichage confirmé mais fonctionnement des clics non formellement validé. Syntaxe et anti-Base64 OK. Tester clics V133 ; si échec comparer mode autonome V129, isoler intégration. Aucun changement catalogue, données ou Firebase. Refonte et collaboration restent à faire après validation.


**SCALEXTRIC-005 — V133 : échec confirmé sur smartphone.** Retour au code V130 sans effet sur blocage des commandes. Diagnostic suivant : comparer le module autonome avec l'intégration Shadow DOM, sans nouvelle modification applicative avant résultat. Refonte V131 conservée dans historique.


**SCALEXTRIC-005 — Diagnostic utilisateur :** mode autonome fonctionnel (fiches et onglets). Blocage spécifique au montage intégré V130–133 ; mécanisme exact non établi. Proposition : iframe même origine, comme DATAtourisme, palette transmise, bandeaux portail conservés, coordination retour et navigation à tester. Réintroduire refonte V131 après validation. Aucun changement applicatif dans cette étape.


**SCALEXTRIC-005 — V134 :** iframe même origine intégrée dans Jeux, palette transmise, moteur autonome V130 conservé, retour par postMessage vérifié origine et fenêtre source, suppression titre/cadre externe. Syntaxe et anti-Base64 sources modifiées OK. Tests tactiles, hauteur, rotation, retour Android, publication à confirmer. Refonte V131 et collaboration différées. Aucun changement données/Firebase.


**SCALEXTRIC-005 — V134 validée par utilisateur le 13/12/2026 :** « Oui, tout fonctionne. » Intégration iframe retenue comme base fonctionnelle, anomalie des commandes résolue selon test utilisateur. Préserver commit applicatif 19a1d36726bf1a17bbf12ddcef0216466bd9cbe7. Prochaine étape V135 : réintroduire progressivement refonte compacte V131 dans iframe, actions fiches et préférences, sans changer moteur de navigation ; puis collaboration Firebase, sans migration données test. Tests exhaustifs rotation/retour Android non détaillés. Aucun changement applicatif dans cette étape.


**SCALEXTRIC-006 — V135 :** refonte compacte uniquement dans iframe, bandeau réduit, pictogrammes SVG existants (4 ressources vérifiées), suppression titre/statistiques redondants et chips, favoris et reset dans filtres, tri et photos conservés. Moteur événements/historique autonome inchangé. Syntaxe JS et anti-Base64 OK. Validation smartphone et publication en attente. Fiches et préférences V136, collaboration ultérieure. Reprise V134 possible via commit 19a1d36726bf1a17bbf12ddcef0216466bd9cbe7.


**SCALEXTRIC-007 — V135 validée utilisateur (clics et fiche). V136 :** fiche dédiée dans iframe, retour historique et scroll, champs inconnus masqués, sources repliables, actions explicites, préférences locales (date/prix masqués par défaut), pictogrammes agrandis. Syntaxe et anti-Base64 OK. Tests réels fiche, retour, photos, préférences et publication en attente. Droits collaboratifs non encore implémentés. Base V135 conservée.


**SCALEXTRIC-008 — V137 :** bandeau portail spécifique Atelier de Bruno, barre secondaire masquée dans iframe, onglets courts, liens visuels retirés des cartes (conservés fiches), paramètres généraux rubrique Atelier Scalextric avec iframe dédiée préférences/photos/sauvegardes. Syntaxe et anti-Base64 OK. Validation mobile, retour Android, réglages et publication nécessaires. Pictogrammes d'action existants conservés à ce stade ; droits Firebase reportés. V136 conservée dans historique.


### SCALEXTRIC-009 — V1.10.138
Bandeau grille à largeur intrinsèque ISPAGNAC, quatre pictogrammes SVG linéaires dédiés, navigation compacte, photos 5:4 sans marge réservée si légende masquée, texte condensé et commandes tactiles 44px. Moteur, données, Firebase inchangés. Contrôle statique des ressources nouvelles et anti-Base64 sur sources modifiées ; tests navigateur, rendu Android, CI et publication à vérifier. Repli V137 : 7ac11316514a2790fc5924d61a5327e9457dada0. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1238 puis poursuivre ergonomie et collaboration séparément.


### SCALEXTRIC-010 — V1.10.139
Navigation directe depuis une fiche : onglet courant ferme la fiche via historique ; autre onglet réutilise l’entrée historique de la fiche et conserve l’onglet, filtres, page et scroll d’origine pour le retour. Sauvegarde automatique inchangée. Bouton retour adapté à l’onglet d’origine. Contrôle statique anti-Base64 OK ; tests réels Android, persistance, historique et CI/publication à effectuer. Repli V138 cf63ca28c051c5e0f65d5d4a86b507ca843a497c. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1239 ; poursuivre ergonomie progressivement.


### SCALEXTRIC-011 — V1.10.140
Studio immersif à l’ouverture d’un plan : iframe plein viewport, bandeaux portail et onglets masqués, surface dessin agrandie, bouton Plans existant et retour historique conservés. Messages même origine et fenêtre source vérifiés. Moteur circuits.js, données et sauvegarde inchangés. Anti-Base64 sources modifiées OK. Tests navigateur/Android, rotation, retour et CI/publication en attente. Repli V139 0ab4c640148a1eb989d0c8979f44b01794fa3109. Feuille de route validée : commandes compactes, bibliothèque escamotable, gestes tactiles, paysage. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1240 avant étape suivante.


### SCALEXTRIC-012 — V1.10.141
Catalogue : barre unique, pictogrammes SVG séparés, tri et affichage mémorisés localement, crédits et sources dans réglages photo, attribution détaillée conservée, légendes de vignettes distantes masquées. Onglets principaux et moteur circuits inchangés. Contrôle anti-Base64 OK ; syntaxe applicative et tests navigateur/Android, CI et publication à confirmer. Repli V140 284a26a6ea37d9bb23540a56e22a545964203c12. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1241 avant reprise Studio.


### SCALEXTRIC-013 — V1.10.142
Filtres intégrés en dialogue, constructeur/période/visuels, années et décennies fusionnées, intervalle conditionnel, critères avancés et référence conservés, étiquettes supprimables, recherche raccourcie et cœur agrandi. Types de visuels existants conservés pour ne pas modifier la sémantique du moteur. Contrôle anti-Base64 OK ; syntaxe applicative, CI, déploiement et tests Android à confirmer. Repli V141 77de5c4af90ce56ca25d1c9007c7a3e7f5d8eb8c. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1242 avant reprise Studio.


### ACCUEIL-143 — V1.10.143
Accueil : Souvenirs (entrée Albums), Recettes, Courses, Notes ; raccourcis homogènes et espacements adaptatifs, formulaire album replié par défaut. SVG séparé. Scalextric inchangé. Contrôle statique des remplacements et anti-Base64 OK ; syntaxe, intégrité des liens existants, rendu Android, absence de scroll et création album à tester. Repli V142 bbd53aa6db43bfe2be3280fe41500b555c3f78ec. Reprise : lire les deux registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1243 puis reprendre Studio après validation.


### ACCUEIL-144 — V1.10.144
Priorité normale. Retour utilisateur V143 : accueil trop comprimé, réserve de hauteur visible. Réalisé : CSS accueil uniquement, hauteur progressive des raccourcis, pictogrammes 30px, jeux harmonisé, marges des grandes rubriques augmentées selon hauteur. Météo, JS, liens et données inchangés. Contrôle statique anti-Base64 OK ; aucune nouvelle ressource. À vérifier : rendu Android, absence de scroll, lisibilité et déploiement. Repli V143 b04b6c86ba447635963b1f4c084bc88ecb6ed669. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1244 puis reprendre Studio après validation.


### ACCUEIL-145 — V1.10.145
Priorité normale — réalisé, validation utilisateur en attente. Libellé accueil « Nos coups de cœur », titre destination et navigation inchangés. Quatre cartes de hauteur identique, retour à la ligne autorisé si nécessaire pour accessibilité. Raccourcis V144 inchangés. Contrôle statique : remplacement unique, aucune nouvelle ressource, anti-Base64 OK. Rendu Android, absence de scroll, CI et publication à vérifier. Repli V144 35b44b6ceef895ce61064920b6be122795ec014e. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1245 puis reprendre Studio.


### MOBILITE-146 — V1.10.146
Interface compacte : titres supprimés, onglets, filtres sur une ligne, tri direct, carte/liste, prix sur carte, préférences locales. Recherche manuelle et moteurs existants conservés ; adresse conditionnelle. MOBILITE-147 (à faire) : recherche automatique, mémorisation de la vue et éventuelles économies sur plein. Contrôle anti-Base64 sources modifiées OK ; icône carte existante vérifiée. Syntaxe applicative, CI, déploiement, tests Android et API à confirmer. Repli V145 53e36218211f8dd7fbb3022af5c9945aff1093f0. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1246.


### RECETTES-147 — préparation
Priorité haute, en cours : répertoire images/recettes créé pour import manuel des 150 WebP. Catalogue et application inchangés. À faire : vérifier les fichiers importés, intégrer JSON, contrôler identifiants, liens, crédits, absence de Base64 et non-régression avant V147. Repli : a0d00beb67e19f9d701316da2f301cb617629118.


### RECETTES-147 — V1.10.147
Intégration réalisée : 150 recettes et 150 chemins locaux présents, 150 ID uniques, 40 anciens ID/titres préservés, catégories compatibles, champs essentiels présents, anti-Base64 OK. Cache catalogue renouvelé. 50 photos approximatives signalées en fiche, à remplacer progressivement (priorité normale, ouvert). Firebase, annotations et courses inchangés. Tests navigateur, intégrité binaire, liens externes, CI et validation utilisateur restent à effectuer. Repli avant publication : 905544a8556f5bdc574fc730676638803b4e0ff8. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1247 puis contrôler mosaïque, fiches, portions, courses et annotations.


### COMPTE-148 — V1.10.148
Priorité haute, implémentation : accès Mon compte depuis Réglages, e-mail Firebase actif, réinitialisation par e-mail, connexion existante et déconnexion confirmée. Aucun changement UID, Firestore ou données locales. Tests statiques des ancres et anti-Base64 des sources modifiées ; tests syntaxe, navigateur, envoi réel, multi-appareils et publication à vérifier. Repli 379a9843a6997d788dcc47a09cbc2b1c684be9cc. Reprise : lire les deux registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1248 ; vérifier récupération avant déconnexion du téléphone. Harmonisation complète des dialogues et modification directe du mot de passe restent à vérifier.


### COMPTE-149 — V1.10.149
Priorité haute. Implémenté : affichage fournisseur, changement e-mail après réauthentification et validation Firebase verifyBeforeUpdateEmail, changement mot de passe après réauthentification et confirmation. Réservé aux comptes avec fournisseur password ; Google seul conserve son mode de connexion. UID inchangé, aucune migration ou suppression. checkMembership utilise UID et e-mail vérifié ; règles effectivement déployées et favoris à contrôler. Contrôles statiques ancres, identifiants HTML et anti-Base64 ; syntaxe/CI, envoi réel, changement adresse, reconnexion tablette, conservation favoris et validation utilisateur à faire. Repli 9e81f21a94c898ea032583c1f47445ab6ea4afe7. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1249 sans supprimer le compte test. Si mot de passe oublié, réinitialiser avant changement d’adresse.


### COMPTE-150 — V1.10.150
Retour utilisateur : lien reçu dans les indésirables, envoi Firebase confirmé. Dialogues natifs avec rappel spam pour changement d’adresse, vérification et réinitialisation. Authentification et données inchangées. Contrôles statiques et anti-Base64 ; rendu Android, syntaxe, CI, déploiement, validation du changement et conservation des favoris à confirmer. Repli 4c3a9434ae85baf9c6b34412f0ce4a85b7d621fd. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1250 puis vérifier nouvelle adresse et tablette.


### COMPTE-151 — V1.10.151
Priorité haute : ergonomie compte compacte, en-tête horizontal, retour en haut, formulaires en dialogues, confirmations et erreurs de modification visibles en dialogue. Défilement de secours conservé pour clavier et accessibilité. CSS limitée à account-page, Firebase inchangé. Contrôles statiques IDs et anti-Base64 ; syntaxe, CI, déploiement, rendu Android sans scroll et tests réels à confirmer. Repli a824fa64a8e11bde06261303e9f0bc9db41c2ede. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1251 et valider compte.


### COMPTE-152 — V1.10.152
Priorité haute : notifications Mon compte complétées (erreurs connexion et réseau, Firebase indisponible, profil/habilitation indisponibles, résultat vérification, adresse manquante). Dialogues natifs, états permanents et validation native des formulaires conservés. Firebase et données inchangés. Contrôles statiques IDs et anti-Base64 ; syntaxe, CI, déploiement et tests Android à confirmer. Audit des autres rubriques du portail à faire séparément. Repli a32b3b46a06cce98c678e1179e54717c6445a7c2. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1252.


### COMPTE-153 — V1.10.153
Réalisé : visibilité temporaire des cinq champs de mot de passe, boutons accessibles et deux SVG séparés, masquage par défaut et après soumission/fermeture ou passage en arrière-plan. Aucun stockage supplémentaire, Firebase inchangé. Contrôles statiques des cinq champs, ressources et anti-Base64 ; syntaxe, CI, déploiement, tests Android et validation utilisateur à confirmer. Repli 6f3228c8925155c28bce3f58ef0ceeeded666c89. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1253.


### EXP-154 — V1.10.154
Réalisé : miniatures carrées en liste Explorer (DATAtourisme et Nos petits coins de paradis), chargement différé et cache de détail existants, pictogramme de catégorie en repli, crédit photo conservé. Agenda, carte, mosaïque et favoris inchangés. Photos familiales propres non disponibles dans les enregistrements inspectés : intégration future à faire avec stockage photo. Contrôles statiques et anti-Base64 ; syntaxe, CI, déploiement, rendu Android et non-régression à confirmer. Repli 786d8b0360a98d2d1d194becf2354a8691ebaa85. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1254 dans les deux sources.


### EXP-155 — V1.10.155
Réalisé : hébergements décochés par défaut dans Explorer DATAtourisme, préférence locale mémorisée lors des changements explicites, réinitialisation revient au défaut. Catégories mixtes restent visibles via autres groupes actifs. Source familiale, agenda et données mutualisées inchangés. Contrôles statiques et anti-Base64 ; syntaxe, CI, déploiement, tests Android et non-régression à confirmer. Repli 1d872b858a8ffdc5986eb291d29ae6b6f2fedd1a. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1255 puis cocher hébergements et recharger.


### COMPTE-156 — V1.10.156
Réalisé : langue française imposée au moteur Firebase Authentication (auth.languageCode = "fr"), renouvellement des références cache du parcours compte. Aucun changement de compte, UID ou données. Contrôle statique et anti-Base64 des fichiers modifiés. Langue effective des e-mails et pages hébergées, modèles console Firebase, déploiement et tests réels à vérifier. Repli 9ee5ce94373de8620bd54ccd5accd943a7cca153. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1256 puis demander une réinitialisation sans changer le mot de passe.


### VISUELS-157 — V1.10.157
Réalisé : miniatures Explorer en liste agrandies (30vw, plafond 130px), Scalextric intégré en liste avec photo sur moitié de fiche, proportions conservées, commandes en bas à droite. Mosaïque et données inchangées. Contrôles statiques et anti-Base64 ; rendu réel Android, hauteur, chevauchements, CI et déploiement à confirmer. Repli c36838444235fad8be23cc2a44438efaf411ede1. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1257 dans Explorer et Atelier.


### EXP-158 — V1.10.158
Priorité haute. Réalisé : suppression hauteur arbitraire 180px et minimum 300px du cadre Explorer ; disposition flex verticale limitée à explorer-page, bandeaux en flux, cadre occupant espace restant, agenda inclus. Aucun changement de données. Contrôle statique et anti-Base64 ; rendu Android, scroll interne, navigation et déploiement à confirmer. Repli 3c411513f0d4a387b7c8854829c2b0942c842e1a. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1258 dans Carte, Liste, Mosaïque et Sorties.


### LISTES-159 — V1.10.159
Priorité haute, réalisé : ergonomie commune Mes courses / Mon pense-bête, en-tête et ajout fixes, liste seule défilante, actions côte à côte en pied, information stockage en dialogue, conservation du scroll au rafraîchissement. Tri cochés en fin et confirmations existantes conservés, clés de stockage et import recettes inchangés. Contrôles statiques et anti-Base64 ; syntaxe, CI, déploiement, clavier et tests Android à confirmer. Repli 3b01d876c41ef3a648f7acbd4b08fe7c5d932836. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1259 dans les deux listes avec plusieurs articles.


### FIREBASE-AUDIT-160 — priorité haute, en cours
Correction candidate : identifiants découverte numériques positifs sans plafond de catalogue ; notes privées UID, commentaires auteur et recettes familiales existantes inchangés. Limite : catalogue JSON hors Firestore, la règle valide la forme et non l’existence réelle d’une recette découverte ; envisager index serveur si nécessaire. Audit des fragments calendrier, recettes, annotations, forum, livre d’or et checklists : distinguer limites de champs et cardinalité globale. Obtenir règles intégrales actuellement publiées de Sylvain, auditer notamment favoris, lieux, idées racines, contacts, alertes et autres collections, fusionner sans écraser les droits existants, tester émulateur et deux comptes avant publication. Aucun changement production ni version portail. Reprise : lire registres, vérifier main, demander export texte règles Firebase actives, comparer et tester IDs 1, 12, 17, 40, 150, 151, 1000 et refus non-membre/notes tierces.


### AGENDA-160 — V1.10.160
Priorité haute, réalisé : activation du composant existant de miniatures en liste dans Agenda, même CSS adaptatif et crédits que Explorer, date et favoris conservés. Cause : exclusion explicite agendaMode. Cache renouvelé. Contrôle statique et anti-Base64 ; déploiement, rendu Android, photos et non-régression fonctionnelle à confirmer. Repli c75f9eba41ade95fbc11295453b94e07b6a43ecc. Reprise : lire registres, vérifier main et Actions, tester https://didoun31770-ui.github.io/ispagnac-demo/?v=1260 dans Sorties et Explorer. Audit Firebase distinct toujours en attente de confirmation de publication et tests.


### JEUX-161 — V1.10.161
Priorité normale, réalisé : notices Pétanque et Mölkky détaillées, exemples SVG externes, rubrique Comment jouer ? fermée par défaut. Validation utilisateur de la proposition acquise ; moteur de score inchangé. Contrôle statique anti-Base64 et chemins ; tests navigateur et déploiement à confirmer. Repli abba4cdba172fdfe4664374fcbc6acfa10349cb1. Reprise : lire registres, vérifier main, tester les deux jeux sur Android via ?v=1261.


### JEUX-162 — V1.10.162
Priorité normale ; notice Sudoku validée par utilisateur, intégrée avec trois SVG externes et exercice interactif indépendant, repliée par défaut. Moteur inchangé. Anomalie à auditer séparément : générateur ne garantit pas unicité et vérification compare à solution initiale. Contrôles statiques anti-Base64 et chemins ; tests navigateur et publication à confirmer. Repli eef31120c5ebf4b569035c5b7964a91a531072ba. Reprise : lire registres, vérifier main, tester Sudoku via ?v=1262, puis auditer unicité et validation des grilles.


### JEUX-163 — V1.10.163
Priorité haute, correction réalisée : génération par retrait contrôlé, comptage des solutions limité à deux, unicité et résolution logique (candidats uniques au facile, uniques visibles/cachés aux autres niveaux), validation des 27 unités, remise à zéro des saisies. Cibles 30/40/48 trous, moins si nécessaire ; difficulté non calibrée finement. Tests moteur JS : 60 grilles, unicité, logique, indices, solutions valides, rejet grilles vides et répétitions ; résultats [{"level":30,"min":30,"max":30},{"level":40,"min":40,"max":40},{"level":48,"min":48,"max":48}]. Tests navigateur et validation utilisateur à faire. Repli e40e6f8b9dd8a4cb7e21bec74d09e13d3a29d616. Reprise : lire registres, vérifier main, tester les trois niveaux via ?v=1263, notamment performance Android et ergonomie.


### BRUNO-164 — V1.10.164
Priorité normale, proposition utilisateur validée, intégration réalisée : splash atelier 3 s, circuit SVG externe animé, huit phrases, entrée immédiate, iframe chargée derrière, progression par événement load iframe (pas garantie de disponibilité de toutes les photos), fermeture sur navigation, CSS séparé, réduction mouvement. Contrôles statiques anti-Base64 et chemins ; tests Android, retour, chargement réel et publication à confirmer. Repli 6b87377b8c6d8af67d203ab9e9816b2e1cb2c661. Reprise : lire registres, vérifier main, tester Jeux > Scalextric via ?v=1264, passage immédiat et retour.


### SOUVENIRS-165 — V1.10.165
Priorité haute, correction réalisée : suppression de sa page personnelle avec confirmation portail, contrôle du nom et de la valeur avant suppression, persistance locale et restauration si erreur. Les autres pages sont conservées. Stockage existant local par nom, non synchronisé Firebase ; audit de partage et identité à prévoir si souhaité. Contrôle statique anti-Base64 ; test navigateur et publication à confirmer. Repli 0486653d83eb4ef1d85e7b49ae7debf0e6377722. Reprise : lire registres, vérifier main, tester création, annulation, suppression, rechargement via ?v=1265.


### SOUVENIRS-166 — V1.10.166
Décision utilisateur : suppression définitive de la rubrique Pages personnelles et de ses fonctions de création/suppression ; seuls Livre d’or et Albums restent. Annule le projet de synchronisation Firebase des pages personnelles. Anciennes données locales non purgées volontairement pour préserver le retour arrière. Contrôles statiques : absence des références obsolètes et anti-Base64 ; validation navigateur à faire. Repli 012133007f88c5a7a8f59ba1be69f51cdd365ff7. Reprise : lire registres, vérifier main, tester les deux onglets et raccourcis via ?v=1266.


### BRUNO-167 — V1.10.167
Priorité haute ; maquette WebGL et interactions validées par utilisateur. Intégration dédiée à Scalextric : suppression temporisation, circuit Lotus, huit phrases, rotation et zoom tactile 75–250 %, bouton indépendant, repli SVG si WebGL indisponible, libération GPU à fermeture. Historique Jeux existant conservé : popstate déclenche render/dispose, retour depuis sas vers menu Jeux. Splash général inchangé. Catalogue iframe préchargé normalement, sans garantie toutes photos. Contrôles statiques des chemins et absence Base64 sur fichiers modifiés ; tests réels Android, retour, WebGL, déploiement et non-régression à effectuer. Repli 322e97c1f22ad5257852973faf13c2de1d6a0fb2. Reprise : lire registres, vérifier main, tester ?v=1267 ; partage des fiches Explorer/Agenda/favoris familiaux reste à réaliser séparément.


### SOUVENIRS-168 — V1.10.168
Priorité normale ; refonte ergonomique validée : suppression du titre redondant, slogan discret, onglets symétriques avec pictogrammes SVG, création album compacte, état vide. Fonctions et données existantes conservées, CSS dédié palette active. Contrôle statique anti-Base64 et références ; tests navigateur et publication à confirmer. Repli 75a4f677e7b4187d33dad9fa1a8ab5c99579ad96. Reprise : lire les deux registres, vérifier main, tester les onglets, création et albums existants via ?v=1268. Partage touristique toujours à faire.


### SCALEXTRIC-169 — V1.10.169
Priorité normale : sous-menu et bloc recherche/filtres/tri/compteur collants dans catalogue intégré, liste et mosaïque, collection et envies. CSS limité au catalogue intégré ; moteur, données, splash et éditeur inchangés. Versions iframe et ressources 144. Contrôle statique anti-Base64 et chemins ; test scroll Android et publication à confirmer. Repli 53a5995ef70757835304312e3fe7f0d100fa2fd4. Reprise : lire registres, vérifier main, tester ?v=1269, défilement, filtres, fiches, retour et circuits. Partage touristique et externalisation SVG Souvenirs restent à faire.


### RAILS-170 — V1.10.170
Bibliothèque rails intégrée en page liste, recherche collante, miniatures existantes visibles, caractéristiques, notes et sources repliables, retour historique ; import masqué uniquement en intégration ISPAGNAC. Fiches depuis éditeur conservées en modal pour ne pas perdre le travail. Visuels absents signalés. Contrôles statiques anti-Base64 ; tests navigateur et retour à faire. Repli 804980b7616839b81860ac10f9845bb33a323679. Reprise : lire registres, vérifier main, tester ?v=1270. Partage touristique et externalisation SVG Souvenirs en attente.


### RAILS-171 — V1.10.171
Statut : développé, validation smartphone en attente. Maquette utilisateur validée : filtres génération Classic/Sport/Digital, catégorie, rayon, angle, compatibilités ; tri référence/catégorie/génération ; fiches harmonisées, visuels existants agrandis et sources repliables. Pas de dessin coté inventé, ni stock. Concepteur inchangé. Contrôle anti-Base64 fichiers modifiés. Repli 241b3b2df96bb75d17ccda348f18aec1d9d64ab2. Reprise : lire registres, vérifier main, tester ?v=1271 et filtres sur données réelles, retour Android, sticky et concepteur. Partage touristique et externalisation SVG Souvenirs en attente.


### JEUX-172 — V1.10.172
Priorité normale ; développé, validation smartphone en attente. Titre Nos jeux cliquable avec chevron pour Mölkky, pétanque, Sudoku ; réutilisation de backToGames et historique existant. Sélecteur et Scalextric inchangés. Aucun reset ajouté ; comportement existant lors du changement de jeu conservé. CSS dédié, contrôle anti-Base64 fichiers modifiés. Repli e170b7a0fd225f653023cbbfcb80f784acc536d7. Reprise : lire registres, vérifier main, tester ?v=1272, titre et retour Android pour les trois jeux, conservation de partie lors du retour au même jeu. Partage touristique et externalisation SVG Souvenirs en attente.


### GEO-173 — V1.10.173
Priorité haute ; développé, validation smartphone et collecte en attente. Maison 10 route Neuve, 44.371538, 3.534206. Migration unique du repère local, réglage manuel ultérieur conservé. Mobilité maison, météo, Explorer, Agenda, favoris et trois scripts de collecte/indexation corrigés. Distances touristiques historiques conservées jusqu'à collecte suivante ; pas de refonte dynamique. Autres territoires inchangés. Repli c1503d4b3c5ace8514dd1fa2afd329b3b5a927bf. Reprise : lire registres, vérifier main, tester ?v=1273, repère, recentrage, itinéraire, carburants/recharge maison et GPS, météo, agenda, prochaine collecte. Contrôle statique anti-Base64 des sources modifiées ; tests navigateur non réalisés.


### LOGO-174 — V1.10.174
Priorité haute ; intégré, validation smartphone en attente. SVG transparent fourni, sans redessin, masque CSS externe couleur --main ; bandeau, splash, raccourci Rentrer et éditeur de raccourcis. Anciennes ressources conservées. Cache actualisé. PWA icône système non modifiée. Contrôle statique des nouvelles ressources et références ; tests navigateur et huit palettes à effectuer. Repli 7f3599f3e97f916a560f15821e218e32351b7552. Reprise : lire les deux registres, vérifier main, tester ?v=1274, splash, bandeau, Rentrer et huit palettes ; vérifier les autres occurrences éventuelles de porte ouverte.


### RECETTES-175 — V1.10.175
Priorité haute ; ergonomie validée par Sylvain, implémentation : ajout dans le titre, catégories compactes, recherche déployable, terroir et modes par pictogrammes SVG externes, barre collante, mosaïque par défaut et préférence existante conservée. Catalogue, Firebase, fiches, courses et annotations inchangés. Contrôle statique anti-Base64 et références des nouvelles ressources ; syntaxe et tests navigateur/CI, publication et validation smartphone à confirmer. Repli 2e3c785a7ab4b298b742fd306a649acce7ba0969. Reprise : lire registres, vérifier main et Actions, tester ?v=1275, filtres combinés, recherche, modes, ajout, fiche et retour.


### MOB-GPS-176 — V1.10.176
Priorité haute, implémenté : message box commune en français pour refus, indisponibilité et délai GPS, carburants et recharge. Actions Annuler, Réessayer, Autour de la maison ; vérification de navigation et requête courante. PWA : aucun accès direct garanti aux réglages Android, instructions réglages rapides et autorisation Chrome. Aucun changement de données ou API. Contrôle statique anti-Base64 ; syntaxe, CI, déploiement et tests Android GPS refusé/activé, repli maison et autres dialogues à vérifier. Repli 7578327b43c6bea1de14b051c045db2f27335de8. Reprise : lire registres, vérifier main et Actions, tester ?v=1276.


### CONTACTS-177 — V1.10.177
Priorité haute : interface annuaire, urgences, catégories, recherche, favoris locaux par UID, actions appel/SMS/WhatsApp/itinéraire, formulaire et moteur Firestore familyContacts intégrés. BLOQUANT : règles Firestore familyContacts à fusionner avec règles actives et tester avant activation ; aucun stockage privé public ni repli local. Catalogue public local à vérifier et intégrer, icônes à harmoniser avec huit palettes, tests navigateur/CI et validation utilisateur en attente. Repli 1ee508f89d1a6502f39c10e8ec6b94119559dd9b. Reprise : lire registres, vérifier main, tester ?v=1277, obtenir règles actives, sécuriser collection et vérifier coordonnées publiques.


### CONTACTS-178 — V1.10.178
Commentaires intégrés dans le document contact, un commentaire modifiable par membre et par fiche (choix technique), suppression individuelle auteur, suppression atomique fiche et commentaires par créateur avec transaction et confirmation Oui/Non. Fragment firebase-contacts-rules-fragment.txt à fusionner dans règles Firebase actives, pas de remplacement global ; règles non déployées, tests émulateur et Android en attente. Catalogue public et harmonisation pictogrammes encore à faire. Repli e2c41b349fd3cd5650f7ffca1716e20e2ab6b7f4. Reprise : lire registres, vérifier main, obtenir règles actives, fusionner et tester le fragment, tester ?v=1278 avec deux comptes.


### CONTACTS-178 — publication Firebase
13/12/2026 : utilisateur confirme avoir publié les règles complètes révision 178. Publication déclarée par utilisateur, non vérifiée indépendamment. Tests à deux comptes, confirmation Oui/Non et non-régression restent à effectuer. Reprise : vérifier portail V1.10.178 et tester les opérations contacts/commentaires avant validation finale.


### V1.10.179 — splash principal
Pictogramme 64×76 → 160×190 CSS px (×2,5), écran hauteur ≤600 px : 128×152 (×2). SVG et autres usages inchangés. Contrôle statique ciblé, test visuel Android en attente. Retour arrière 6d49997ca4ea57b5988d36ff1529d16aa3cbc760. Reprise : lire registres, vérifier main, tester ?v=1279 et poursuivre recette contacts.


### V1.10.180 — Annuaire contextuel et catalogue public
Bouton pleine largeur dans catégorie, présélection existante, six contacts publics sourcés dans data/contacts-publics.json, lecture indépendante Firebase, fiches publiques non modifiables et sans commentaires pour cette version. Contacts familiaux inchangés. Tests navigateur et Firebase en attente. Retour arrière a91f980e02b88ff2d9c4b7dce4ecb6b716dc6e2d. Reprise : vérifier main, tester ?v=1280, compléter artisans et hôpital Mende après vérification, arbitrer commentaires sur fiches publiques.


### CONTACTS-181 — préparation sécurité
Priorité haute, fragment firebase-public-contacts-rules-181.txt préparé, non déployé et non testé en émulateur. Catalogue, intégration JS, tests et publication restent à faire. V1.10.180 conservée. Reprise : lire registres, vérifier main, intégrer collection familyPublicContacts et catalogue vérifié, tester règles avant publication. Ne pas remplacer les règles actives par le fichier firestore.rules obsolète.


### CONTACTS-181 — moteur de surcharge
Module js/public-contacts.js préparé : fusion catalogue/surcharges, transactions, suppression persistante, commentaires individuels. Non raccordé à l’interface, non testé. Prochaines étapes : intégrer dans contacts.js, initialiser avant commentaire, traiter erreurs de lecture sans réafficher les suppressions, consolider catalogue et publier règles puis version. Repli d4f109e3a365ac4e1217f32b791ad63ace4ad1a6.


### CONTACTS-181 — raccordement préparé
js/contacts-next.js contient le raccordement au moteur public, non chargé par index.html. Contrôle des huit ancres de remplacement et anti-Base64 ; syntaxe et tests Firebase/navigateur non exécutés. Catalogue enrichi, publication des règles, activation et recette restent à faire. Repli 66254a41f3253cbed22285f29fe26c9161aead0e.


### CONTACTS-181 — catalogue préparatoire
16 fiches dont 10 nouvelles enregistrées dans data/contacts-publics-next.json ; sources municipales et annuaire cartographique, six anciennes conservées sans nouvelle validation exhaustive. Objectif 48–67 non atteint ; Florac, santé et entretien à compléter. Catalogue non activé. Reprise : lire registres, compléter et contrôler catalogue, tester moteur et règles, publier avant activation. Repli 966525b98862ea81bedcdd6cff5805395d126c37.


### CONTACTS-181 — catalogue final préparé
26 fiches, objectif 50 abandonné sur décision utilisateur. Dix ajouts issus des sources municipales, touristiques, syndicat déchets et annuaire cartographique consultés. Catalogue familial masqué hors connexion membre pour éviter réapparition des suppressions. Les 16 anciennes fiches restent à contrôler pour les sources non confirmées. Activation bloquée par publication règles Firebase 181 et tests. Repli cc314cc1b5dd57a9272dddcef1404bb5ef00266b.


### CONTACTS-181 — collecte close
Six artisans supplémentaires confirmés dans annuaire cartographique, 32 fiches au total, 9 artisans. Trois candidats précédents non reconfirmés écartés. Identifiants uniques et anti-Base64 contrôlés. Publication Firebase et activation restent à faire.


### CONTACTS-181 — espaces verts
Huit fiches supplémentaires issues des annuaires consultés le 13/12/2026, 40 fiches au total, 12 Maison et entretien. Coordonnées publiées, disponibilité et zone d’intervention à confirmer par téléphone. Catalogue préparatoire uniquement ; activation et règles Firebase à faire.


### V1.10.181 — activation GitHub
40 fiches activées, moteur collaboratif raccordé, cache 1281. Règles Firebase 181 à publier manuellement (fragment firebase-public-contacts-rules-181.txt) ; sans elles catalogue public masqué avec avertissement, contacts personnels conservés. Tests statiques identifiants, version, anti-Base64 ; tests syntaxe, navigateur, Firebase et déploiement non confirmés. Repli ae1295102dd0c2017273b3f9a748674bc1c4e055 (V1.10.180). Reprise : lire les registres, vérifier publication règles, tester sur deux comptes, vérifier coordonnées non reconfirmées et déploiement Pages.


### V1.10.181 — confirmation Firebase
Publication des règles complètes 181 confirmée par Sylvain le 13/12/2026. Tests fonctionnels sur smartphone et synchronisation entre deux membres restent à réaliser ; aucune validation fonctionnelle présumée.


### V1.10.182 — Vie de la maison
Maquette validée par Sylvain : grille 2 colonnes, 4/2/4 tuiles, gestion de la maison intégrée, accès WhatsApp restauré dans ce menu, droits existants conservés. CSS ciblée, pictogrammes existants vérifiés, versions app/CSS/cache 1282. Contrôle statique anti-Base64 des ajouts ; tests navigateur et publication Pages à confirmer. V181 encore non affichée sur smartphone : vérifier déploiement/cache. Repli 30e38f09f629904338f83f8077f0e80ff8565ce1. Reprise : lire registres, vérifier Pages, tester navigation et annuaire 181.


### V1.10.183 — fiches contacts compactes
Maquette validée, téléphone visible, actions pictogrammes SVG externes masqués couleur thème, commentaires repliés, source et notes dans détails, urgences cinq colonnes. Autorisations et transactions conservées. Contrôles statiques ressources et anti-Base64 ; syntaxe et navigateur à vérifier. Capture utilisateur confirme affichage V181 et boutons, pas les écritures. Repli 23a041041effaff58ff3f102f7642dbd22ea0913. Reprise : lire registres, vérifier Pages, tester V182/V183 et écritures Firebase.


### V1.10.184 — restauration ergonomique des procédures
Moteur V101 retrouvé intact. Capture V181 : collections apparemment vides, installation proposée. Affichage des six modèles repliables même avant installation, création directe, installation volontaire transactionnelle refusant écrasement des IDs existants, suppression du blocage local de réinstallation. Ordre, édition et coches locales UID conservés. Consignes techniques et clés à valider sur place ; aucun secret ajouté. Contrôle statique anti-Base64 ; compilation, Pages, transactions et tests smartphone à confirmer. Repli fb70867099145fa0767847db6468f71c78783e13. Reprise : lire registres, vérifier main, tester installation et déplacements, puis annuaire V183.


### V1.10.185 — refonte intégrale guide
Liste recherchable, consultation individuelle, édition séparée, progression, pictogrammes externes, retour historique, modèles installables individuellement même si procédure Test existe. Données et règles Firebase conservées. V184 affichée sur smartphone confirmée. Contrôle statique anti-Base64 ; syntaxe et tests navigateur/écritures/retour Android à valider. Repli 678f2adefd6c26ece765a204772d0fbd4cc521f2. Reprise : lire registres, vérifier déploiement unique, tester guide et annuaire.


### V1.10.186 — retrait Gestion des membres (prototype)
Demande Sylvain : supprimer la rubrique des réglages. Tuile, écran de simulation, création/bascule de profils fictifs et invitation fictive retirés ; ancien accès go('Membres') redirigé vers Réglages. Authentification et données Firebase inchangées. Contrôle statique absence des anciens appels et Base64 réussi ; syntaxe, navigation et publication à vérifier. Repli 5230f5d44da60dc568440bd24832c072f516cec3. Reprise : lire registres, vérifier main et Pages, tester V185/V186, annuaire et guide.


### V1.10.187 — Guide de la maison
Suppression recherche, navigation sur données déjà chargées pour le même UID, protection de pushState, actualisation serveur conservée pour écritures et bouton Actualiser. Cause exacte du clic non reproduite ; hypothèses historique/rechargement. Contrôle statique anti-Base64 et références ; tests navigateur, Firebase, Android et Pages à confirmer. Repli 3bd932e95a7ba8c03c2e47e94fb41bafdb651c70. Audit poids et nettoyage tourisme reportés ; conserver V186 fonctionnelle. Reprise : lire registres, vérifier main/Pages, tester ouverture, retour, cases et édition.


### V1.10.188 — Accès direct au guide
Tuile Vie de la maison vers Gestion (liste des procédures), ancien accès et historique redirigés. Écran intermédiaire non affiché ; texte historique du cerisier conservé dans houseGuide non appelé, emplacement futur à arbitrer. V187 conservée, Firebase inchangé. Contrôle statique références et anti-Base64 ; tests navigateur, Android et Pages à confirmer. Repli fd90fb81138ad974f71e36ed9af6d25c4a39932c.


### UI-HEADER-001 — Roue crantée intégrée au bandeau
Priorité faible, statut À FAIRE (prochaine mise à jour fonctionnelle). Demande Sylvain : supprimer fond blanc, bordure et relief du bouton Réglages, agrandir le pictogramme seul, couleur du thème actif, conserver cible tactile accessible et bandeau commun. Ressource SVG externe si nécessaire, aucun Base64. Vérifier huit thèmes et Android. Ne pas déclencher une publication dédiée uniquement pour ce détail.


### UI-GUIDE-002 — Suppression du bouton Actualiser
Priorité moyenne, statut À FAIRE lors de la prochaine mise à jour fonctionnelle, avec UI-HEADER-001. Accord Sylvain : supprimer la flèche circulaire, conserver crayon et plus ; assurer actualisation automatique à l'ouverture et après écriture, examiner écoute temps réel avec désabonnement à la sortie, préserver cases locales et édition. Tester deux comptes, navigation et non-régression. V188 affichée sur smartphone, accès direct et absence de recherche confirmés visuellement ; ouverture des fiches non encore confirmée.


### UI-GUIDE-003 — Barre des procédures réduite au bouton plus
Priorité moyenne, statut À FAIRE en V1.10.189 avec UI-GUIDE-002 et UI-HEADER-001. Décision Sylvain : supprimer également le crayon général (classement), ne laisser que le plus pour créer une procédure. Conserver édition individuelle dans chaque fiche ; préserver ordre existant, ne pas supprimer données ni fonctions de modification des étapes. Arbitrer ultérieurement un accès au classement si nécessaire. Aucun changement fonctionnel à ce stade.


### UI-GUIDE-003 — Arbitrage définitif
Décision Sylvain : conserver le classement des procédures et remplacer le crayon général par un pictogramme externe flèches haut/bas, libellé accessible Réorganiser les procédures. Annule la suppression du classement prévue précédemment. Barre : classement et plus uniquement ; crayon individuel inchangé. À intégrer en V189 avec UI-GUIDE-002 et UI-HEADER-001. Statut À FAIRE.


### V1.10.189 — UI-HEADER-001 / UI-GUIDE-002 / UI-GUIDE-003
Réalisé : roue crantée SVG externe 30px sans fond ni bordure, cible 44px ; classement par flèches externes, actualisation manuelle retirée, lecture serveur à l'ouverture de liste et après écriture, navigation fiche sur snapshot. Pas d'écoute temps réel permanente (reportée, éviter perturbation édition) ; test deux comptes à faire. Contrôle statique références et anti-Base64 ; syntaxe navigateur, huit thèmes, Android et Pages à confirmer. Repli 834f62f4dd1c2f9d458f9a22f5fb42bcce8e1983. Reprise : lire registres, vérifier main/Pages, tester guide et bandeau. DATAtourisme inchangé.


### UI-FINANCE-001 — Refonte gestion de la maison
À FAIRE, conception en cours. Page unique Documents / Dépenses, facture comme justificatif facultatif de dépense, documents non financiers indépendants. Demande Sylvain : sensibilisation explicite au stockage limité, portail principalement de consultation, éviter PDF lourds et accumulation de documents/photos. Propositions à valider : conserver plafond existant 1 Mo, compression photo, liens externes avec droits, indicateur volume si mesurable. Stockage actuel local, partage Firebase non réalisé ; ne pas présenter comme collaboratif avant validation. Préserver données existantes.


### UI-FINANCE-001 — Orientation retenue : registre familial des dépenses
À FAIRE. Remplace la refonte documentaire initiale : tuile Dépenses, accès direct, registre collaboratif Firestore des dépenses textuelles (libellé, catégorie, montant en centimes, date, payeur, auteur authentifié). Sensibiliser aux coûts réels et efforts de chacun, sans dette ni obligation calculée. Aucun dépôt de fichier/photo/PDF ; prévoir extension future facultative sans migration destructive. Préserver anciennes données locales et code documentaire en réserve ; arbitrer migration, règles Firestore et tests deux comptes avant validation. Texte proposé : Une maison que nous partageons. Aucun changement fonctionnel effectué.


### V1.10.190 — UI-FINANCE-001
Code registre partagé ajouté, anciennes données locales conservées sans migration, anciens accès redirigés. Règles additionnelles dans firebase-expenses-r190.rules.txt ; règles R181 actives fournies par Sylvain dans la conversation, fichier racine incomplet à ne pas publier. Compilation Firebase, tests deux comptes, syntaxe navigateur et Pages non validés. Repli 624a5db5a5387b4a269dfcabb50716b87b38081d. Reprise : lire registres, vérifier main, fournir règles complètes R181 + bloc R190, publier dans console et tester CRUD, refus non-membre, calendrier et guide.


### V1.10.191 — UI-LIFE-001 / candidate première livraison
Titre redondant retiré, trois groupes et dix tuiles conservés, hauteurs et espacements compacts adaptatifs, défilement autorisé. Aucun changement Firebase ni données. Contrôle statique : modification limitée au rendu Vie de la maison, CSS ciblée, références app/style/cache synchronisées, aucun nouvel encodage graphique. Tests navigateur/Android, affichage intégral, dépenses deux comptes et non-régression R190 à valider avant livraison. Repli e2019e3bff18a3b879623173f7227e6aeb8fd83a. Reprise : lire les deux registres, vérifier main et Pages, tester V191 sur smartphone, puis décider livraison Bruno. R190 publiée selon Sylvain.


## AUTH-SPLASH-001 — 14 décembre 2026 — migration domaine et salutation
Priorité haute. DNS et HTTPS accessibles sur https://ispagnac.latelierdescuriosites.fr ; domaine autorisé Firebase ispagnac-famille. Utilisateur confirme récupération du profil Sylvain via Outlook ; compte Google distinct préexistant, ne supprimer aucun compte. V1.10.192 : js/startup.js utilise observeIdentity et readFamilyNames par UID, salutation neutre pendant chargement/absence de profil/erreur, plus de prénom local Testeur dans le splash. index.html et sw.js cache 1292 actualisés. Commits 598a230, 8b4ffa4, 6fad2f8. Contrôle anti-Base64 des trois fichiers modifiés réussi ; tests navigateur, intégrité globale, publication Pages et validation utilisateur encore à effectuer. Vérifier salutation, durée, désactivation, compte sans profil, calendrier et PWA ; ne pas effacer ancien stockage. HTTPS obligatoire à confirmer. Reprise : lire les deux registres puis vérifier main/Actions/Pages et tester la nouvelle adresse avant NFC.

Validation utilisateur du 14/12/2026 — AUTH-SPLASH-001 : « Bonjour Sylvain » fonctionne sur le nouveau domaine. Anomalie de salutation clôturée ; tests de non-régression globaux et PWA encore à confirmer.


## PWA-ICON-001 — V1.10.193 — 14 décembre 2026
Harmonisation icônes avec le tracé existant images/logos/maison-ispagnac.svg, bleu ardoise #34495e sur crème #f5f0e5. SVG, PNG 192/512, PNG maskable 512, Apple Touch, favicon, manifeste et cache 1293, aperçu splash aligné sur splash principal déjà correct. Commit atomique eb48e1dd3745733aa66a64e75f705f1a8cb67963 sur main. Contrôle anti-Base64 des sources modifiées réussi ; PNG binaires séparés. Validation visuelle Android, publication Pages et non-régression globale en attente. Ancienne version conservée dans historique Git. Ne pas désinstaller ancienne PWA avant contrôle données locales. Reprise : vérifier Pages, installer nouveau domaine et confirmer icône et salutation.

Validation utilisateur 14/12/2026 : publication V1.10.193 confirmée, étape installation et identité graphique PWA smartphone validée par Sylvain. PWA-ICON-001 clôturée. Non-régression globale et HTTPS obligatoire restent à confirmer séparément. Prochaine étape : carte NFC Bruno.


## REC-NAV-001 — V1.10.194 — 14/12/2026
Priorité haute. Retour Android depuis une fiche recette : ajout d'un état historique enfant Nos recettes, retour interne par history.back(), restauration recherche/catégorie/terroir et défilement après remontage, navigation avant vers fiche via identifiant. Carte NFC et QR validés par Sylvain. Contrôle anti-Base64 des sources modifiées ; tests navigateur et publication à confirmer. Reprise : vérifier retour fiche → catalogue → page précédente, filtres, retour interne, navigation avant, recettes familiales et autres modules. Ne pas modifier Firebase.


## MOB-EV-001 — 14/12/2026 — Recherche recharge électrique
Priorité haute, anomalie bloquante avant livraison Bruno. Sylvain confirme carburants fonctionnels ; recharge sans résultats pour adresse, Ispagnac et GPS. Code js/mobility.js interroge ODRÉ bornes-irve avec coordonneesxy ; vérifier type géographique geo_point_borne, réponse API réelle et coordonnées consolidées. Cause non confirmée : accès API direct non vérifiable dans cet échange. Préserver moteur carburants, Firebase et données. Tester trois origines, filtre puissance, distance, carte/liste, erreur réseau et non-régression carburants ; contrôle anti-Base64, intégrité, version/cache et publication avant validation. Statut : diagnostic en cours, correctif non livré.


### MOB-EV-001 — V1.10.195
Correction ciblée : champ ODRÉ geo_point_borne documenté, lecture de ses coordonnées avec repli sur latitude/longitude consolidées, puissance inconnue distincte de zéro. Carburants, Firebase, interface et ressources graphiques inchangés. Version et cache 1295 synchronisés. Contrôle automatisé textuel anti-Base64 des sources modifiées et cohérence références réussi. Réponse API réelle non accessible depuis outil web ; syntaxe exécutée et tests navigateur/non-régression complète non confirmés. Validation requise : trois origines, puissance, carte/liste, carburants, publication Pages. Repli d446724f76f7e45a61b03e6d13c2f18dabd1f149. Statut : correctif préparé, validation en attente.


## REC-NAV-002 — V1.10.196 — 14/12/2026
Priorité haute. Régression signalée par Sylvain : clic fiche recette sans effet après REC-NAV-001. Protection de pushState par try/catch et référence explicite window.history ; ouverture indépendante de l'échec historique, retour interne de secours vers catalogue. Cause exacte non reproduite, hypothèse exception historique. Correctif recharge V195 préservé. Version/cache 1296 synchronisés. Contrôle textuel automatisé anti-Base64 et cohérence références ; syntaxe navigateur, clic réel, retour Android, filtres, recettes familiales, publication et non-régression globale non validés. Repli f703dc29f39e48aa8089aadfd8b7d1b24b284cee. Statut : correctif préparé, validation utilisateur et navigateur requise.


### MOB-EV-001 — réouverture après test V195/V196
Sylvain confirme recharge toujours inutilisable. Documentation ODRÉ : geo_point_borne parfois nul malgré coordonnées consolidées. Diagnostic GitHub Actions dédié : requête simple, requête géographique et rectangle numérique autour d’Ispagnac, codes HTTP, CORS et échantillons bornés. Aucun changement applicatif, version V196 conservée. Attendre résultats réels avant nouveau correctif. Statut : bloquant, non résolu.


### MOB-EV-001 — V1.10.197 — 14/12/2026
Diagnostic réel Actions 49380936922 réussi : API HTTP 200, CORS *, 154725 enregistrements ; recherche geo_point_borne 0, rectangle numérique 379 (rectangle de test, pas rayon exact). Coordonnées consolidées présentes, champ géographique nul dans échantillons. Correctif : rectangle englobant le rayon choisi calculé depuis origine, requête consolidated_latitude/longitude, distance à vol d’oiseau et filtre puissance existants conservés ; priorité aux coordonnées consolidées. Carburants et recettes V196 préservés. Cache/version 1297. Contrôle automatisé textuel anti-Base64 et cohérence références ; tests navigateur, recherche exacte par trois origines et non-régression globale restent à valider. Repli 29c9cf8c78807c6add3eb2d91cdd54fc6d866623. Statut : correction préparée sur résultats réels, validation en attente.


## MOB-ROUTE-001 — 14/12/2026 — Distances routières carburants et recharge
Priorité haute, demande Sylvain : remplacer la distance à vol d’oiseau affichée et le tri distance par une distance routière automobile ; présélection géométrique interne uniquement. Proposition : rayon maximal routier, durée estimée, calcul groupé ou service IGN Géoplateforme (itinéraire/isodistance) à comparer à OSRM matrix. Vérifier quotas, CORS, conditions d’usage, performance, distinction trajet le plus rapide/plus court, gestion des résultats sans itinéraire et confidentialité GPS ; ne jamais présenter une distance aérienne comme routière. Préserver prix carburants, puissance, carte/liste, trois origines et liens Waze/Maps. Tester cas gorges du Tarn avec détour important, rayon, tri, échecs et non-régression. V197 conservée, MOB-EV-001 à valider sur smartphone avant intégration. Statut : demandé, conception à valider, aucun changement applicatif.


### MOB-ROUTE-001 — V1.10.198
Moteur partagé carburants/recharge : présélection aérienne interne, matrice OSRM automobile FOSSGIS par lots de 40 coordonnées uniques, requêtes espacées de 1,1 s dans la page, timeout 20 s, distance du trajet le plus rapide et durée hors trafic, filtrage routier et tri existant, popup et liste. Résultats sans trajet exclus avec compteur explicite, pas de fausse distance routière. Coordonnées envoyées au service tiers FOSSGIS (journalisation fournisseur) ; service public sans SLA, usage familial modéré uniquement, attribution et lien correction carte. Pas de modification Firebase. Cache 1298. Contrôle textuel anti-Base64 et cohérence références ; workflow tests unitaires simulés et sonde réelle ajouté, résultats et validation smartphone à confirmer. Repli 3efb0de0bc3b19decdd6739161f65bc71559f590. Statut : développé, tests en attente.


## DOC-001 — ATC-Documents — 14/12/2026
Sylvain valide lancement prototype isolé moteur documentaire mutualisé : photos de séjours, notices, factures et autres documents depuis PWA, Firebase identité/index, Drive dédié Atelier des Curiosités stockage privé. Connecteur Drive accessible mais racine observée ne contient ni Ispagnac ni Atelier des Curiosités ; identité/compte/quota dédiés à confirmer avant écriture Drive. Aucun dossier créé, aucun partage modifié. Prototype local de préparation de fichiers dans prototype-documents/ ; aucune transmission, aucun stockage persistant. Paramètres proposés : photos souvenirs 1920px, documents originaux 20 Mo, droits auteur/admin. Passerelle serveur à construire et tester avec vérification jeton Firebase, appartenance et autorisations, OAuth Drive propriétaire côté serveur, secrets hors GitHub, stockage privé, limites quotas, contrôles MIME, retrait EXIF photos souvenirs, suppression cohérente, tests deux comptes et refus tiers. Ne pas utiliser Apps Script public sans validation sécurité et transport binaire. Ne pas modifier portail V198, Firebase ou données existantes. Reprise : lire registres, vérifier compte Drive exact et quota, choisir hébergement backend et OAuth, valider prototype puis transfert de fichier fictif privé. Statut : prototype de préparation uniquement, intégration non réalisée.


### DOC-001 — Jalon stockage Drive — 14/12/2026
Sylvain a reconnecté ChatGPT au compte Google dédié Atelier des Curiosités. Lecture racine confirmée (11 dossiers projets/services), aucun Drive partagé Workspace visible. Dossier 02 - Ispagnac initialement vide. Création idempotente et relecture réussies : Photos des séjours, Notices et équipements, Factures et justificatifs, Alertes et entretien, Recettes familiales, Documents généraux, Sauvegardes ; ATC-Documents sous 01 - Services mutualisés. Métadonnées de relecture : shared=false pour les huit dossiers. Droits écriture connecteur confirmés par création. Aucun transfert de fichiers, partage, déplacement ou changement de compte des applications historiques. Ne pas publier les identifiants des dossiers privés ni les secrets dans le dépôt ; configuration serveur séparée. Quota réel non confirmé. Ancien Drive personnel déconnecté de ChatGPT uniquement ; accès autonomes des applications historiques à inventorier avant migration ; partage ciblé vers le nouveau compte si nécessaire et autorisé. Prochaine action DOC-002 : passerelle privée authentifiée et test fichier fictif via PWA ; vérifier les possibilités d’hébergement, OAuth propriétaire, droits Firebase et limites. Prototype V0.1 local et portail V198 inchangés. Statut DOC-001 : arborescence et lecture/écriture connecteur réussies ; transfert depuis PWA non réalisé.


## DOC-002 — ATC-Documents V0.2 — passerelle laboratoire
Code serveur Node isolé atc-documents-server/ : vérification jeton Firebase avec révocation, email vérifié et members/{uid}.active, OAuth propriétaire Drive côté serveur, index Firestore atcDocumentsTest, import binaire 20 Mio et signatures de base, lecture/téléchargement authentifiés, suppression auteur/admin, origine HTTPS exacte. Dossier test privé dédié obligatoire ; secrets et IDs dans variables serveur, aucun dans GitHub. Portail V198 et règles Firebase inchangés. Tests unitaires de politique et syntaxe via workflow atc-documents-test.yml ; résultats à confirmer. Aucun déploiement ni transfert réel. Hébergeur Node HTTPS (Cloud Run proposé sans engagement), coût/quota, OAuth consentement, identité Admin/IAM, règles effectives collection test, quotas/rate limits et réconciliation orphelins, vérification des permissions et tests réels deux comptes restent à traiter avant ouverture. Reprise : lire registres et atc-documents-server/README.md, vérifier workflow, choisir hébergement et configurer secrets hors GitHub, créer dossier test privé, tester fichier fictif puis intégrer PWA. Statut : code laboratoire préparé, non opérationnel en production.


### DOC-002 — Jalon préparation déploiement — 14/12/2026
Workflow ATC Documents laboratoire run 49386082297 terminé avec succès (syntaxe, tests unitaires policy, anti-Base64 ; pas d'intégration réelle). Dossier privé 00 - Laboratoire Ispagnac créé sous 01 - Services mutualisés/ATC-Documents et vérifié shared=false ; ID à conserver en configuration serveur uniquement. Préparation Dockerfile, .dockerignore et guide DEPLOIEMENT.md. Cloud Run envisagé : facturation à approuver explicitement, min 0/max 1 instance, région européenne, authentification Firebase côté application, secrets via Secret Manager. Pas d'accès à la console Cloud ni de déploiement réalisé. Scope Drive.file préféré ; accès au dossier existant non garanti, prévoir sélection via Picker ou dossier créé par l'application et déplacement contrôlé, tester avant toute extension de scope. Mode OAuth externe Testing : refresh token Drive expire normalement après sept jours ; résoudre avant production. Déploiement strictement de laboratoire après contrôle des quotas, règles Firestore effectives, IAM, durcissement limites et réconciliation. Portail V198 inchangé. Prochaine action : Sylvain ouvre console Google Cloud avec compte dédié, vérifie projets et état facturation sans l'activer ; choisir projet/identité et hébergement. Ne pas demander de secrets dans le chat. Tests réels deux comptes et non-membre toujours à faire.


### DOC-003 — Alternative Apps Script sans facturation — 14/12/2026
Projet Cloud ATC Services atc-services-517720 créé par Sylvain, aucun compte de facturation associé ; ispagnac-famille sans facturation préservé. Console indique absence de droits administrateur sur compte de facturation. Cloud Run suspendu avant activation. Documentation officielle Apps Script HTML Service communication confirme transfert formulaire fichier Blob vers DriveApp sans Base64 applicatif ; doPost expose texte et ne constitue pas un transport binaire général garanti. Étudier formulaire hébergé Apps Script, essai privé propriétaire seulement dans dossier laboratoire existant, aucun accès anonyme, aucun document réel. Vérification Firebase et restitution privée PWA restent bloquantes, ne pas présenter comme solution intégrée. Sources https://developers.google.com/apps-script/guides/html/communication ; https://developers.google.com/apps-script/guides/web ; https://developers.google.com/apps-script/guides/services/quotas. Prochaine action : ouvrir script.google.com avec compte ATC, créer projet autonome de laboratoire, préparer essai Blob et vérifier permissions. Aucun changement de portail, facturation ou droits. Statut : étude et préparation, non déployé.


### DOC-003 — Test Apps Script → Drive réussi — 14/12/2026 21:52
Projet autonome ATC Documents créé par Sylvain avec compte dédié. Fonction testDrive exécutée depuis éditeur : accès au dossier privé 00 - Laboratoire Ispagnac, création TEST-ATC-DOCUMENTS.txt, journal succès en 3 secondes. Vérification indépendante via connecteur Drive : fichier présent, 32 octets, shared=false. Aucun déploiement Web, aucune facturation activée, aucune modification Firebase/PWA. Prochaine étape : formulaire HTML Service de laboratoire et réception Blob, déploiement de test réservé au propriétaire seulement, test image/PDF fictif avec contrôle de taille, MIME et confidentialité. Ne pas publier de liens privés ou identifiants de dossier dans GitHub ; Script Properties côté serveur. Authentification Firebase inter-origines et restitution des documents privés aux membres non résolues. Statut : accès Drive natif validé, transfert navigateur et intégration familiale non validés.


### DOC-003 — Premier transfert navigateur → Apps Script → Drive validé — 14/12/2026 22:34
Déploiement Apps Script privé propriétaire contact@latelierdescuriosites.fr, version laboratoire V0.3.1 diagnostic via /dev. Conflit multicomptes contourné par navigation privée avec seul compte ATC ; échecs Form upload failed puis réussite après changement apparent de permission cookies tiers (œil non barré sur capture ; causalité non démontrée isolément). Import PNG confirmé par formulaire et relecture indépendante du Drive : 1 170 515 octets des deux côtés, MIME image/png, shared=false, nom UUID. Pas de Base64 applicatif ; transport interne Google non inspecté. Aucun changement de facturation ni de PWA. Prochaines tâches : test PDF fictif, fiabiliser sessions et cookies sans dégrader sécurité, documenter source V0.3.1 sans IDs privés, contrôler signatures serveur et quotas, tester autorisations Firebase et consultation privée inter-origines avant accès familial. Ne pas ouvrir le déploiement au public. Statut : transfert propriétaire PNG validé, PDF et intégration familiale non validés.


### DOC-003 — PDF validé — 14/12/2026
Sylvain confirme import PDF réussi ; relecture indépendante du dossier laboratoire Drive : fichier application/pdf de 1 834 292 octets, shared=false. Limite actuelle 20 Mio côté navigateur et serveur ; ne pas tester fichier réel 130 Mo, rejet prévu. Essais progressifs 5/10/18–20 Mo sur fichiers fictifs facultatifs ; transfert reprenable des gros fichiers à étudier ultérieurement (DOC-004, priorité basse). Prochaine priorité : authentification Firebase et consultation privée sans connexion au compte propriétaire, tests de sécurité et sessions. Aucun changement de code, facturation ou PWA. Statut : PNG et PDF propriétaire validés, intégration familiale non validée.


## DOC-005 — ATC Documents V0.4 — authentification familiale, 14/12/2026
Priorité haute. Après validation PNG/PDF du propriétaire, préparation d'un contrôle lecture seule dans atc-documents-apps-script/Auth.gs : vérification auprès de Firebase Auth accounts:lookup puis lecture Firestore members/{uid} via le même jeton, vérification email et active. Clé Web Firebase via Script Properties, aucun secret ni jeton dans GitHub. Test initial refus du jeton absent depuis éditeur ; tests réels avec membre actif, inactif, non vérifié, autre projet et révocation restent à effectuer. Aucun changement de Code.gs/Index.html du laboratoire validé, aucun déploiement public, aucun changement de la PWA V198 ni de la facturation. La passerelle ne protège pas encore les opérations existantes : ne pas ouvrir le déploiement. Reprise : ajouter Auth.gs, exécuter testRejectMissingToken, configurer clé Web, préparer interface de test privée sans transmission de jetons par chat ou URL, vérifier droits et sessions puis intégrer contrôle à chaque opération. Statut : code préparé, non installé ni testé en réel.


### DOC-005 — Jalon Firebase 14/12/2026 22:53
Sylvain a installé Auth.gs dans le projet Apps Script privé. Test testRejectMissingToken réussi à 22:43 ; propriété FIREBASE_WEB_API_KEY configurée sans guillemets. Test testFirebaseConnection réussi à 22:53 : clé présente, HTTP 400 MISSING_ID_TOKEN attendu, API Identity Toolkit accessible depuis Apps Script. Ce résultat valide la connectivité et non un jeton réel, ni les droits Firestore. Prochaine étape : préparer un banc d'essai privé avec membre actif et non-membre, sans exposer de jetons, puis protéger chaque opération documentaire et vérifier révocation, confidentialité et quotas avant ouverture familiale. Aucun changement de portail ou de facturation. Statut : connectivité validée, authentification réelle et autorisations documentaires en attente.


### DOC-005 — Authentification réelle positive validée — 14/12/2026 23:10
Sylvain a installé le laboratoire AuthTest.html et la fonction testEmailAuthorization, avec route doGet page=auth en environnement privé /dev. Capture utilisateur : AUTHENTIFICATION REUSSIE, identité Firebase validée, accès familial autorisé pour un compte existant e-mail/mot de passe. Test positif utilisateur actif confirmé par interface ; pas de contrôle indépendant des logs serveur. Ancien alias de test absent de la liste Firebase observée ; ne pas supposer son existence. Le laboratoire fait transiter le mot de passe par Apps Script : supprimer cette méthode de test avant toute ouverture familiale, utiliser les jetons de session Firebase existants, jamais de mot de passe ni jeton dans le chat, logs ou dépôt. Prochaine étape immédiate : test négatif avec mot de passe volontairement incorrect sur le laboratoire privé (un seul essai), puis tester jeton valide d’un non-membre et révocation, protéger toutes les opérations Drive, vérifier transport et consultation privée inter-origines et quotas. Ne pas ouvrir le déploiement au public : importDocument reste non protégé par Firebase. Aucun changement de portail ou de facturation. Statut : test positif validé, autorisation documentaire de bout en bout non validée.


### DOC-005 — Test négatif identifiants validé — 14/12/2026
Sylvain confirme message « Authentification ou accès familial refusé » lors du test volontaire de mot de passe incorrect dans le laboratoire privé. Validation utilisateur, sans lecture indépendante des journaux. Tests non-membre authentifié, membre désactivé et révocation restent ouverts. DOC-006 V0.5 : réutilisation du jeton Firebase existant sans transit de mot de passe ; étudier transport inter-origines et restitution binaire privée sans Base64 applicatif, cookies tiers, quotas, puis protéger chaque opération côté serveur. Ne pas élargir les autorisations du déploiement actuel : importDocument reste non protégé. Retirer testEmailAuthorization et AuthTest à mot de passe avant toute exposition familiale. Préserver V198, facturation et données. Statut : tests positifs et négatifs initiaux validés ; intégration non réalisée.


## Point d'arrêt soirée du 14 décembre 2026 — ATC Documents
Sylvain souhaite interrompre les manipulations pour la nuit. Jalon stable : laboratoire Apps Script privé propriétaire, PNG/PDF importés et vérifiés dans Drive ; refus session absente, accès Firebase positif membre actif et refus mot de passe incorrect validés. Projet ATC Services créé sans facturation ; Firebase Spark et portail V198 préservés. Aucun accès familial ouvert. Code de laboratoire manuel non entièrement archivé dans GitHub : préserver les quatre fichiers actuels et ne pas les écraser sans sauvegarde. Priorité reprise DOC-006/007 : vérifier faisabilité transport sécurisé session Firebase et restitution binaire privée sans Base64, puis tests non-membre, désactivation/révocation, sécurisation de chaque opération ; retirer interface mot de passe expérimentale avant exposition. Ne pas modifier le portail de production avant validation. Aucun travail asynchrone promis.

Prompt de reprise : « Reprends ATC Documents pour Ispagnac dans didoun31770-ui/ispagnac-demo. Consulte REGISTRE-REPRISE.md et REGISTRE-A-FAIRE.md et vérifie HEAD. Reprends DOC-006 à partir des tests privés Apps Script/Firebase positifs et négatifs validés le 14 décembre 2026. Préserve Firebase Spark, le Drive privé et le portail existant. Étudie et teste le transport de session et la consultation privée sans Base64 ni mot de passe supplémentaire ; aucun déploiement public avant protection de toutes les opérations. N'engage aucune dépense sans autorisation. »


### DOC-006 — Reprise 15/12/2026
HEAD de reprise 05f0fd76a8dc7991ba38d4ec250da6bd88853ea8 vérifié, registres relus. Limite Apps Script : réponse Web HTML/texte, restitution binaire directe non prise en charge. OVH : pas d'hébergement mutualisé payant confirmé. Piste Workers Free pour transport HTTPS et flux binaires, étude consignée dans atc-documents-apps-script/DOC-006-TRANSPORT.md ; aucun compte ni déploiement créé. Prochaine action : prototype de contrôle de session seul, sans Drive ni mot de passe, puis tests de refus et évaluation OAuth. Préserver laboratoire privé existant et PWA. Sauvegarde exacte des quatre fichiers Apps Script toujours à effectuer. Statut : étude, pas de validation nouvelle.


### DOC-006 — Worker laboratoire V0.5.0 — 15/12/2026
Sylvain a créé le Worker atc-documents sur le compte ATC, quota affiché 100 000 requêtes/jour. Hello World visible dans aperçu Cloudflare, version initiale 708112b2. Source V0.5.0 préparée dans atc-documents-worker/worker.js : GET / indicateur public non sensible, POST /v1/session avec origine exacte et Authorization Bearer, API accounts:lookup puis Firestore membership ; aucun Drive, aucun mot de passe, aucun jeton dans URL ou journal applicatif. Clé Web Firebase à configurer comme variable Cloudflare. CORS n'est pas une authentification ; vérifier révocation, erreurs amont, quotas/abus et droits effectifs avant usage réel. Code à coller manuellement ; déploiement et tests réels non confirmés. Ne pas modifier le portail ni les droits Drive. Prochaine action : déployer le code laboratoire, tester GET /, configurer clé et tester refus sans jeton puis session réelle. Sauvegarde exacte Apps Script en attente.


### DOC-006 — Diagnostic V0.5.1 — 15/12/2026
Cloudflare V0.5.0 déployé, GET / 200 et absence de jeton 401 confirmés par captures. Secret initialement nommé par erreur avec la valeur de clé, supprimé ; nouveau secret FIREBASE_WEB_API_KEY enregistré puis version a0cd0d82 promue à 100 %. Faux jeton fictif : 503 Verification indisponible, donc branche configuration franchie mais exception non localisée. V0.5.1 préparée : étape et classe d'erreur bornées, statut amont et codes Firebase allowlistés, aucun détail brut, clé ou jeton retourné. Test réel encore à effectuer ; comparer aussi requête production hors aperçu. Ancienne clé Web apparue partiellement dans historique du tableau de bord : contrôler restrictions, ne pas recopier sa valeur. Aucun Drive ni PWA modifié. Sauvegarde Apps Script en attente.


### DOC-006 — Diagnostic compatibilité Cloudflare — 15/12/2026
V0.5.1 test utilisateur : HTTP 503, stage firebase-auth-fetch, kind TypeError. Documentation officielle Cloudflare https://developers.cloudflare.com/workers/configuration/compatibility-flags/ : redirect:error nécessite fetch_redirect_error pour date de compatibilité antérieure au 22/12/2026 ; sinon TypeError avant envoi. Cause probable à confirmer. Solution retenue : ajouter uniquement ce flag dans paramètres Exécution du Worker, promouvoir la version résultante si nécessaire, conserver secret et code V0.5.1, retester jeton fictif. Aucun changement de date globale, aucun suivi de redirection ni affaiblissement de sécurité. Aucun accès Drive. Test réel non encore validé.


### DOC-006 — V0.5.2 — 15/12/2026
Interface Cloudflare ne propose pas fetch_redirect_error (No labels found). V0.5.2 remplace les deux redirect:error par redirect:manual et rejette explicitement toute réponse 3xx avant traitement. Aucun suivi de redirection, aucune modification du secret, date ou droits. Contrôle statique : deux appels en manual et deux refus 3xx, absence de Data URI Base64. Tests runtime et déploiement à confirmer. Source : https://developers.cloudflare.com/workers/runtime-apis/fetch/ .


### DOC-006 — Communication Cloudflare Firebase validée — 15/12/2026
Sylvain confirme le résultat V0.5.2 : Session refusee, stage firebase-auth-error-body, upstreamStatus 400, reason INVALID_ID_TOKEN, pour le jeton fictif aaa.bbb.ccc. Correction redirect:manual validée sur ce parcours. Connectivité Identity Toolkit et rejet du jeton fictif validés par utilisateur ; session réelle, Firestore, validité complète de la configuration, révocation, non-membre et accès Drive restent à tester. Prochaine étape : banc de test sur origine Ispagnac utilisant le SDK Firebase existant et getIdToken, sans afficher ni copier le jeton, sans mot de passe supplémentaire ; vérifier les règles membres avant intégration. Aucun accès Drive ni changement de portail à ce stade. Préserver V0.5.2 et les versions antérieures.


### DOC-006 — Banc de test session réelle — 15/12/2026
HEAD vérifié, registres relus, modules js/firebase-auth.js et firebase-members.js et firestore.rules consultés : observeIdentity disponible, members/{uid} lecture propre utilisateur vérifié. Ajout isolé atc-session-test.html, atc-session-test.css, js/atc-session-test.js : session existante via observeIdentity/getIdToken(true), envoi Bearer exclusivement vers Worker ATC HTTPS fixe, sans affichage ni journal de jeton, sans formulaire de mot de passe, sans écriture Firestore/Drive. Origine officielle contrôlée, redirections refusées, aucun menu ni fichier existant du portail modifié. Contrôles statiques des références et absence Data URI/Base64 effectués ; test navigateur et publication Pages/OVH à confirmer. Test négatif non-membre et révocation restent ouverts. Page non indexable mais non secrète, à retirer après diagnostic. Vérifier également l'état de déploiement Apps Script historique avant usage familial.


### DOC-006 — Session réelle validée par Sylvain — 15/12/2026, 06:40
Publication de atc-session-test.html confirmée après 404 transitoire ; absence de session détectée avec bouton désactivé puis connexion familiale habituelle et test réel HTTP 200 — ACCÈS AUTORISÉ, session Firebase reconnue par Cloudflare, droits familiaux validés. Capture utilisateur à 06:40, portail affiché V1.10.198. Parcours positif V0.5.2 validé, aucun accès Drive activé. Tests de révocation et compte non habilité, limitation des abus, vérification des journaux, sécurisation du déploiement Apps Script historique et raccordement Drive restent ouverts. Prochaine étape : auditer le pont Apps Script existant et établir un accès serveur limité au dossier laboratoire sans lien public ni secret côté navigateur. Préserver les versions et ne pas modifier les règles Firestore. Prompt de reprise : Reprendre ATC Documents Ispagnac après validation positive DOC-006 V0.5.2, relire les deux registres et vérifier HEAD, réaliser les tests négatifs et préparer le raccordement Drive sécurisé.


## DOC-007 — Reprise et audit du 15/12/2026
HEAD de reprise 2d592d5fb9615f4cad6072d3bf0bef7ffac59cc6 vérifié, deux registres et source Worker V0.5.2 consultés. Connecteur Drive confirme ATC-Documents et sous-dossier 00 - Laboratoire Ispagnac non partagés ; cela ne constitue pas une autorisation OAuth du Worker. Aucune modification du portail, Firebase, Worker déployé ou Drive. DOC-007-A priorité haute : tester origine étrangère, méthode interdite, compte non membre, membre inactif, révocation, limitation des abus et journaux sans jetons. DOC-007-B priorité haute : autorisation Google côté serveur à portée minimale, vérifier accès dossier existant avec drive.file, aucun secret navigateur, aucune permission publique ; lecture seule initiale, contrôle de parent et refus raccourcis avant accès binaire, puis écritures séparées. DOC-007-C : sauvegarder quatre fichiers Apps Script privés et vérifier absence de déploiement public avant retrait du laboratoire mot de passe. Statut : audit réalisé, tests réels et OAuth en attente. Prochaine étape : test origine étrangère dans Cloudflare puis compte de laboratoire non membre ; ne pas toucher aux comptes familiaux existants. Reprise : lire registres, vérifier HEAD, conserver V0.5.2 et reprendre DOC-007-A/B/C. Aucun coût autorisé.


### DOC-007-A — Contrôles HTTP validés le 15/12/2026
Sylvain confirme A.01 origine étrangère HTTP 403, A.02 GET avec origine officielle HTTP 405, A.03 POST sans origine HTTP 403, sur Worker V0.5.2 actif. Résultats rapportés par utilisateur, sans réexécution indépendante. Aucun changement de code, Firebase ou Drive. Restent compte non membre, membre inactif, révocation, limitation des abus et journaux. Prochaine étape : compte Firebase de laboratoire distinct, email vérifié, sans document members, sans toucher aux comptes existants ni aux règles.


### DOC-007-A.04 — Compte non habilité, validé le 15/12/2026 à 07:28
Compte de laboratoire Savignac-Mona authentifié, adresse vérifiée (boutons de vérification disparus conformément à connexion.js), sans habilitation familiale prévue. Capture du diagnostic V0.5.2 en navigation privée : HTTP 403, droits familiaux refusés ; identité du compte confirmée ensuite par Sylvain. Courriel Firebase reçu, daté 07:14, après retard de réception de cause indéterminée ; aucun correctif applicatif nécessaire identifié. Second compte laboratoire Atelier des Curiosités créé, à nettoyer en fin d'essais avec le premier, sans toucher aux comptes historiques. Test A.04 validé par utilisateur, pas de réexécution indépendante. A.05 membre inactif, révocation, abus et journaux restent ouverts ; vérifier UID exact du compte recréé avant tout document members, ne jamais lui donner active:true pour le seul test inactif. Aucun changement de code ni de règles par l'assistant ; accès Drive du Worker toujours non configuré.


### DOC-007-A.05 — Membre inactif, 15/12/2026
Sylvain confirme création du document members correspondant au compte laboratoire Savignac-Mona avec active:false (booléen), puis HTTP 403 depuis le diagnostic V0.5.2 en navigation privée. Test rapporté par utilisateur, document non inspecté indépendamment. Aucun changement de code ni de règles par l'assistant. Prochaine étape : désactivation du compte laboratoire dans Authentication puis test de session ; distinguer refus de renouvellement côté SDK et rejet d'un jeton déjà émis côté Worker (ce dernier reste à tester séparément). Nettoyer ensuite les comptes et document de laboratoire uniquement. Limitation des abus, journaux et raccordement Drive restent ouverts.


### DOC-007-A.06 — Désactivation Firebase, 15/12/2026 à 07:34
Capture utilisateur du diagnostic V0.5.2 après désactivation du compte laboratoire Savignac-Mona : aucune session Ispagnac, bouton désactivé. Validation du comportement client uniquement ; aucun HTTP de rejet d'un jeton déjà émis observé. Test de révocation serveur distinct toujours ouvert, à réaliser avec jeton conservé uniquement en mémoire dans un banc isolé, sans affichage ni journalisation ; ne pas activer les droits familiaux de laboratoire sans nécessité et contrôle de l'isolement. Préserver comptes historiques, Worker V0.5.2 et règles. Limitation des abus, journaux, nettoyage laboratoire et raccordement Drive restent à effectuer. Aucun code modifié.


### DOC-007 — Non-régression session, 15/12/2026 à 07:35
Capture Sylvain en navigation normale : diagnostic V0.5.2 HTTP 200, droits familiaux validés, Drive non activé. Non-régression du parcours session positive validée par utilisateur après essais négatifs ; non-régression globale du portail non testée. Passage à DOC-007-B : préparer OAuth Google côté serveur en lecture seule sur laboratoire, vérifier projet ATC Services et activation API Drive, privilégier portée minimale et cloisonnement. Aucun changement Worker, portail, règles, partage Drive ou facturation. Révocation serveur des jetons déjà émis, abus, journaux, nettoyage comptes de laboratoire et sauvegarde Apps Script restent ouverts avant ouverture familiale.


### DOC-007-B.01 à B.04 — Configuration Google OAuth, 15/12/2026 à 08:22
Captures utilisateur : API Drive activée dans ATC Services (atc-services-517720). Métadonnées Drive vérifiées par connecteur : ATC-Documents et 00 - Laboratoire Ispagnac privés, propriété du compte ATC. IAM : compte ATC dispose des rôles oauthconfig.editor, serviceusage.serviceUsageViewer et owner après acceptation de l'invitation ; compte historique maintenu owner. Choix owner explicitement demandé par Sylvain pour simplifier administration, droits étendus à sécuriser par MFA ; aucun changement de partage Drive. Branding ATC Documents créé depuis compte ATC, audience externe/test, compte ATC ajouté selon confirmation utilisateur ; scope drive.file enregistré, client Web ATC Documents – Cloudflare Worker créé. URI callback prévu https://atc-documents.wispy-dust-cc1c.workers.dev/oauth/callback, origines JS vides selon procédure (configuration exacte à confirmer sans montrer de secret). Callback non implémenté, aucune autorisation Drive accordée au Worker. Prochaine étape : conserver client ID et secret dans Cloudflare Secrets uniquement ; concevoir flux propriétaire à usage unique avec state, PKCE, contrôle de l'identité et stockage serveur sécurisé du refresh token, sans exposer de code/jeton dans logs ou navigateur. Vérifier portée drive.file sur dossier existant et durée de refresh token en mode test avant exploitation. Préserver V0.5.2 ; contrôles révocation serveur, abus et journaux toujours ouverts. Aucune facturation activée selon procédure, non vérifiée indépendamment. Aucun code applicatif modifié.


### DOC-007-B.05 — Point de reprise du 15/12/2026
Sylvain confirme avoir ajouté GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET comme secrets Cloudflare du Worker atc-documents, sans communiquer leurs valeurs. Présence simultanée des trois variables (avec FIREBASE_WEB_API_KEY) et version active à vérifier ; aucun test de non-régression après ajout encore confirmé. Aucun changement de code applicatif. Préserver Worker V0.5.2 et portail. Prochaine étape : préparer et tester un flux OAuth propriétaire isolé, state à usage unique, PKCE, contrôle de l'identité, stockage serveur sécurisé du refresh token ; vérifier durée de validité en mode test, accès drive.file au dossier laboratoire existant et refus hors périmètre. Aucun accès Drive effectif confirmé. Révocation serveur, abus, journaux, nettoyage comptes laboratoire et sauvegarde Apps Script restent ouverts. Aucun secret dans les registres. Prompt de reprise : Reprends ATC Documents Ispagnac DOC-007-B.05. Consulte les deux registres et vérifie HEAD. Google Cloud ATC Services, API Drive, audience test, scope drive.file et client OAuth Web configurés ; deux secrets Google ajoutés dans Cloudflare selon Sylvain. Préserve V0.5.2 et Firebase, vérifie non-régression session, développe et teste le flux OAuth isolé sans exposer de secrets ni modifier le portail familial. Aucune facturation sans autorisation.


### DOC-007-B.06/B.07 — 15/12/2026
Sylvain confirme HTTP 200 après ajout des deux secrets Google : non-régression du parcours session positive validée par utilisateur, pas de réexécution indépendante. HEAD de reprise b72c0af74dcbaba36058f3ab4b20769e475d3438. V0.6.0 isolée dans atc-documents-worker/oauth-worker.mjs, V0.5.2 inchangée. Flux propriétaire state transactionnel à usage unique, PKCE S256, contrôle compte Drive, chiffrement AES-GCM et sonde privée limitée au dossier laboratoire ; aucune opération documentaire familiale. Guide OAUTH-LAB.md. Code préparé, contrôle statique anti-Data URI effectué ; tests runtime, configuration Durable Object SQLite Free, secrets supplémentaires, banc propriétaire, déploiement et consentement réels restent à faire. Ne pas activer la facturation. Journaux callback à sécuriser avant déploiement. Révocation serveur, abus, nettoyage et sauvegarde Apps Script toujours ouverts. Reprise : lire les deux registres et OAUTH-LAB.md, vérifier HEAD, conserver worker.js V0.5.2, préparer tests et configuration Cloudflare gratuite avant déploiement ; vérifier le périmètre drive.file sans l'élargir. Aucun secret ni ID privé dans GitHub.


### SCALEXTRIC-JAGUAR-001 — 15/12/2026 — priorité haute, en cours
Maillage Jaguar XK120 FHC V0.1 transféré dans images/jeux/bruno-jaguar-mesh.js, commit 6bb5c7552c17d77e132a0ab27089d3edc1c33400. Syntaxe et absence Base64 contrôlées avant transfert. Aucun raccordement actif, Caterham préservée. Restent mutualisation WebGL, sélecteur Réglages > Atelier Scalextric (Caterham/Jaguar/alternance par défaut locale), fallback, cache PWA, tests navigateur et validation utilisateur. Reprise : lire les deux registres, vérifier main, inspecter js/bruno-lotus.js, js/app.js, index.html et sw.js, raccorder sans modifier le splash général ni les données utilisateur.


### SCALEXTRIC-JAGUAR-001 — V1.10.199 — intégration réalisée, validation en attente
Maillage Jaguar et SVG de secours, moteur WebGL paramétré, choix local Caterham/Jaguar/alternance par défaut, cache v1299. Commits applicatifs a9bb23f/d88650d/865f33e/05ae6f9/7c296d8. Contrôle statique anti-Base64 images effectué sur modifications ; syntaxe runtime, rendu, CI, déploiement, trois modes, retour Android et non-régression à vérifier. Repli avant intégration d348c63eb6a86f14613c0a45b53d70fded38cf0a. Reprise : lire registres, vérifier main et Actions, tester V199 sur le portail, corriger géométrie selon retour utilisateur. Aucun changement Firebase.


### SCALEXTRIC-JAGUAR-002 — V1.10.200 — 15/12/2026
Utilisateur confirme publication V199 sur domaine public, refuse rendu Jaguar et signale délai pictogramme Android avant splash HTML. V200 diffère construction du maillage à l'entrée Jaguar, Caterham par défaut pour préférences non définies (choix existants conservés). Commits 29bc3df/2d4a8a8/5da29bc/ab20475. Contrôle statique anti-Base64 effectué, déploiement et chronométrage réel à confirmer. Refaire Jaguar sur prévisualisation indépendante à partir des trois photos originales, obtenir validation visuelle explicite avant nouvelle intégration. Ne pas modifier le splash ni les données utilisateur sans diagnostic. Reprise : lire registres, vérifier HEAD et publication, récupérer photos originales et modèle Caterham de référence, préparer aperçu interactif hors portail.


### SCALEXTRIC-JAGUAR-003 — 15/12/2026 — abandon validé par Sylvain
Études V0.1 à V0.8 non validées. Restauration exacte des quatre fichiers applicatifs V1.10.198 depuis b72c0af74dcbaba36058f3ab4b20769e475d3438, suppression des deux ressources Jaguar, conservation des fichiers ATC Documents et de l’historique. Contrôle statique absence d’images Base64 et références Jaguar dans les fichiers restaurés réussi. Publication et test Android (durée pictogramme avant splash, Caterham, réglages) à confirmer. Reprise : lire registres, vérifier HEAD et Actions, tester V1.10.198 sur domaine public ; ne pas réintégrer Jaguar sans nouvelle décision explicite.


### DOC-007-B.08 — 15/12/2026 — Préparation Wrangler et compilation à blanc validées
Sylvain confirme Node v26.13.1, Wrangler 4.173.1, connexion OAuth Cloudflare et lecture des trois noms de secrets. Version active de restauration 71840ff3-5c2e-483c-aaab-9915325714a0, compatibilité 2026-12-15. Répertoire Windows ATC-Documents, sources worker.js et oauth-worker.mjs récupérées au commit bba89254b7e1a7f687c6ac935f92e7fd1d695df2. Configuration locale wrangler.jsonc : keep_vars true, observability disabled, OAUTH_STORE/OAuthStore, migration new_sqlite_classes v1. Dry-run utilisateur réussi : 14,51 KiB / gzip 4,40 KiB, binding reconnu, aucun déploiement. Compilation seulement, pas de test runtime ni validation du plan Free. Prochaine étape : vérifier plan gratuit, paramètres effectifs et journaux, tests locaux avec données fictives, puis configuration des secrets supplémentaires et banc propriétaire avant déploiement. Ne pas lancer deploy réel sans ces contrôles. V0.5.2, Firebase et portail préservés. Aucun coût engagé. Reprise : lire registres, vérifier HEAD, reprendre DOC-007-B.08 après dry-run réussi, conserver version de restauration et ne pas communiquer de secrets.


### DOC-007-B.08 — Offre gratuite confirmée, 15/12/2026 18:40
Capture du tableau de bord Cloudflare Facturation > Abonnements : Workers Free actif, aucun moyen de paiement enregistré, proposition Workers Paid non souscrite. Contrôle du plan gratuit validé visuellement. Aucun changement de facturation, aucun déploiement. Prochaine étape : tests locaux du Worker V0.6.0 avec données fictives et contrôle des journaux, puis configuration des secrets supplémentaires. Conserver V0.5.2 active et point de restauration 71840ff3-5c2e-483c-aaab-9915325714a0. Ne pas publier de secrets ni activer d'offre payante.


### DOC-007-B.09 — 15/12/2026 — Tests locaux et préparation automatisée
Sylvain confirme démarrage Wrangler local, réponse V0.6.0, refus origine absente, HTTP 401 sans jeton, HTTP 405 GET session, refus hôte local OAuth ; arrêt serveur confirmé curl erreur 7. Suite oauth-test.mjs ajoutée : tests Node natifs avec stockage transactionnel simulé et Google simulé, sans réseau ni secrets réels ; tests à exécuter par Sylvain. Ne constitue pas un test SQLite réel ni une validation OAuth production. Prochaine étape : exécuter node --test oauth-test.mjs, traiter erreurs, tester SQLite réel et contrôles propriétaire/Firebase, journaux et configuration avant déploiement. Aucun déploiement ni dépense. Repli Cloudflare 71840ff3-5c2e-483c-aaab-9915325714a0. Reprise : lire registres, vérifier HEAD, récupérer oauth-test.mjs et exécuter les tests.


### DOC-007-B.09 — Suite simulée validée par Sylvain, 15/12/2026
Node --test oauth-test.mjs : 6 tests réussis, 0 échec, 0 ignoré, durée 365.8565 ms. Contrôles HTTP, PKCE S256, state invalide/expiré/rejoué, chiffrement et intégrité, compte Google et scope incorrects, dossier partagé, absence de credential. Données fictives, stockage transactionnel simulé ; aucun accès Google ou Firebase réel. Validation utilisateur sur Windows. Restent tests SQLite réel, contrôle propriétaire avec Firebase, révocation serveur, vérification journaux, configuration complémentaire et consentement réel. Aucun déploiement, aucune dépense. V0.5.2 active préservée. Reprise DOC-007-B.10 : tester le Durable Object SQLite local sans secrets réels, puis vérifier les protections avant déploiement.


### DOC-007-B.10 — Banc SQLite local préparé
Ajout sqlite-test-worker.mjs et wrangler.sqlite-test.jsonc, banc distinct exclusivement local, aucune modification de worker.js, oauth-worker.mjs ni configuration production. Test du moteur SQLite réel (lecture/écriture et rollback), stockage state OAuth réel, refus double démarrage, state invalide/expiré, concurrence et absence de credential. Données fictives, aucune requête Google/Firebase attendue ; ne jamais déployer le banc. Exécution locale avec wrangler dev --local --config wrangler.sqlite-test.jsonc --ip 127.0.0.1 --port 8787 ; GET /test. Résultat attendu 9 contrôles, aucun échec. Tests encore à exécuter. Prochaine étape : vérifier résultat puis contrôles propriétaire/Firebase et préparation sécurisée du déploiement. Aucun coût engagé.


### DOC-007-B.10 — Validation SQLite locale, 15/12/2026
Sylvain confirme 9 contrôles réussis, 0 échec sur banc Wrangler SQLite local : lecture/écriture, rollback, création state OAuth, empreinte stockée, refus double démarrage, state invalide et expiré, sérialisation des démarrages concurrents, refus sonde sans credential. Cumul 6 tests simulés et 9 contrôles SQLite locaux réussis. Aucun secret réel ni échange Google dans ces essais. V0.5.2 en production préservée, aucun déploiement ni dépense. Prochaine étape DOC-007-B.11 : arrêter banc local, tester contrôle propriétaire Firebase (y compris refus de non-propriétaire, jeton invalide, révocation), vérifier journaux et préparer configuration privée complémentaire avant déploiement. Reprise : lire registres, vérifier HEAD, ne jamais déployer le banc SQLite.


### DOC-007-B.11 — Configuration privée et non-régression, 15/12/2026
Sept noms de secrets confirmés visuellement dans Cloudflare Production : FIREBASE_WEB_API_KEY, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ATC_TOKEN_KEY, ATC_OWNER_GOOGLE_EMAIL, ATC_OWNER_FIREBASE_UID, ATC_LAB_FOLDER_ID. Valeurs confidentielles non inspectées, ni copiées dans GitHub. Erreur API Wrangler 10013 à deux reprises pour l'adresse propriétaire, puis messages de doublon/Réessayer dans le tableau de bord ; actualisation confirme présence des secrets. Cause indéterminée, ne pas recréer. Sylvain confirme ensuite HTTP 200 au banc de session, droits familiaux validés, Drive non activé : non-régression positive après ajouts. Aucun déploiement du code V0.6.0. Prochaine étape : identifier dernière version active et vérifier sept noms de secrets de cette version, contrôler observabilité/journaux, tests propriétaire et révocation avant déploiement OAuth. Conserver référence de repli initiale 71840ff3-5c2e-483c-aaab-9915325714a0 ; identifier également repli V0.5.2 avec les sept secrets. Aucun coût engagé. Reprise : lire registres, vérifier HEAD, reprendre DOC-007-B.11 après HTTP 200, ne pas recréer les secrets ni déployer avant contrôles.


### DOC-007-B.12 — V0.5.2 avec sept secrets active et validée, 15/12/2026
Wrangler a révélé que les trois derniers secrets étaient dans des versions non déployées, malgré leur présence au tableau de bord. Ancienne version active c97fa164-2510-4c73-a449-f0ad40250382 : quatre secrets. Version 2b6f522c-a55f-4c4f-8bd0-db72a6284c65 : sept noms vérifiés via versions view ; promotion à 100 % réussie via versions deploy (2,08 s), logpush false, observability et tail consumers skipped. Sylvain confirme ensuite HTTP 200 au banc Firebase, droits familiaux validés, Drive non activé. Nouveau point de restauration V0.5.2 : 2b6f522c-a55f-4c4f-8bd0-db72a6284c65. Aucun secret à recréer. Aucun déploiement V0.6.0 ni dépense. Prochaine étape DOC-007-B.13 : vérifier observabilité, traces, tail consumers et confidentialité des URLs OAuth, renforcer et tester contrôle propriétaire/révocation puis préparer déploiement contrôlé. Reprise : lire registres, vérifier HEAD, conserver point de restauration, ne pas déployer le banc SQLite.


### DOC-007-B.13/B.14 — 15/12/2026 — confidentialité et renforcement propriétaire
Captures Cloudflare Production : Workers Observability, Journaux Workers, Traces, Problèmes désactivés ; aucune destination d'export visible, Logpush false confirmé antérieurement. Tail consumers effectifs restent à vérifier ; ne pas lancer de tail pendant OAuth. V0.6.1 : routes OAuth propriétaire interrogent directement accounts:lookup puis Firestore, vérifient UID serveur/claims, projet, issuer, dates et auth_time >= validSince (absence/incohérence refusée), refus par défaut ; /v1/session et worker.js V0.5.2 inchangés. Sources https://firebase.google.com/docs/reference/rest/auth et https://firebase.google.com/docs/auth/admin/manage-sessions. Suite owner-test.mjs avec sept groupes de tests fictifs ; tests non exécutés. Ne pas considérer révocation réelle validée avant test dédié ; ne pas désactiver le compte propriétaire. Prochaine étape : récupérer oauth-worker.mjs et owner-test.mjs, exécuter node --test oauth-test.mjs owner-test.mjs puis dry-run. Vérifier également callback en cours lors d'une révocation, banc propriétaire et confidentialité avant ouverture réelle. Point de restauration 2b6f522c-a55f-4c4f-8bd0-db72a6284c65. Aucun déploiement ni dépense.


### DOC-007-B.14 — Validation automatisée V0.6.1, 15/12/2026
Sylvain confirme node --test oauth-test.mjs owner-test.mjs : 13 tests réussis, zéro échec/annulation/ignoré, durée 346.0476 ms. Contrôles OAuth et propriétaire/révocation simulés validés ; cumul avec neuf contrôles SQLite locaux précédents : 22 contrôles réussis, SQLite à revalider si modification de son code. Aucun échange Firebase/Google réel dans cette suite. Prochaine étape : dry-run V0.6.1, préparer et contrôler diagnostic propriétaire, vérifier consommateurs de journaux et révocation réelle avant autorisation OAuth. V0.5.2 active, sept secrets, repli 2b6f522c-a55f-4c4f-8bd0-db72a6284c65. Aucun déploiement ni dépense. Reprise : lire registres, vérifier HEAD, reprendre DOC-007-B.14 après 13 tests réussis, ne pas recréer les secrets ni déployer le banc SQLite.


### DOC-007-B.15 — Compilation V0.6.1 et interface propriétaire préparée
Sylvain confirme dry-run V0.6.1 : 15,79 KiB / gzip 4,58 KiB, OAUTH_STORE reconnu, aucun déploiement. Page isolée atc-oauth-admin.html, CSS et module js séparés, réutilisation observeIdentity/getIdToken(true), contrôle serveur propriétaire, validation stricte URL Google avant navigation, aucun affichage ou stockage applicatif de jetons, no-referrer, CSP, aucun lien ajouté aux menus. Contrôle statique des ressources et absence Data URI graphique. Publication et test navigateur à confirmer ; CSP et dépendances Firebase à vérifier en réel. Worker V0.5.2 actif inchangé. Prochaine étape : vérifier page publiée, refus 404 attendu tant que V0.6.1 non déployée, finaliser contrôles callback/révocation et consommateurs de journaux avant consentement. Aucun coût engagé. Reprise : lire registres, vérifier HEAD, reprendre DOC-007-B.15 après dry-run, tester interface isolée sans autoriser Google tant que contrôles restants non validés. Repli 2b6f522c-a55f-4c4f-8bd0-db72a6284c65.


### DOC-007-B.16 — 15/12/2026 — Retour OAuth renforcé V0.6.2
Page propriétaire publiée, session détectée par Sylvain ; message passerelle indisponible avant activation OAuth attendu, cause précise non isolée. V0.6.2 : session Firebase d'origine temporairement chiffrée AES-GCM (contexte distinct), state à usage unique, effacement de la session lors de la consommation du state et nettoyage des states expirés via alarme Durable Object. Revalidation propriétaire avant échange Google puis avant commit du refresh token ; refus si révoqué ou inaccessible. Fenêtre de concurrence résiduelle entre dernière vérification distante et commit, pas de transaction distribuée. Aucun changement worker.js V0.5.2 ni menus. Tests simulés complétés, banc SQLite adapté, résultats à confirmer. Prochaines étapes : récupérer les trois fichiers modifiés, exécuter tests Node et SQLite puis dry-run. Vérifier consommateurs de journaux et révocation réelle avant consentement ; ne pas désactiver le propriétaire. Repli 2b6f522c-a55f-4c4f-8bd0-db72a6284c65. Aucun déploiement ni dépense. Reprise : lire registres, vérifier HEAD, reprendre tests V0.6.2, ne jamais déployer banc SQLite.


### DOC-007-B.16 — Validation Node V0.6.2, 15/12/2026
Sylvain confirme node --test oauth-test.mjs owner-test.mjs : 16 réussis, 0 échec, 0 annulation, 0 ignoré, durée 272.6182 ms. Révocation simulée avant callback et pendant échange Google, chiffrement temporaire Firebase et non-régression validés sur données fictives. Prochaine étape : revalider banc SQLite modifié en local, puis compilation dry-run V0.6.2. Révocation réelle et consommateurs de journaux restent à vérifier avant consentement. V0.5.2 active, sept secrets, repli 2b6f522c-a55f-4c4f-8bd0-db72a6284c65. Aucun déploiement ni dépense. Reprise : lire registres, vérifier HEAD, reprendre DOC-007-B.16 après les 16 tests réussis, ne jamais déployer le banc SQLite.


### DOC-007-B.16 — Échec du banc SQLite V0.6.2 et correction du banc, 15/12/2026
Sylvain rapporte 2 contrôles réussis (lecture/écriture et rollback) puis échec OAuth state creation. Cause probable à confirmer : le banc SQLiteTestStore enveloppe OAuthStore mais ne déclarait pas de gestionnaire alarm(), requis par setAlarm() nouvellement utilisé. Correction limitée au banc local : délégation alarm() vers OAuthStore, nettoyage deleteAlarm() en fin de test, diagnostic HTTP borné. Aucun changement du Worker V0.6.2 ni du socle V0.5.2. Résultat de la correction non validé ; retélécharger seulement sqlite-test-worker.mjs, relancer le banc local et vérifier 9/9. Aucun déploiement, aucune dépense. Les 16 tests Node précédents restent acquis sur code inchangé. Prochaine étape après validation : dry-run et contrôles restants avant consentement. Ne jamais déployer le banc.


### DOC-007-B.16 — Validation SQLite V0.6.2, 15/12/2026
Sylvain confirme 9/9 contrôles SQLite locaux réussis, zéro échec après correction du gestionnaire alarm() du banc : lecture/écriture, rollback, création OAuth HTTP 200, hash state, refus doublon, state invalide et expiré, concurrence, absence credential. Cumul 25/25 contrôles (16 Node + 9 SQLite). Le déclenchement effectif de l'alarme à échéance et la révocation réelle n'ont pas été testés. Prochaine étape : arrêter le banc local puis npx wrangler deploy --dry-run (configuration production, sans déploiement). Vérifier consommateurs de journaux et contrôles réels avant consentement. V0.5.2 active, sept secrets conservés. Aucun coût ni déploiement. Reprise : lire les deux registres et HEAD, reprendre après validation 25/25, compiler V0.6.2 sans déployer le banc.


### DOC-007-B.17 — Compilation finale V0.6.2, 15/12/2026
Sylvain confirme npx wrangler deploy --dry-run --config wrangler.jsonc : 17,14 KiB / gzip 4,84 KiB, OAUTH_STORE (OAuthStore) reconnu, sortie dry-run sans erreur. 25/25 contrôles précédemment réussis. Avertissement cf informatif. Incident interactif du banc local résolu par nouvelle fenêtre CMD. Aucun déploiement. Restent vérification consommateurs de journaux effectifs, contrôle réel propriétaire et non-propriétaire, nettoyage à échéance et révocation réelle avant consentement. V0.5.2 active, sept secrets préservés, repli 2b6f522c-a55f-4c4f-8bd0-db72a6284c65. Reprise : lire registres et HEAD, reprendre DOC-007-B.17 après dry-run validé, vérifier paramètres de confidentialité Cloudflare avant déploiement contrôlé. Ne jamais déployer le banc SQLite.


### DOC-007-B.17 — Préparation du repli compatible avec la migration SQLite, 15/12/2026
Sylvain confirme Production : Journaux Workers, Traces, Problèmes désactivés et aucune destination d'export ; fichier local wrangler.jsonc : observability.enabled=false, aucune ligne tail_consumers/logpush. Tail consumers effectifs non vérifiés par API ; offre Free, documentation réservant Tail Workers aux offres payantes ; ne pas lancer de tail pendant OAuth. ATTENTION : Cloudflare interdit le rollback direct traversant une migration de classes Durable Object (https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/). La version 2b6f522c-a55f-4c4f-8bd0-db72a6284c65 est valide avant migration mais ne suffit pas comme repli après migration. Préparer un point d'entrée de secours exportant default de worker.js V0.5.2 et OAuthStore de oauth-worker.mjs, configuration identique sauf main, puis compiler à blanc. Stratégie proposée : déployer d'abord ce socle avec migration v1, vérifier HTTP 200 et secrets, enregistrer son ID comme nouveau repli compatible, puis seulement déployer V0.6.2 sans nouvelle migration. Aucun déploiement à ce stade. Ne pas consentir à Google avant contrôles réels restants. Reprise : préparer et tester le socle de secours avant migration ; ne jamais déployer le banc SQLite.


### DOC-007-B.17 — Compilation du socle de secours validée, 15/12/2026
Sylvain confirme la création locale de rollback-worker.mjs (réexport de default worker.js V0.5.2 et OAuthStore) et wrangler.rollback.jsonc (copie de la configuration production avec seul main remplacé). Dry-run : 14,81 KiB / gzip 4,34 KiB, OAUTH_STORE reconnu, aucun échec. Fichiers sauvegardés dans atc-documents-worker/ sur main ; absence de Data URI graphique contrôlée. Compilation seulement, pas encore de validation runtime du socle ni de migration réelle. Prochaine étape : npx wrangler deploy --config wrangler.rollback.jsonc ; vérifier résultat, sept noms de secrets et HTTP 200 au banc session, enregistrer ID de version de repli compatible avec v1. Ne pas déployer le banc SQLite, ne pas autoriser Google, ne pas activer de facturation. Ancienne V0.5.2 reste active avant migration. Le repli direct vers version antérieure à la migration est interdit par Cloudflare.


### DOC-007-B.17 — Migration v1 et déploiement du socle de secours, 15/12/2026
Sylvain confirme npx wrangler deploy --config wrangler.rollback.jsonc : 14,81 KiB / gzip 4,34 KiB, OAUTH_STORE/OAuthStore reconnu, upload 4,30 s, déploiement 1,66 s ; version active 2502b34f-ffae-4f5f-aaef-aa730b0652fd. Socle V0.5.2 avec export de la classe OAuthStore, routes OAuth non activées. Migration v1 appliquée avec succès de déploiement ; repli compatible à confirmer par test session réel et vérification des sept noms de secrets. Avertissement : preview_urls absent, prévisualisations activées par défaut ; désactiver explicitement les Preview URLs dans les deux configurations avant activation OAuth, ne pas désactiver workers.dev. Ancien ID 2b6f522c-a55f-4c4f-8bd0-db72a6284c65 historique, rollback direct incompatible avec migration. Prochaine étape : banc session HTTP 200, vérifier sept secrets, puis configurer preview_urls=false et préparer V0.6.2 sans nouvelle migration. Aucun consentement Google ni option payante activée. Ne jamais déployer le banc SQLite.


### DOC-007-B.17 — Non-régression réelle du socle de secours, 15/12/2026
Sylvain confirme banc de session après migration v1 : HTTP 200 — ACCÈS AUTORISÉ, session Firebase reconnue par Cloudflare, droits familiaux validés, aucun accès Drive activé. Nouveau repli compatible avec migration et testé en réel : 2502b34f-ffae-4f5f-aaef-aa730b0652fd. Reste vérifier sept noms de secrets et désactiver Preview URLs avant activation V0.6.2. Aucun consentement Google. Tests propriétaire/non-propriétaire, révocation réelle et nettoyage à échéance restent à effectuer avant consentement. Ne jamais déployer le banc SQLite.


### DOC-007-B.17 — Sept secrets conservés et Preview URLs désactivées dans la configuration, 15/12/2026
Sylvain confirme wrangler secret list : ATC_LAB_FOLDER_ID, ATC_OWNER_FIREBASE_UID, ATC_OWNER_GOOGLE_EMAIL, ATC_TOKEN_KEY, FIREBASE_WEB_API_KEY, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, tous secret_text. Valeurs non consultées. Repli 2502b34f-ffae-4f5f-aaef-aa730b0652fd validé session et noms des secrets. Fichiers atc-documents-worker/wrangler.jsonc et wrangler.rollback.jsonc sur main modifiés uniquement pour preview_urls=false ; workers_dev=true, migration v1, keep_vars et observabilité inchangés. Contrôle absence Data URI graphique. La modification n'est pas encore appliquée en production. Source : https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/. Prochaine étape : synchroniser les deux configurations locales, appliquer au socle de secours, vérifier ID et absence de prévisualisations, puis poursuivre V0.6.2 sans consentement Google. Aucun ajout de secret ni coût.


### DOC-007-B.17 — Socle de secours sans Preview URLs déployé, 15/12/2026
Sylvain confirme déploiement wrangler.rollback.jsonc avec preview_urls=false : 14,81 KiB / gzip 4,34 KiB, OAUTH_STORE reconnu, upload 6,46 s, déploiement 1,72 s, version fd434361-93fd-4fab-b536-f09a88ca17e3. Wrangler confirme Preview URLs still disabled et workers.dev principal actif ; avertissement informatif attendu, ne pas réactiver les prévisualisations. Nouveau point de restauration à valider par HTTP 200 après ce déploiement ; précédent repli testé 2502b34f-ffae-4f5f-aaef-aa730b0652fd. Ensuite déployer V0.6.2 avec wrangler.jsonc, vérifier session et contrôle propriétaire avant consentement. Aucun OAuth Google lancé ni dépense autorisée. Ne jamais déployer le banc SQLite.


### DOC-007-B.17 — Repli définitif pré-OAuth validé, 15/12/2026
Sylvain confirme HTTP 200 — ACCÈS AUTORISÉ, session Firebase reconnue par Cloudflare, droits familiaux validés, aucun accès Drive activé, sur version fd434361-93fd-4fab-b536-f09a88ca17e3 (socle V0.5.2 + migration SQLite v1, Preview URLs désactivées). Point de restauration prioritaire validé en réel pour session familiale. Sept secrets confirmés sur version précédente ; à recontrôler après V0.6.2. Prochaine étape : npx wrangler deploy --config wrangler.jsonc (V0.6.2, même migration v1), consigner version, vérifier non-régression et noms des secrets puis tester contrôles propriétaire/non-propriétaire, révocation et expiration avant consentement. Ne pas autoriser Google, ne pas lancer de tail. Aucun coût autorisé, ne jamais déployer banc SQLite.


### DOC-007-B.18 — V0.6.2 déployée en production, 15/12/2026
Sylvain confirme npx wrangler deploy --config wrangler.jsonc : 17,14 KiB / gzip 4,84 KiB, OAUTH_STORE/OAuthStore reconnu, upload 6,66 s, déploiement 1,84 s, aucune erreur ; version active d1d7a3ca-6919-4f03-b71b-5ef713813d7a. Nouveau repli compatible SQLite v1 testé : fd434361-93fd-4fab-b536-f09a88ca17e3. Déploiement seul validé, pas encore validation réelle du socle sur V0.6.2, ni propriétaire/non-propriétaire, révocation, nettoyage à échéance ou OAuth Google. Prochaine étape : retester banc /v1/session, puis vérifier sept noms de secrets et page propriétaire sans consentement. Ne pas lancer de tail, ne pas autoriser Google avant contrôles, ne jamais déployer banc SQLite. Aucun coût autorisé.


### DOC-007-B.18 — Non-régression familiale V0.6.2 confirmée, 15/12/2026
Sylvain confirme HTTP 200 — ACCÈS AUTORISÉ, session Firebase reconnue par Cloudflare, droits familiaux validés, aucun accès Drive activé après déploiement d1d7a3ca-6919-4f03-b71b-5ef713813d7a. Prochaine étape : page officielle /atc-oauth-admin.html, bouton Vérifier le raccordement uniquement ; HTTP 409 attendu pour propriétaire valide sans autorisation Google, puis refus HTTP 403 non-propriétaire, vérifier sept secrets et contrôles restants (révocation réelle et nettoyage). Aucun consentement Google. Repli fd434361-93fd-4fab-b536-f09a88ca17e3.


### DOC-007-B.18 — Sonde propriétaire réelle validée, 15/12/2026
Sylvain confirme page /atc-oauth-admin.html, bouton Vérifier le raccordement : HTTP 409 — Autorisation Google non établie. Code V0.6.2 contrôlé : owner(request,env) est vérifié avant accès à la sonde, 409 seulement en absence de credential OAuth. Contrôle positif propriétaire réel confirmé, aucun refresh token présent au moment du test et aucun consentement Google. Restent refus d'un autre membre actif, secrets après déploiement, rejet jeton révoqué réel, expiration réelle, confidentialité effective et consentement contrôlé. Repli fd434361-93fd-4fab-b536-f09a88ca17e3.


### DOC-007-B.18 — Contrôle non-propriétaire réel reporté, 15/12/2026
Sylvain indique ne disposer d'aucun autre compte familial, l'ancien compte de test ayant probablement été supprimé (suppression non vérifiée). Ne pas recréer de compte ni modifier les droits sans accord. Refus non-propriétaire déjà couvert par les tests simulés ; reste à vérifier avec un autre membre actif réel ou un compte temporaire expressément autorisé. Un refus sans authentification ne remplace pas ce contrôle. Prochaine vérification : refus de requête anonyme et secrets après déploiement. Aucun consentement Google avant décision sur les contrôles restants. Repli fd434361-93fd-4fab-b536-f09a88ca17e3.


### DOC-007-B.18 — Refus anonyme réel validé, 15/12/2026
Sylvain confirme POST /oauth/probe sans Authorization, origine officielle : HTTP 403, Proprietaire requis. En-têtes Cache-Control no-store, CSP default-src none/frame-ancestors none, Referrer-Policy no-referrer, nosniff présents. Le réseau Cloudflare ajoute NEL/Report-To (télémétrie d'erreurs réseau vers Cloudflare, distincte des journaux Workers ; https://developers.cloudflare.com/network-error-logging/). Aucune fuite de credential constatée ; confidentialité absolue de télémétrie plateforme non démontrée, vérifier portée ou possibilité de désactivation sur workers.dev avant consentement. Contrôle anonyme ne remplace pas membre actif non-propriétaire réel. Prochaine étape : refus jeton fictif, callback sans state, puis noms des secrets après déploiement. Repli fd434361-93fd-4fab-b536-f09a88ca17e3.


### DOC-007-B.18 — Rejets HTTP réels complémentaires, 15/12/2026
Sylvain confirme POST /oauth/probe avec jeton Firebase fictif : HTTP 403 ; GET /oauth/callback sans paramètres : HTTP 400. Aucun jeton réel communiqué, aucun échange Google déclenché. Contrôles réels : session familiale 200, propriétaire non raccordé 409, anonyme 403, jeton fictif 403, callback incomplet 400. Le contrôle non-propriétaire actif reste reporté, révocation véritable et alarme à échéance non testées, NEL distincte à qualifier. Prochaine étape : confirmer sept noms de secrets et décider des modalités des contrôles restants avant consentement. Repli fd434361-93fd-4fab-b536-f09a88ca17e3.


### DOC-007-B.18 — Sept secrets V0.6.2 confirmés, 15/12/2026
Sylvain confirme wrangler secret list sur V0.6.2 active d1d7a3ca-6919-4f03-b71b-5ef713813d7a : ATC_LAB_FOLDER_ID, ATC_OWNER_FIREBASE_UID, ATC_OWNER_GOOGLE_EMAIL, ATC_TOKEN_KEY, FIREBASE_WEB_API_KEY, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, tous secret_text. Valeurs non consultées. 25/25 contrôles automatisés, compilation et déploiement, repli fd434361-93fd-4fab-b536-f09a88ca17e3 et cinq contrôles HTTP réels validés. Non-propriétaire réel non disponible, révocation réelle et alarme à échéance non testées, télémétrie Cloudflare NEL et tail consumers effectifs non entièrement vérifiés. Ne pas considérer l'OAuth opérationnel avant consentement et probe Google réels. Ne pas révoquer ou désactiver le propriétaire ni créer de compte sans accord. Décision requise sur modalités du contrôle réel des points restants, ou autorisation explicite d'un essai laboratoire limité avec limitations documentées. Aucun consentement ni dépense à ce stade.


### DOC-007-B.19 — Décision utilisateur : essai OAuth sur Drive dédié réel, 15/12/2026
Sylvain demande de passer directement à un essai sur le vrai Google Drive de l'Atelier des Curiosités, actuellement vierge selon lui et utilisé par lui seul, afin d'éviter la multiplication des essais. Autorisation d'un essai OAuth réel sur compte dédié, scope drive.file uniquement, dossier configuré ATC_LAB_FOLDER_ID ; pas d'élargissement à drive complet, pas d'ouverture familiale ni d'écriture/suppression de documents par V0.6.2. Réserves maintenues : test membre actif non-propriétaire, révocation Firebase réelle, déclenchement effectif alarme, télémétrie NEL et tail consumers effectifs non entièrement vérifiés. Ne pas modifier compte propriétaire ni révoquer sans accord. Prochaine étape : page /atc-oauth-admin.html, Autoriser Google Drive, sélectionner compte Atelier des Curiosités, vérifier consentement limité, ne jamais copier URL de callback/code/state/token ; revenir à la page et vérifier raccordement. Si dossier inaccessible sous drive.file ne pas élargir automatiquement les scopes. Repli fd434361-93fd-4fab-b536-f09a88ca17e3 ; rollback n'efface pas un éventuel credential stocké ni ne révoque l'autorisation Google. Aucun coût autorisé.


### DOC-007-B.19 — Consentement OAuth réel réussi, 15/12/2026
Sylvain confirme réponse callback {"authorized":true,"folderVerified":false} après consentement Google. Code V0.6.2 : réponse positive après échange Google, vérification du scope exact et du compte attendu, double revalidation propriétaire, chiffrement et enregistrement du refresh token. Vérification du dossier privé encore non effectuée (folderVerified=false attendu sur callback). Aucun accès documentaire familial ni opération d'écriture. Prochaine étape : revenir /atc-oauth-admin.html et Vérifier le raccordement ; résultat attendu HTTP 200, dossier vérifié, ou diagnostiquer accès limité drive.file sans élargir le scope. Ne pas copier URL callback ni jeton. Réserves de contrôles réels antérieures conservées. Repli fd434361-93fd-4fab-b536-f09a88ca17e3 ; rollback seul ne révoque pas Google ni n'efface le credential.


### DOC-007-B.19 — Sonde 503 et diagnostic V0.6.3, 15/12/2026
Sylvain rapporte HTTP 503 — Raccordement indisponible après callback positif. Cause non identifiée : V0.6.2 masque erreur de lecture/déchiffrement, refresh, compte ou files.get. Dossier éventuellement hors périmètre drive.file, hypothèse non confirmée (https://developers.google.com/workspace/drive/api/guides/handle-errors). V0.6.3 ajoute diagnostic de sonde propriétaire borné aux étapes prédéfinies et statut HTTP amont 300–599, aucun corps Google, URL, ID, email, jeton ou secret ; UI affiche libellé et code, version de cache v2. Aucun changement de scope, clé, credential, migration, worker.js V0.5.2 ni logique d'autorisation. Test local Node 17/17 (dont erreurs refresh 400, compte 403, dossier 404 et déchiffrement; corps amont non exposé), syntaxe JS et absence Data URI graphique validés. Fichiers oauth-worker.mjs, oauth-test.mjs, js/atc-oauth-admin.js et atc-oauth-admin.html mis à jour sur main. Déploiement Worker V0.6.3 et publication UI non encore confirmés. V0.6.2 active d1d7a3ca-6919-4f03-b71b-5ef713813d7a, consentement réel conservé ; ne pas réautoriser Google ni modifier les secrets. Prochaine étape récupérer oauth-worker.mjs, compiler puis déployer V0.6.3, retester bouton Vérifier le raccordement. Repli pré-OAuth fd434361-93fd-4fab-b536-f09a88ca17e3 ; rollback n'efface pas credential ni autorisation Google. Réserves de sécurité existantes conservées.


### DOC-007-B.19 — V0.6.3 diagnostic déployée, 15/12/2026
Sylvain confirme déploiement 17,80 KiB / gzip 5,03 KiB, OAUTH_STORE reconnu, upload 6,84 s, déploiement 1,87 s, version active 1a0af062-4016-41cd-b496-68d4a1538a25. Déploiement réussi, diagnostic réel non encore observé. V0.6.2 précédente d1d7a3ca-6919-4f03-b71b-5ef713813d7a compatible migration, socle pré-OAuth fd434361-93fd-4fab-b536-f09a88ca17e3. Consentement Google existant non renouvelé, aucun changement de scope/secret/stockage. Prochaine étape : Ctrl+F5 sur /atc-oauth-admin.html, Vérifier le raccordement, rapporter uniquement message de diagnostic. Ne pas renouveler autorisation. Réserves antérieures conservées.


### DOC-007-B.19 — Cause isolée : Google Drive files.get HTTP 404, 15/12/2026
Sylvain confirme V0.6.3 : HTTP 503, étape Vérification du dossier Drive (Google HTTP 404). Lecture/déchiffrement du credential, renouvellement Google et vérification du compte réussis ; seul files.get sur ATC_LAB_FOLDER_ID échoue. Google 404 signifie dossier absent ou non accessible à l'application, hypothèse drive.file sur dossier créé manuellement plausible mais non prouvée. Source https://developers.google.com/workspace/drive/api/guides/handle-errors et https://developers.google.com/workspace/drive/api/guides/folder. Ne pas élargir scope ni renouveler OAuth. Proposition soumise à Sylvain : créer, via API avec autorisation existante, un dossier privé racine ATC Documents — Ispagnac, puis vérifier accès et conserver identifiant côté serveur ; conserver dossier historique, ne rien déplacer/supprimer. Prévoir idempotence (ID pré-généré durable) et action propriétaire explicite, aucune création automatique lors de sonde. Alternative Picker si besoin de réutiliser dossier existant. Aucun dossier créé à ce stade. Réserves de sécurité existantes conservées.


### DOC-007-B.20 — Création du dossier privé autorisée et V0.6.4 préparée, 15/12/2026
Sylvain autorise explicitement la création du dossier ATC Documents – Ispagnac sur son Drive dédié réel. V0.6.4 : action POST /oauth/folder propriétaire uniquement, contrôle Firebase réitéré avant création et commit, refresh existant et compte Google vérifiés, scope drive.file inchangé ; pré-génération d'un ID par Google, réservation transactionnelle dans Durable Object, retries/créations concurrentes réutilisent le même ID ; lecture et contrôle dossier privé avant mémorisation managedFolderId, sonde lit ce dossier après validation. Aucun dossier existant supprimé/déplacé, ATC_LAB_FOLDER_ID historique conservé comme cible initiale, aucune création automatique lors de sonde. Interface : bouton explicite Créer le dossier ATC Documents – Ispagnac, cache v3, diagnostic borné. Tests Node 20/20 locaux (incluant refus non-propriétaire, absence écriture par sonde, réponse perdue, concurrence), syntaxe JS, absence Data URI graphique vérifiées. Sources https://developers.google.com/workspace/drive/api/reference/rest/v3/files/generateIds et https://developers.google.com/workspace/drive/api/guides/create-file. Déploiement Worker et publication UI non vérifiés, dossier non encore créé sur Drive. Prochaine étape récupérer oauth-worker.mjs V0.6.4, déployer avec même config/migration, actualiser page et cliquer création une seule fois ; vérifier sonde et dossier visible sur Drive. Ne pas renouveler autorisation. Repli immédiat V0.6.3 1a0af062-4016-41cd-b496-68d4a1538a25 ; réserves de sécurité antérieures conservées.


### DOC-007-B.20 — Raccordement réel réussi, 15/12/2026
Sylvain confirme déploiement V0.6.4 (ID Cloudflare non communiqué), publication GitHub Pages commit 15b16924e277b99507daebcf0e0d5c20ffa9bbda réussie. Bouton Créer le dossier ATC Documents – Ispagnac : HTTP 200 — DOSSIER PRÊT, dossier privé vérifié. Réel : refresh Google valide, compte attendu reconnu, création/récupération du dossier via ID pré-réservé, vérification MIME dossier, non supprimé, propriétaire et non partagé, managedFolderId mémorisé côté serveur. Scope drive.file conservé, aucun document familial modifié ni autre dossier supprimé/déplacé. Nouveau raccordement privé opérationnel ; transfert documentaire familial et test upload/download end-to-end non réalisés avec cette V0.6.4. Restent vérification de visibilité dans vrai Drive, sonde indépendante, identifier ID version active pour registre, durée/renouvellement de l'autorisation, révocation/rotation, contrôles sécurité réels reportés avant ouverture familiale. Repli immédiat V0.6.3 1a0af062-4016-41cd-b496-68d4a1538a25 et socle V0.5.2 fd434361-93fd-4fab-b536-f09a88ca17e3 ; rollback n'efface pas credential ni dossier créé. Aucun coût autorisé. Reprise : lire registres, vérifier HEAD, ne pas recréer le dossier, passer à un transfert de fichier réel limité après accord utilisateur.


### DOC-007-B.21 — Transfert documentaire pilote propriétaire V0.6.5 préparé, 15/12/2026
Priorité haute, statut développé et testé localement ; déploiement Worker et validation réelle en attente. Reprise depuis HEAD a2f0a84bc47e55f7a5dcad144aeda7cdfd828fb7 (Pages succès run 49637362656). Nouvelle route POST /oauth/pilot sur domaine officiel, propriétaire vérifié et revalidé avant réservation, création et confirmation. Dossier déjà créé managedFolderId exclusivement ; aucun recours au dossier historique, aucun nouveau consentement, secret ou migration. Un seul PDF réel non confidentiel de 5 000 000 octets maximum (nom Drive fixe Document-pilote-Ispagnac.pdf). Réservation transactionnelle d'un ID pré-généré avec empreinte SHA-256, taille et dossier, reprise du même PDF sans doublon même après interruption, refus d'un fichier différent, aucune suppression/écrasement. Upload multipart binaire ; vérification métadonnées (propriétaire, privé, parent exact, taille et capacité de téléchargement), relecture Drive alt=media et comparaison SHA-256. Aucun contenu documentaire enregistré dans Durable Object, uniquement les métadonnées du pilote ; aucune ouverture aux membres. Interface existante /atc-oauth-admin.html cache JS v4 ; aucun changement du portail familial, worker.js V0.5.2 ou config Wrangler. Tests Node 24/24 (oauth-test.mjs et owner-test.mjs), incluant réponse perdue, concurrence, intégrité, confidentialité, refus, non-régression simulée ; syntaxe JS, absence Data URI graphique et IDs HTML/JS vérifiés, liens existants confirmés. Compilation Wrangler non faite dans cet environnement (outil absent) ; aucun transfert réel effectué. Sources https://developers.google.com/workspace/drive/api/guides/manage-uploads ; https://developers.google.com/workspace/drive/api/guides/create-file ; https://developers.google.com/workspace/drive/api/guides/manage-downloads. Prochaine action : relever ID actuel V0.6.4 (wrangler deployments list), conserver fichier local V0.6.4, récupérer uniquement oauth-worker.mjs V0.6.5 et lancer dry-run puis déploiement via wrangler.jsonc existant ; vérifier publication Pages, Ctrl+F5 sur page officielle, sélectionner volontairement un PDF non confidentiel et cliquer Transférer et vérifier le document. Attendu HTTP 200 et nombre d'octets identiques après relecture, puis visibilité et ouverture manuelle du même document dans le vrai Drive. Ne pas renouveler OAuth ni recréer le dossier. En cas d'échec incertain réessayer uniquement le même PDF, ne pas effacer l'entrée pilote ni le fichier sans décision. Validation réelle et ID version à consigner. Limites : taille limitée, signature PDF seulement (pas une analyse antivirus), nom fixe, pilote unique, pas de téléchargement utilisateur intégré, pas de stockage familial, droits et cycles de vie non finalisés. Avant ouverture familiale : membre actif non-propriétaire réel, révocation Firebase réelle, expiration/alarme réelle, télémétrie NEL et tail consumers, durée/renouvellement Google, rotation/révocation, contrôle confidentialité et droits documentaires, stratégie quota/volumes/photos. V0.6.4 point de repli à identifier, V0.6.3 1a0af062-4016-41cd-b496-68d4a1538a25 et V0.5.2 fd434361-93fd-4fab-b536-f09a88ca17e3 conservés. Aucun coût supplémentaire autorisé.


### DOC-007-B.21 — Point de restauration V0.6.4 identifié, 15/12/2026
Sylvain confirme via wrangler deployments list : V0.6.4 active à 100 %, ID d2a4fd8d-1b2f-492b-83db-97ff142af7c2, déployée 20:12:59 UTC. Point de repli immédiat opérationnel compatible migration v1, dossier privé vérifié précédemment. Commit V0.6.5 c47838a61ea7c4d8a91eb7162b3c3d31f4c9b42d et publication Pages réussie (run 49638069073). Worker V0.6.5 non déployé ; prochaine étape sauvegarder oauth-worker.mjs local V0.6.4, récupérer la V0.6.5 du commit exact, effectuer dry-run via configuration existante, attendre validation avant déploiement. Aucun nouveau consentement, secret ou migration. Contrôles différés inchangés.


### DOC-007-B.21 — Compilation à blanc V0.6.5 réussie, 15/12/2026
Sylvain confirme sortie Wrangler 4.173.1 dry-run : Total Upload 28,83 KiB / gzip 6,94 KiB ; OAUTH_STORE (OAuthStore) reconnu ; --dry-run: exiting now, aucune erreur. V0.6.4 active d2a4fd8d-1b2f-492b-83db-97ff142af7c2, point de restauration consigné ; V0.6.5 non encore déployée. Prochaine commande npx wrangler deploy --config wrangler.jsonc, relever ID/version et résultat, puis page propriétaire et PDF réel non confidentiel. Ne pas renouveler OAuth ni recréer dossier, aucune nouvelle migration ou secret.


### DOC-007-B.21 — Worker V0.6.5 déployé, 15/12/2026
Sylvain confirme déploiement Wrangler 4.173.1 réussi, Total Upload 28,83 KiB / gzip 6,94 KiB, OAUTH_STORE reconnu, upload 6,45 s, déploiement 1,83 s, ID actif d0c8b472-d194-4aa6-b7de-9224e4f828ff. Repli immédiat V0.6.4 d2a4fd8d-1b2f-492b-83db-97ff142af7c2 conservé. Déploiement seul validé ; premier transfert réel non effectué. Prochaine action : ouvrir https://ispagnac.latelierdescuriosites.fr/atc-oauth-admin.html, Ctrl+F5, sélectionner PDF non confidentiel de 5 Mo maximum et cliquer Transférer et vérifier le document ; résultat attendu HTTP 200 vérifié. Vérifier ensuite présence et ouverture dans vrai Drive. Ne pas renouveler autorisation ni recréer dossier ; contrôles différés inchangés.


### DOC-007-B.21 — Premier transfert réel et intégrité validés, 15/12/2026
Sylvain confirme sur interface officielle : HTTP 200 — DOCUMENT TRANSFÉRÉ ET VÉRIFIÉ. 37158 octets identiques après relecture depuis Google Drive. V0.6.5 active d0c8b472-d194-4aa6-b7de-9224e4f828ff. Selon code exécuté : PDF transmis, métadonnées vérifiées (parent managedFolderId, propriété, confidentialité, taille), relecture binaire alt=media et comparaison SHA-256 réussies, documentPilotV1 complete=true côté Durable Object. Transfert propriétaire réel de bout en bout validé par utilisateur, contrôle de visibilité et ouverture manuelle du Document-pilote-Ispagnac.pdf dans le dossier ATC Documents – Ispagnac réel encore attendu. Ne pas répéter le transfert ni recréer dossier et OAuth. Prochaine étape : confirmation visuelle Drive, puis conception du stockage multi-documents et photographique avec métadonnées, accès sécurisés, quotas, reprises et contrôles différés avant ouverture familiale (membre non-propriétaire, révocation, expiration/alarme, NEL/tail, rotation, renouvellement Google). Aucun coût supplémentaire autorisé. Le pilote reste unique et limité à un PDF 5 Mo ; pas encore une gestion documentaire générale. Repli immédiat V0.6.4 d2a4fd8d-1b2f-492b-83db-97ff142af7c2 et V0.6.3 antérieure conservés ; rollback n'efface ni document ni consentement.


### DOC-007-B.21 — Jalon pilote validé par Sylvain, 15/12/2026
Sylvain répond « C'est OK » à la demande de vérification finale du fichier Document-pilote-Ispagnac.pdf dans le dossier privé ATC Documents – Ispagnac sur le vrai Google Drive et de son ouverture. Validation utilisateur visuelle confirmée ; 37 158 octets upload et relecture intégrité SHA-256 validés antérieurement. V0.6.5 d0c8b472-d194-4aa6-b7de-9224e4f828ff devient référence de transfert pilote opérationnelle, repli V0.6.4 d2a4fd8d-1b2f-492b-83db-97ff142af7c2. Jalon B.21 clôturé pour pilote propriétaire unique ; pas de validation d'accès familial général. Prochain jalon DOC-007-B.22 : conception et réalisation progressive du stockage multi-documents propriétaire (noms d'origine, métadonnées, organisation, liste, consultation sécurisée, détection doublons, quotas et reprise), puis photos (albums, liens aux séjours, compression/miniatures si utile, originaux, transferts volumineux) sans fichiers dans GitHub/Base64 ni données binaires dans Firestore. Avant accès familial, traiter contrôles différés recensés, droits par catégorie/album, cycle de vie, suppression et sauvegarde ; préserver scope drive.file et absence de coût supplémentaire autorisé. Aucun nouveau transfert ni réautorisation à rejouer. Prompt reprise : reprendre DOC-007-B.22, consulter registres et HEAD, V0.6.5 pilote réel validé 37 158 octets et ouverture Drive confirmée, construire gestion multi-documents propriétaire puis stockage photo, sécurité avant ouverture familiale.


### DOC-007-B.22 — Gestion multi-documents propriétaire V0.6.6 préparée, 15/12/2026
Priorité haute, développé et tests locaux réussis ; compilation Wrangler/déploiement et validation réelle à faire. HEAD de reprise b48cae6d482c3ef10cf3676e1c79973758f46d6e ; V0.6.5 d0c8b472-d194-4aa6-b7de-9224e4f828ff validée en réel 37 158 octets + confirmation visuelle. V0.6.6 conserve routes/session OAuth, dossier managedFolderId, scope drive.file, configuration et migration v1 ; aucune réautorisation ou création de dossier. Ajout POST /oauth/doc-upload, doc-list, doc-download : uniquement compte propriétaire Firebase actif et vérifié, revalidation avant lecture/écriture sensible et remise du fichier. PDF non confidentiels 5 000 000 octets maximum chacun, 20 nouveaux documents et 50 000 000 octets cumulés réservés (indépendamment du pilote), limites provisoires choisies pour le développement sans coûts supplémentaires autorisés. Import successif un PDF à la fois avec nom d'origine normalisé NFC, catégorie logique notices/garanties, factures, maison/entretien, autres. Fichiers dans même dossier privé Drive ; catégories en métadonnées, pas de sous-dossiers physiques. Index documentIndexV1 en Durable Object, ID applicatif opaque, ID Drive et empreinte SHA-256 jamais transmis au navigateur ; seules métadonnées, taille, statut, date, aucune donnée binaire durable. Réservation transactionnelle avant création par ID Google pré-généré, doublon de contenu même sous nom différent retourne référence existante, reprise après interruption sans doublon, aucun écrasement ou suppression. Vérification métadonnées privées, parent, taille et relecture intégrale SHA-256 après création ET avant téléchargement sécurisé par passerelle. Liste = index des documents gérés et pilote existant, non-inventaire temps réel de Drive ; un document modifié/partagé/supprimé hors application est refusé au téléchargement. Réservations en attente comptent dans quota ; pas de purge sans décision. Interface existante /atc-oauth-admin.html (JS v5, CSS v2), ajout PDF, catégorie, actualisation liste, téléchargement, compteur ; pilote historique repliable et conservé. Tests Node 30/30 incluant anciens contrôles, doublons, concurrence, reprise, noms accentués, quotas, non-propriétaire, intégrité, confidentialité, révocation simulée et restauration du pilote ; correction du seuil de date des tests existants pour éviter fragilité de +1 seconde (aucune logique production modifiée pour ce test). Syntaxe JS, correspondance IDs HTML/JS et absence Data URI graphique vérifiées. Pas de test navigateur réel ni compilation Wrangler dans cet environnement. Déploiement Worker non fait. Actions prochaines : contrôler Pages, sauvegarder oauth-worker.mjs V0.6.5, télécharger V0.6.6 du commit exact, dry-run puis déploiement via wrangler.jsonc, relever ID. Tester liste pilote puis deux PDF non confidentiels distincts, vérifier une reprise/doublon et un téléchargement depuis interface, confirmer présence Drive et classement. Ne pas répéter OAuth ni créer le dossier. Limites non finalisées : pas de suppression, renommage, sous-dossiers physiques, transfert batch ni antivirus (signature PDF uniquement), photos et autres formats non ouverts, pas d'accès familial. Avant ouverture : contrôles sécurité réels reportés B.18/B.21, NEL/tail, révocation/rotation, quotas et durée, droits documentaires, sauvegarde et cycle de vie. Repli immédiat V0.6.5 d0c8b472-d194-4aa6-b7de-9224e4f828ff ; V0.6.4 d2a4fd8d-1b2f-492b-83db-97ff142af7c2 conservée ; rollback ne supprime pas fichiers/index/consentement. Aucun coût supplémentaire autorisé. 


### DOC-007-B.22 — Compilation à blanc V0.6.6 réussie, 15/12/2026
Sylvain confirme Wrangler 4.173.1 dry-run : Total Upload 38,33 KiB / gzip 8,63 KiB, OAUTH_STORE (OAuthStore) reconnu, --dry-run: exiting now, aucune erreur. GitHub Pages commit 5d89140c3367d3e3e91f70d9d293d615b9eaf51a run 49641004027 : completed/success. V0.6.5 active et repli d0c8b472-d194-4aa6-b7de-9224e4f828ff. Prochaine commande npx wrangler deploy --config wrangler.jsonc, relever ID/version ; ensuite tester liste du pilote et deux PDF distincts, doublon et téléchargement. Aucun nouveau consentement ni secret ni migration.


### DOC-007-B.22 — Worker V0.6.6 déployé, 15/12/2026
Sylvain confirme Wrangler 4.173.1 : upload 38,33 KiB / gzip 8,63 KiB, startup 1 ms, OAUTH_STORE reconnu, upload 5,37 s, déploiement 2,00 s, version active 54ad6529-b52d-499a-83dc-be9b55be77ee. Repli immédiat V0.6.5 d0c8b472-d194-4aa6-b7de-9224e4f828ff. Pages V0.6.6 publiée avec succès run 49641004027. Déploiement seul validé. Prochaine action : page propriétaire officielle, Ctrl+F5, Actualiser la liste pour retrouver pilote, déposer deux PDF non confidentiels différents, tester doublon et télécharger un document. Aucun nouveau consentement ni secret ni migration. Contrôles de sécurité différés avant ouverture familiale inchangés.


### DOC-007-B.22 — Liste et premier ajout multi-documents validés, 15/12/2026
Sylvain répond « C'est bon » après consigne d'actualiser la liste pour retrouver le pilote et d'ajouter un PDF non confidentiel avec catégorie. Validation utilisateur positive de ces deux usages V0.6.6 active 54ad6529-b52d-499a-83dc-be9b55be77ee ; contenu, nom, taille et catégorie précis non communiqués. Prochaine vérification : télécharger le nouveau PDF via interface et ouvrir le fichier reçu ; sélectionner de nouveau le même PDF et vérifier absence de doublon (compteur inchangé). Test d'un autre nouveau PDF et sécurité différée restent à faire ; pas de validation d'accès familial. Ne pas renouveler OAuth ni recréer dossier.


### DOC-007-B.22 — Validation utilisateur téléchargement et doublon, 15/12/2026
Sylvain confirme « C'est bon, tout a fonctionné. Téléchargement, l'essai pour ajouter le même PDF qui a été refusé. C'est parfait ». Liste pilote et ajout catégorisé précédemment confirmés, téléchargement réel et protection contre doublon validés par utilisateur sur V0.6.6 active 54ad6529-b52d-499a-83dc-be9b55be77ee, nouvelle référence fonctionnelle propriétaire. Le serveur traite le doublon comme document existant sans nouvelle création (pas nécessairement HTTP d'erreur ; code réponse non communiqué). B.22 validé pour usages effectivement testés, ajout d'un deuxième PDF distinct supplémentaire, quotas en réel et résilience réelle non confirmés (couverts par tests simulés) ; ne pas les déclarer réalisés. Accès familial toujours fermé, contrôles sécurité réels différés inchangés. Prochain jalon DOC-007-B.23 : stockage photographique propriétaire, albums/logique séjours, import binaire, miniature/aperçu privé, conservation des originaux, quota et déclenchement reprise, aucun fichier binaire sur GitHub/Firestore ni Base64. Préserver V0.6.6 et gestion documentaire, scope drive.file, OAuth et dossier existants, pas de coût supplémentaire. Avant ouverture familiale, compléter contrôles B.18/B.21, droits par album et documents, politique de suppression/sauvegarde. Prompt de reprise : lire registres et HEAD, reprendre DOC-007-B.23, V0.6.6 gestion documentaire propriétaire validée, développer photos sans réautoriser Google ni recréer dossier.


### DOC-007-B.23 — Albums photos privés propriétaire V0.6.7 préparée, 15/12/2026
Priorité haute ; code développé, tests Node et en-têtes réels locaux réussis ; compilation/déploiement et essais réels en attente. HEAD reprise dc50acaceb100fcd4f2e96202c110027a9239c24. V0.6.6 référence propriétaire fonctionnelle 54ad6529-b52d-499a-83dc-be9b55be77ee. V0.6.7 ajoute routes POST /oauth/photo-album, photo-list, photo-upload, photo-read sur domaine officiel, propriétaire actif vérifié côté Firebase et revalidé avant writes et remise de binaire ; credential existant, scope drive.file, managedFolderId et migration v1 conservés. Album logique privé (nom NFC, dédoublonnage insensible casse) et index photoIndexV1 en Durable Object ; noms, dimensions, taille, statut, date, ID opaque applicatif ; ID Drive et hash internes. Photos JPEG/PNG/WebP (pas HEIC, SVG, vidéo), max 5 000 000 octets, 40 mégapixels, 12 000 px max par côté ; contrôle en-têtes/dimensions, pas de décodeur complet/antivirus. 10 albums, 30 photos et 100 000 000 octets cumulés réservés, limites provisoires distinctes du quota PDF. Import un original binaire à la fois, sans compression/transformation ni Base64, métadonnées EXIF originales conservées ; fichiers dans même dossier privé Drive (album logique, pas de sous-dossiers physiques). Réservation transactionnelle ID Google pré-généré, déduplication globale par hash dans index photos (un doublon reste dans son album d'origine, pas de nouvelle copie), reprise même photo sans doublon ; aucune suppression ni écrasement. Contrôle propriétaire, parent, confidentialité, taille et intégrité SHA-256 après création ET avant relecture. Interface existante /atc-oauth-admin.html JS v6, CSS v3 : créer album, liste, sélectionner album, ajouter photo, aperçu original à la demande via Blob URL éphémère, téléchargement ; aucun lien Drive public, pas de miniatures durables, pas de chargement automatique de tous les originaux. URL Blob révoquée à fermeture, changement d'album/session, sortie de page. Liaison aux vrais séjours, miniatures, transfert par lot/reprise volumineuse, HEIC, suppression, archivage et ouverture familiale reportés. Tests Node 34/34 (dont anciens tests documents, trois types photo, noms Unicode, dimensions, quota, refus non-propriétaire, relecture privée, doublon global, erreur réponse perdue, concurrence, révocation simulée) ; dimensions JPEG/PNG/WebP vérifiées également sur trois images de 960x640 générées localement, pas d'image persistée dans dépôt. Syntaxe JS, correspondance IDs HTML/JS et absence Data URI graphique vérifiées. Essai navigateur Chromium local impossible (binaire non disponible) ; ne pas déclarer validation navigateur. Wrangler non disponible localement, compilation et déploiement à faire par Sylvain. Prochaine étape : vérifier Pages, sauvegarder fichier local V0.6.6, récupérer oauth-worker.mjs V0.6.7 du commit exact, dry-run puis déployer via wrangler.jsonc, relever ID. Tester page propriétaire : créer album, importer une photo non confidentielle JPEG/PNG/WebP réelle de 5 Mo max, aperçu, téléchargement, réimport identique et présence du fichier dans Drive ; confirmer non-régression documents. Aucun nouveau consentement ni secret ni coût supplémentaire autorisé. Avant ouverture familiale : contrôles réels B.18/B.21 (membre non-propriétaire, révocation, expiration/alarme, NEL/tail, rotation et renouvellement), droits par séjour/album/document, quota/durée et sauvegarde/cycle de vie. Repli immédiat V0.6.6 54ad6529-b52d-499a-83dc-be9b55be77ee, V0.6.5 d0c8b472-d194-4aa6-b7de-9224e4f828ff ; retour arrière ne supprime pas index, photos, documents ni consentement.


### DOC-007-B.23 — Compilation à blanc V0.6.7 réussie, 15/12/2026
Sylvain confirme Wrangler 4.173.1 dry-run : Total Upload 51,18 KiB / gzip 10,69 KiB ; OAUTH_STORE (OAuthStore) reconnu ; --dry-run: exiting now, aucune erreur. GitHub Pages commit b637990ab0fd1879b358296d1adff520feb36a31 run 49643886806 : completed/success. V0.6.6 active et repli 54ad6529-b52d-499a-83dc-be9b55be77ee. Prochaine commande npx wrangler deploy --config wrangler.jsonc, relever ID/version ; ensuite créer album, photo réelle, aperçu et téléchargement, doublon, régression documents. Aucun nouveau consentement ni secret ni migration.


### DOC-007-B.23 — Worker V0.6.7 déployé, 15/12/2026
Sylvain confirme Wrangler 4.173.1 : upload 51,18 KiB / gzip 10,69 KiB, startup 2 ms, OAUTH_STORE reconnu, upload 8,11 s, déploiement 2,03 s, version active 39fa3b6a-299b-4b0f-b4a1-777f510e3850. Repli immédiat V0.6.6 54ad6529-b52d-499a-83dc-be9b55be77ee. Pages V0.6.7 publication réussie run 49643886806. Déploiement seul validé. Prochaine action : page propriétaire officielle, Ctrl+F5, actualiser albums, créer album, importer photo non confidentielle JPEG/PNG/WebP réelle de 5 Mo max, aperçu, téléchargement, doublon et vérification Drive, non-régression documents. Aucun nouveau consentement ni secret ni migration. Contrôles de sécurité différés inchangés.


### DOC-007-B.23 — Premier transfert photographique réel confirmé, 15/12/2026
Sylvain confirme : « Ça a fonctionné. En revanche, je n'ai pas pu mettre certaines photos. Je pense que leur poids était trop important ». Création/usage d'album et premier transfert photographique réel confirmés sur V0.6.7 active 39fa3b6a-299b-4b0f-b4a1-777f510e3850. Poids et messages précis des photos refusées non communiqués : cause probable limite pilote 5 000 000 octets, autres causes possibles format, dimensions, quotas. Vérifier aperçu, téléchargement, doublon photo, présence Drive et non-régression documents si pas encore confirmés. Ne pas répéter le premier transfert ni les validations OAuth déjà obtenues. Accès familial toujours fermé, contrôles sécurité différés inchangés.
- DOC-007-B.23-PHOTO-OPT — priorité haute, à faire : proposer redimensionnement/compression locale avant transfert d'une copie de consultation (qualité et taille cibles à convenir), original conservé intact sur appareil ; option de conservation des originaux lourds dans Drive à étudier, sans transformation silencieuse ni augmentation des limites sans contrôle. Afficher taille, format et motif précis de refus, gérer orientation, respect confidentialité/EXIF, import multiple et quotas progressifs. Préserver index et données V0.6.7. Aucun changement de code ou de quota effectué à ce stade.


### DOC-007-B.23 — Aperçu et téléchargement réels confirmés, 15/12/2026
Sylvain confirme que l'aperçu et le téléchargement photo fonctionnent. V0.6.7 active 39fa3b6a-299b-4b0f-b4a1-777f510e3850 est référence fonctionnelle propriétaire : création/utilisation album, dépôt réel, aperçu et téléchargement utilisateur validés. Doublon photo réel, vérification visuelle directe Drive et non-régression documentaire réelle depuis V0.6.7 restent non explicitement confirmés ; ne pas déclarer réalisés. Contrôles sécurité différés inchangés.

### DOC-007-B.24 — Optimisation et transfert photo multiple (interface V0.6.8), 15/12/2026
Priorité haute. Développement réalisé, publication Pages et validation utilisateur à faire. Aucun changement Worker V0.6.7, OAuth, secret, dossier, Durable Object, quotas ni accès propriétaire. Interface JS v7/CSS v4, nouveau module js/atc-photo-optimize.mjs : choix explicite Original (défaut, fichier intact, max 5 Mo) ou Copie optimisée (JPEG, source JPEG/PNG/WebP jusqu'à 25 Mo et 64 MP/16 000 px, dimensions contrôlées avant décodage, orientation navigateur, 2560 px max sans agrandissement, cible <=2 Mo par baisse de qualité/résolution; nom suffixé -optimisee.jpg). Métadonnées et transparence non conservées dans copie, animation fixe, original local intact. 10 fichiers par sélection, import séquentiel et vérification serveur de chaque fichier, arrêt au premier refus ou résultat incertain, bilan; copie préparée gardée en mémoire pour reprise de même sélection/session, pas de transmission Base64 ni stockage local persistant. Le dédoublonnage reste exact sur bytes envoyés : original et version optimisée peuvent être distincts ; réencodage autre navigateur non garanti identique. Quotas pilotes 10 albums/30 photos/100 Mo inchangés ; augmentation progressive, liaison séjours, miniatures durables, HEIC et sécurité réelle restent à faire. Tests Node 39/39 dont 34 régressions et 5 tests optimisation (encodage simulé, pas validation navigateur réelle), IDs HTML/JS et syntaxe, absence Data URI graphique vérifiées. Chromium wrapper présent mais binaire absent ; essai navigateur local non réalisé. Prochaine action après Pages : Ctrl+F5 sur administration, choisir album et Copie optimisée, sélectionner une photo >5 Mo et <=25 Mo avec une autre photo ; vérifier deux transferts, taille <=2 Mo, aperçu et téléchargement, original local intact; réimport même fichier/mode, non-régression documents. Aucun redéploiement Wrangler nécessaire. Si problème revenir interface du commit b6ae17f6b466baa8d7bd682d4fda173d865682ce sans modifier Worker ni données. Avant ouverture familiale maintenir les contrôles de sécurité prévus B.18/B.21 et droits par séjour/album/document.

Prompt de reprise : lire registres et HEAD, DOC-007-B.24, V0.6.7 Worker propriétaire validé dépôt/aperçu/téléchargement, interface V0.6.8 optimisation/multisélection publiée à vérifier ; tester uniquement nouvelles fonctions et confirmations restantes, pas de réautorisation OAuth. Quotas inchangés ; sécurité différée avant accès famille.


### DOC-007-B.24 — Validation utilisateur de l'interface V0.6.8, 15/12/2026
Sylvain répond « Ça marche » à la demande d'essai de la sélection multiple et du mode Copie optimisée avec une photo précédemment refusée. Validation fonctionnelle utilisateur de l'essai proposé ; nombre précis de fichiers, poids, réimport, vérifications séparées de téléchargement/intégrité des copies ou présence directe Drive non détaillés. Pages run 49645810466, commit acff61a326d83976dd89a8cd40c93f7c4d964f0c, completed/success. Worker actif inchangé V0.6.7 39fa3b6a-299b-4b0f-b4a1-777f510e3850. Référence fonctionnelle interface V0.6.8; 39 tests locaux réussis. Quotas pilotes conservés. Prochain jalon proposé DOC-007-B.25 : contrôles de sécurité réels différés B.18/B.21 avant intégration familiale, commencer avec membre Firebase actif vérifié non propriétaire, sans modifier ou révoquer le compte propriétaire, sans renouveler OAuth Google. Contrôler que les routes privées documents/photos refusent accès non-propriétaire, puis établir stratégie droits par catégorie/album/séjour, journalisation, quotas, sauvegarde et suppression ; traiter rotation/révocation/expiration avec protocole et autorisation avant action sensible. Pas de nouvelle intervention code dans cette étape de validation. Ne pas répéter tests déjà validés. Accès familial toujours fermé.

Prompt de reprise : lire registres et HEAD, reprendre DOC-007-B.25 ; Worker V0.6.7 et interface V0.6.8 opérationnels propriétaire, mode optimisé et transfert multiple confirmés utilisateur. Préparer tests sécurité différés réels, droits par album/séjour/documents avant ouverture familiale sans réautoriser Google ni recréer dossier, préserver données et version de repli.


### DOC-007-B.25 — Compte Test disponible et identification de la session, 15/12/2026
Sylvain confirme avoir connecté son compte Google Ispagnac et choisi le prénom Test ; compte Outlook Sylvain distinct, propriétaire probable (UID secret non consulté). Aucun mot de passe, jeton, UID ou adresse exacte demandé ou enregistré. Avant essai refus non-propriétaire, interface administration JS v8 affiche localement avec textContent l'adresse Firebase de la session courante et son statut email vérifié, droits propriétaire toujours déterminés côté serveur. Aucune adresse envoyée à une nouvelle destination ni persistée, aucun changement de Worker/OAuth/quotas/données. Syntaxe JS, correspondance IDs et absence Data URI graphique vérifiées. Publication Pages et contrôle navigateur à faire. Ne pas considérer le compte Test actif/autorisé ou non-propriétaire confirmé tant que contrôle réel non réalisé et appartenance active vérifiée. Étape suivante : fenêtre privée, compte Test connecté, Ctrl+F5 sur administration, vérifier adresse affichée, cliquer Actualiser les albums et Actualiser la liste documents ; résultats HTTP 403 attendus, sans contenu retourné. Ne jamais autoriser Google Drive depuis Test. Contrôles réels restants B.18/B.21 maintenus.


### DOC-007-B.25-INSCRIPTION — Décision utilisateur sur l'accès familial autonome, 15/12/2026
Sylvain précise que l'administrateur ne doit pas inviter individuellement chaque membre : la famille doit pouvoir se transmettre le lien d'Ispagnac et s'inscrire progressivement de manière autonome, avec accès aux espaces documentaires/photographiques communs de l'application, sans accès direct au Drive ATC ni autorisation Google individuelle. Distinguer administration technique propriétaire et usage familial courant. Priorité haute, conception à faire avant ouverture : le code js/firebase-members.js vérifie existence members/{uid} et active===true ; la règle members du fichier firestore.rules du dépôt refuse création/écriture client et ne suffit pas à démontrer activation autonome réelle (règles production à vérifier). Une identité email vérifiée ne prouve pas l'appartenance familiale. Proposer un code familial partagé unique à l'inscription, sans invitation ni validation individuelle, ou une politique d'accès alternative explicitement choisie par Sylvain ; décision sur mécanisme en attente. Un lien public seul ne doit pas être supposé secret. Maintenir restrictions en production jusqu'à décision et implémentation sécurisée, séparation des autres projets, contrôles B.18/B.21/B.25, protection contre abus/quota, révocation, droits de suppression et journalisation. Aucun changement de code ni d'accès réalisé pour cette décision.


### DOC-007-B.25-INSCRIPTION — Décision définitive sur les invitations déléguées, 15/12/2026
Sylvain préfère l'invitation déléguée à tous les membres familiaux plutôt qu'un code familial partagé : « n'importe qui peut inviter n'importe qui d'autre et dès lors que l'invitation est reçue, ils ont le droit de s'enregistrer et donc d'avoir accès à l'application, à ses photos et à ses fonctionnalités ». Aucun rôle d'approbation individuelle réservé à l'administrateur, pas de code commun à transmettre séparément. Chaque membre actif et vérifié peut inviter un nouveau membre, qui s'inscrit lui-même et reçoit automatiquement les droits familiaux de consultation et contribution après contrôle de l'invitation et de l'identité. Le nouveau membre peut à son tour inviter. Cette décision remplace la proposition de code familial commun et précise le sens d'inscription autonome. À concevoir/implémenter : invitations individuelles générées côté serveur, lien opaque à usage unique et durée limitée (recommandation technique, durée à arrêter), éventuelle liaison à adresse destinataire vérifiée, transaction atomique contre rejeu, limite d'émission et traçabilité, révocation d'un membre/invitations non consommées, pas de secret dans GitHub. Pas d'accès direct ou OAuth Google individuel, pas de droit d'administration technique ni d'accès autres projets à partir de l'invitation. Droits de suppression, cycle de vie, quotas, sécurité réelle et activation Firebase à vérifier avant ouverture. Aucun changement de code/droits réalisé à ce stade. Prochain : terminer le contrôle B.25 réel avec Test, définir puis implémenter l'admission déléguée et l'accès documentaire familial distinct de l'administration propriétaire.


### DOC-007-B.25-INSCRIPTION — Exception fondateur confirmée, 15/12/2026
Sylvain, premier usager et administrateur, confirme son accès direct sans invitation. Préserver son compte Firebase propriétaire déjà habilité (identifiant configuré ATC_OWNER_FIREBASE_UID, valeur non exposée), accès et données actuels. Pas de mécanisme permettant au premier inscrit inconnu ou à une adresse autodéclarée de s'attribuer le rôle administrateur. Les membres existants actifs conservent leurs accès, les nouveaux membres passent par une invitation déléguée validée côté serveur ; chacun peut ensuite inviter. Aucun changement de code/droits, décision de conception à mettre en œuvre avec DOC-007-B.25-INSCRIPTION.


### DOC-007-B.25-INVITATION-UI — Invitation depuis l'application, 15/12/2026
Priorité haute, à faire. Sylvain demande un moyen intégré à Ispagnac pour chaque membre actif d'envoyer une invitation. Préconisation ergonomique à valider : bouton « Inviter un proche » dans l'Espace familial, accessible à tout membre actif et vérifié y compris fondateur ; création d'un lien individuel serveur, partage via système natif si disponible, WhatsApp, e-mail ou copie du lien, sans saisie de code commun ni intervention administrateur. Afficher expiration et permettre suivi/révocation des invitations non consommées (règles à préciser). Page d'arrivée avec explication, connexion/création de compte, vérification identité et activation automatique transactionnelle après invitation valide. Ne pas exposer lien brut dans journal, registre ou données publiques. Cette UI dépend de l'implémentation serveur admission/autorisation et des contrôles sécurité, aucun bouton inerte ou accès ouvert prématurément. Aucun changement de code ni de droits dans cette étape de recensement.


### DOC-007-B.25-INVITATION-GROUPE — Lien collectif réutilisable, 15/12/2026
Sylvain souhaite pouvoir envoyer un seul lien d'invitation dans le groupe WhatsApp familial, réutilisable par plusieurs destinataires et sans expiration obligatoire, car les membres ne consultent pas tous WhatsApp immédiatement. Cette préférence remplace la recommandation systématique de lien individuel à usage unique et de durée limitée. Prévoir option « Invitation groupée » en plus d'une invitation individuelle si utile, lien opaque à entropie élevée généré côté serveur, valable jusqu'à révocation volontaire par son auteur ou administrateur (durée/limite de bénéficiaires facultatives, recommandation à valider), aucune consommation unique pour lien collectif, chaque compte vérifié autorisé une seule fois après contrôle de validité et d'émetteur actif. Pas de nouvelle intervention administrateur pour chaque inscription. Risque résiduel explicite : toute personne obtenant un lien collectif encore actif peut s'inscrire, même hors famille, si elle vérifie son adresse ; ne pas assimiler secret de lien à preuve familiale. Proposer suivi des inscriptions, possibilité de désactiver le lien sans désactiver les comptes déjà admis, limitations d'abus, journalisation sans jeton brut, contrôle identité et maintien séparation administration technique/fonctionnalités familiales. Accès direct fondateur et accès existants préservés. Statut à faire, aucun code ni droit changé ; contrôles sécurité et admission serveur préalables maintenus.


### DOC-007-B.26-ALBUM-ANNEES — Classement chronologique et archives familiales, 15/12/2026
Sylvain souhaite anticiper l'accumulation d'albums au fil des séjours : classement par dossiers/sous-dossiers, notamment par année, possibilité d'importer des albums de séjours anciens. Priorité haute avant intégration photo familiale, à concevoir. Proposition ergonomique à valider : hiérarchie logique Année > Album/Séjour > Photos, année issue de la date réelle du séjour et non du dépôt; année seule si dates anciennes inconnues, rubrique À dater pour données existantes; liaison facultative à un séjour Firebase existant, titre libre pour événement hors séjour; classement automatique décroissant, année récente dépliée, anciennes repliables avec compteurs, mosaïque compacte avec couverture et pagination/miniatures privées à la demande, filtre année/recherche lorsque volume le justifie. Un seul album principal par séjour suggéré mais contribution de tous membres, sans interdire plusieurs albums ou événement autonome. Préserver photos et index actuels, pas de déplacement Drive ni modification de données à ce stade ; organisation physique Drive par année/sous-dossiers à évaluer séparément, sans déduire qu'elle existe aujourd'hui. Les originaux et copies optimisées déjà déposés restent intacts. Aucun code ni quota changé. Dépendances : invitation familiale sécurisée, droits/quotas/contrôles B.25, miniatures, politique suppression et sauvegarde.


### DOC-007-B.26-ALBUM-ANNEES — Arborescence dynamique participative, 15/12/2026
Sylvain souhaite que tous les membres familiaux actifs puissent créer des répertoires/albums dans l'arborescence Ispagnac sans devoir la construire en amont. Confirmer principe : création à la demande du répertoire annuel si absent et album/sous-répertoire associé, années historiques possibles, réutilisation idempotente et prévention des doublons/concurrence, pas de liste d'années figée. Arborescence extensible et périmètre Ispagnac exclusivement, pas accès direct au Drive ni autres projets. Limites techniques/quota global à dimensionner (pilote actuel 10 albums/30 photos/100 Mo inchangé), pas de promesse stockage illimité. Hiérarchie proposée année > album/séjour > photos ; profondeur libre supplémentaire/dossiers thématiques à évaluer si besoin plutôt qu'imposer. Droits renommage/suppression à définir pour protéger les contributions des autres membres. Aucun code, quota ou dossier modifié ; développement lié à B.25 et B.26.


### DOC-007-B.26 — V0.6.9 arborescence physique annuelle propriétaire préparée, 15/12/2026
Sylvain valide la création dynamique des dossiers et précise que les photos de démonstration ne concernent pas Ispagnac et pourront être supprimées manuellement : ne pas migrer les anciennes photos. Aucune suppression effectuée ; suppression directe depuis Drive laisserait des entrées/quotas d'index obsolètes, prévoir nettoyage ciblé vérifié sans effacer d'autres données ni consentement. Worker V0.6.9 préparé, interface JS v9/CSS v5. Nouveau header X-Album-Year (1800 à année courante+1), identité d'album par nom et année, création à la demande de Photographies > année > album dans le dossier privé existant, réservation transactionnelle d'IDs pré-générés dans clés photoFoldersV1:<root>:... du DO existant, reprise idempotente et contrôle propriétaire avant création; validation métadonnées identité, confidentialité, parent exact sur chaîne entière avant remise de fichiers. Dossiers confirmés supprimés/partagés/déplacés hors app refusés, pas de réadoption arbitraire. Album daté en attente repris par même nom et année. Photos nouvelles de l'album daté stockées dans sous-dossier ; record parent distinct du root, index photoIndexV1 rétrocompatible, anciennes photos et albums sans année restent dans root / groupe À dater, aucun déplacement. Ancienne interface sans année reste compatible côté serveur. Les doublons restent globaux et attachés à leur album initial. Aucun droit familial ouvert, quotas pilotes 10 albums/30 photos/100 Mo inchangés, OAuth/dossier principal/secrets/DO inchangés. Nouveau choix année, affichage repliable par année (récente sélectionnée), compteurs, UI propriétaire de transition; création datée désactivée tant que nouvelle version Worker non détectée depuis photo-list, consultation ancienne maintenue. Mosaïque privée avec couvertures, intégration séjours, droits membres/invitations, quotas progressifs et nettoyage restent à faire. Tests Node 41/41 (39 précédents, 2 tests nouveaux dossiers datés, reprise/concurrence, isolation parent/privacy, ancienne photo lisible, aucun ID Drive exposé), syntaxe et correspondance IDs, absence Data URI graphique vérifiées; aucun test réel Drive ou navigateur ni Wrangler local. Référence repli Worker V0.6.7 39fa3b6a-299b-4b0f-b4a1-777f510e3850 et UI commit adeacffdf2fd3b3f5bc8d0c67157e520eaede78e. Attention repli worker ancien ne sait pas lire les nouveaux fichiers sous dossiers datés ; préserver DO et données, éviter écritures pendant repli. Prochaine action : sauvegarder oauth-worker.mjs local, récupérer nouveau fichier exact GitHub, dry-run puis déploiement, vérifier Pages, créer une année passée et un album neuf, vérifier arborescence Drive et transfert d'une photo non confidentielle; test doublon album et nouveau dossier même année. Ne pas supprimer manuellement les tests tant qu'une procédure de nettoyage index ciblé n'a pas été décidée. Protections administrateur/membres B.25 et contrôles différés non validés en réel à ce jour.

Prompt de reprise : lire registres et HEAD, reprendre DOC-007-B.26 V0.6.9 préparation propriétaire dossiers annuels dynamiques, tests 41/41 ; dry-run/deploy nouveau Worker et essai réel de création album et stockage sous dossier. Anciennes démos hors Ispagnac ne pas migrer, nettoyage ciblé à prévoir ; invitations individuelles/groupées et intégration familiale à faire après B.25, préserver compte fondateur, aucun nouveau consentement.


### DOC-007-B.26 — Compilation à blanc V0.6.9 réussie, 15/12/2026
Sylvain confirme Wrangler 4.173.1 dry-run : Total Upload 57,10 KiB / gzip 11,83 KiB, binding OAUTH_STORE (OAuthStore) reconnu, --dry-run: exiting now sans erreur. Avertissement cf 1.0 informatif, aucune migration demandée. Pages commit 2fb5f0a376c327463dcc273ff8d0b9faddf62c8e : run 49650873128 completed/success. Worker V0.6.7 reste actif jusqu'au déploiement. Prochaine commande npx wrangler deploy --config wrangler.jsonc, relever ID/version ; ensuite essai réel propriétaire dossier annuel, album, photo et vérification Drive. Aucun secret, consentement, migration ni ouverture familiale. Photos de démonstration non migrées, nettoyage ciblé à prévoir.


### DOC-007-B.26 — Worker V0.6.9 déployé, 15/12/2026
Sylvain confirme Wrangler 4.173.1 : upload 57,10 KiB / gzip 11,83 KiB, startup 1 ms, OAUTH_STORE reconnu, upload 5,83 s, déploiement 1,81 s, version active fe1e1a5d-a30d-4cac-8a35-5726765be294. Pages V0.6.9 commit 2fb5f0a376c327463dcc273ff8d0b9faddf62c8e run 49650873128 réussi. Déploiement seul validé. Essai réel à effectuer depuis session propriétaire sur /atc-oauth-admin.html : Ctrl+F5, Actualiser les albums, année et nom d'album correspondant à un véritable séjour Ispagnac, créer, vérifier dossier Photographies > année > album dans Drive, puis transférer une photo réelle non confidentielle et vérifier sa présence. Quotas pilotes et accès propriétaire inchangés. Repli immédiat Worker V0.6.7 39fa3b6a-299b-4b0f-b4a1-777f510e3850 (anciens fichiers uniquement, éviter écritures pendant repli); aucun secret, consentement, migration ou suppression. Contrôles sécurité et invitations déléguées/groupées encore à faire avant accès familial.


### DOC-007-B.26 — Classement annuel réel confirmé, 15/12/2026
Sylvain répond « Ça fonctionne » à l'essai proposé de création d'un album daté et ajout d'une photo avec arborescence Photographies > année > album. Validation utilisateur fonctionnelle du premier classement automatique sur Worker V0.6.9 fe1e1a5d-a30d-4cac-8a35-5726765be294 et interface JS v9. Année, nom, fichier et contrôle visuel précis sur Drive non détaillés ; ne pas déclarer vérifications indépendantes supplémentaires, doublon réel ou relecture photo datée séparément confirmés. V0.6.9 référence propriétaire pour poursuite. Anciennes démos hors Ispagnac non migrées, aucune suppression effectuée : nettoyage ciblé à prévoir. Rester sur accès propriétaire ; reprendre DOC-007-B.25 contrôle membre Test distinct (adresse affichée dans administration, confirmer actif et vérifié, HTTP 403 attendu sur album/list et doc/list), puis conception invitation individuelle/groupée et intégration accès familial distinct de l'administration. Ne pas renouveler OAuth, recréer dossier ou répéter validations acquises. Quotas pilotes, sécurité différée, mosaïque/minatures et rattachement séjours à traiter.


### DOC-007-B.27 — V0.6.10, albums non datés et reclassement, 16/12/2026
Sylvain valide la création sans année et le reclassement ultérieur. Réalisation propriétaire : année actuelle préremplie, champ vide = Non daté, années 1800 à année courante+1, dossier physique Photographies > Non daté > album créé sur demande. Les albums à dossier physique (V0.6.9 et suivants) peuvent être reclassés vers une autre année ou Non daté avec confirmation. Déplacement du dossier par Drive files.update (PATCH addParents/removeParents), aucun transfert/effacement de photos, identifiants, contenu et quotas inchangés. Vérification du compte, racine, branches et confidentialité, réservation durable de la destination, sérialisation des opérations photo dans le DO, reprise vers la même destination après réponse perdue, lecture/écriture bloquées pour l'album en reclassement, refus homonymie (pas de fusion). Dossiers annuels vides conservés. Les anciens albums logiques de démonstration (sans dossier physique, hors Ispagnac) restent consultables sous Non daté avec mention ancien album, non déplaçables et non migrés conformément à la décision de ne pas migrer les démos ; nettoyage ciblé restant à définir. Aucun accès familial ouvert. Worker 0.6.10 et interface JS v10/CSS v6, protocole albumYearVersion=2. Tests Node 43/43 (dont non daté, aller-retour, conservation ID et octets, quota, collision, non-propriétaire, réponse perdue, reprise) ; syntaxe, identifiants HTML et absence de Data URI graphique vérifiés. Google Drive simulé, pas de test réel ni navigateur/Wrangler local. Prochaine action : sauvegarde locale V0.6.9, téléchargement exact oauth-worker.mjs, dry-run puis déploiement si OK, relever version. Essai réel minimal : créer album Non daté, ajouter une photo, déplacer vers année connue puis vérifier aperçu/téléchargement et arborescence Drive. Préserver DO et données ; retour V0.6.9 incompatible avec albums non datés physiques (année interne 0) et déplacement interrompu ; éviter toute écriture/repli ancien après utilisation, privilégier correction en avant. Référence avant modification Worker fe1e1a5d-a30d-4cac-8a35-5726765be294, HEAD f13b6412ff6845e91418e0ad0979da97065c812a. B.25 membre Test, sécurité différée, invitations et interface familiale toujours en attente. Aucun nouveau secret, consentement, migration ou suppression.


### DOC-007-B.28 — Photothèque familiale collaborative et suppression, 16/12/2026
Priorité haute, conception avant ouverture familiale. Demande confirmée de Sylvain : tout membre familial inscrit, actif et autorisé peut ajouter ses propres photos à n'importe quel album familial déjà créé par un autre contributeur (exemple séjour partagé mère/enfants), sans restriction au créateur de l'album ni obligation d'avoir lui-même réservé le séjour. Conserver attribution de chaque dépôt à l'UID Firebase vérifié côté serveur, identité d'affichage, album et dates ; accès au seul périmètre Ispagnac, pas d'accès Drive direct. Ne pas attribuer arbitrairement les photos historiques sans auteur connu ; traiter séparément les données de démonstration. Proposition soumise à validation (pas de décision utilisateur sur suppression à ce stade) : membre peut créer/consulter/contribuer/télécharger et supprimer ses propres photos seulement ; administrateur peut modérer toutes les contributions ; créateur peut renommer/reclasser son album et supprimer seulement s'il est vide, administrateur peut supprimer un album non vide avec confirmation et restauration possible ; créateur n'est pas propriétaire des photos d'autrui. Corbeille privée applicative proposée 30 jours, restauration par contributeur ou administrateur, suppression définitive après délai selon mécanisme à concevoir et valider, journal des actions, cohérence index/Drive/quotas (corbeille incluse jusqu'à purge), idempotence et contrôle d'autorisation côté serveur, protection des albums partagés contre suppression en cascade non autorisée. Prévoir signalement et traitement par administrateur si nécessaire ; vérifications réelles compte Test et non-régression avant ouverture. Aucun code ni permission ni fichier Drive modifiés ; B.27 reste en attente de déploiement/validation réelle.


### DOC-007-B.27 — Compilation à blanc V0.6.10 réussie, 16/12/2026
Sylvain confirme Wrangler 4.173.1 dry-run : 63,39 KiB / gzip 12,91 KiB, OAUTH_STORE (OAuthStore) reconnu, sortie normale sans erreur. Première tentative depuis mauvais répertoire corrigée ; ancienne compilation 57,10 KiB identifiée, fichier V0.6.10 retéléchargé dans C:\Users\sylva\ATC-Documents. Déploiement puis essai réel du classement Non daté/reclassement restant à faire, aucun nouveau consentement ni secret. V0.6.9 reste référence déployée jusqu'à confirmation.


### DOC-007-B.27 — V0.6.10 déployée, 16/12/2026
Sylvain confirme déploiement Wrangler 4.173.1 : 63,39 KiB / gzip 12,91 KiB, startup 3 ms, OAUTH_STORE reconnu, upload 6,43 s, triggers 1,86 s, version active b93b8599-6395-4266-b240-84444b8b98c5. Déploiement seul validé. Essai réel restant : depuis administration propriétaire Ctrl+F5, actualiser albums, créer un album année vide, déposer photo, reclasser vers année connue puis vérifier photo et arborescence Drive ; ne pas répéter tests OAuth déjà validés. B.28 contributions familiales et suppression à traiter, pas d'ouverture familiale à ce stade.


### DOC-007-B.27-AN01 — Anomalie consultation après reclassement, 16/12/2026
Priorité haute, ouverte. Sylvain signale que les photos de l'année reclassée semblent ne plus être proposées en consultation/aperçu sur V0.6.10 b93b8599-6395-4266-b240-84444b8b98c5. Cause non confirmée. Code : les photos restent référencées par ID d'album stable, l'UI montre uniquement les photos de l'album sélectionné et boutons si complete=true ; désactivation pendant reclassement en cours ou dossier incomplet. Tests simulés de relecture après déplacement passent mais essai réel non validé. Demander actualisation de la liste, choix dans année de destination, nombre de photos, bouton absent/grisé ou erreur HTTP après clic ; vérifier aussi que la photo n'avait pas été refusée comme doublon global et présence Drive si nécessaire. Ne pas supprimer, réimporter ni déplacer à nouveau les fichiers tant que diagnostic non établi. Aucun changement de code ni de données.


### DOC-007-B.27-AN01 — Correctif interface aperçu, 16/12/2026
Capture Sylvain : une photo JPEG listée avec boutons Aperçu/Télécharger actifs, statut « Fichier vérifié. Aperçu privé. » mais image absente de la zone visible ; le serveur a donc confirmé la relecture pour ce fichier selon le statut de l'interface, pas preuve indépendante du chemin Drive ni de la cause exacte. Correctif frontal uniquement JS v11/CSS v7 : dialogue modal natif, décodage de l'image avant annonce de succès et ouverture, erreur explicite si illisible, fermeture bouton/Échap avec révocation Blob, garde session et nettoyage. Aucun changement Worker, index, droits, Drive ou consentement. Tests 46/46 dont 3 nouveaux tests simulés (ouverture/fermeture, échec décodage, session changée) ; syntaxe, correspondance des IDs, absence Data URI graphique. Navigateur réel non testé. Attendre Pages puis Ctrl+F5, ouvrir l'album reclassé, cliquer Aperçu ; confirmer image et fermeture. Garder b93b8599-6395-4266-b240-84444b8b98c5, pas de nouveau Wrangler. Anomalie en attente de validation utilisateur ; ne pas conclure perte de données.


### DOC-007-B.28 — Demandes de retrait entre membres, 16/12/2026
Décision confirmée de Sylvain : une demande de suppression de photo d'autrui ne doit pas solliciter automatiquement l'administrateur ; elle est destinée directement au contributeur ayant publié la photo (pas nécessairement le photographe). Proposition de parcours : bouton Demander le retrait, motif facultatif, notification privée dans Ispagnac au contributeur, réponse/échange entre demandeur et contributeur, acceptation entraînant corbeille selon règles à valider. Administrateur conserve pouvoir de modération exceptionnel sans notification automatique ni circuit d'approbation systématique. Prévoir demandes non traitées, auteur inconnu/compte désactivé (pas d'attribution arbitraire), signalement exceptionnel volontaire si nécessaire, confidentialité des échanges, limitation anti-abus, statut et journal des actions. Aucun développement ni ouverture de droits à ce stade. L'interface ATC Documents Administration reste banc d'essai propriétaire ; la photothèque, les documents et invitations devront être intégrés au portail Ispagnac, sans connexion Drive des membres.


### DOC-007-B.27-AN01 — Correctif aperçu validé par Sylvain, 16/12/2026
Pages commit 2789ef256b315444ef5e5bbf20e59705656fbe20 et commit documentaire b96f2429a8491ccd8281d06a8c59dd2e9067f558 : completed/success. Après correction modale, Sylvain confirme « Ok, tout fonctionne » à la demande de vérifier le nouvel aperçu de l'album reclassé. Validation utilisateur fonctionnelle du reclassement/consultation, AN01 clos ; chemin Drive précis, aller-retour et fermeture non explicitement détaillés, ne pas inventer d'autres essais réels. Worker V0.6.10 b93b8599-6395-4266-b240-84444b8b98c5 + UI JS v11/CSS v7 devient référence propriétaire. 46 tests simulés réussis. Reprendre B.25 : compte Test actif/vérifié distinct et refus des routes propriétaires, puis invitations et B.28 albums collaboratifs, droits de suppression/corbeille à finaliser et demande de retrait directement au contributeur. Pas de nouvel OAuth, migration ou suppression des démos, sécurité différée avant ouverture familiale.


### DOC-007-B.25 — Contrôle réel compte Test, premier refus confirmé, 16/12/2026
Sylvain répond « HTTP 403 » aux instructions de connexion en navigation privée avec compte Test et essais Actualiser les albums/Actualiser la liste documents sur administration V0.6.10. Refus réel confirmé par utilisateur ; route(s) précise(s), identité distincte affichée, compte actif et email vérifié non explicitement confirmés. Demander uniquement confirmation de ces points avant de déclarer les 2 routes testées par membre valide. Aucun consentement Google supplémentaire, aucune modification code, secrets ou permissions.


### DOC-007-B.25 — Séparation propriétaire/membre confirmée, 16/12/2026
Sylvain confirme à la demande de contrôle du compte Test actif/vérifié et des deux listes : « Oui, c'est bien ça, avec mon compte administrateur j'accède à tout. Avec mon compte test j'ai bien HTTP 403 ». Validation utilisateur du refus réel de l'administration propriétaire pour compte Test, accès administrateur opérationnel. Ne pas répéter ce test ni OAuth. Ce contrôle ne valide pas les autres scénarios de sécurité différés (révocation, expiration, journalisation, quotas, etc.) ni les futures routes familiales. Prochaine étape : conception et réalisation du mécanisme d'invitations réutilisables révocables, vérifier règles Firestore réelles et admission sécurisée avant ouverture familiale ; B.28 contributions et retrait direct au contributeur. Worker/V0.6.10 inchangés.


### DOC-007-B.29 — Invitations, audit préalable des règles d'admission, 16/12/2026
Priorité haute, conception en cours, production non modifiée. HEAD 787442b185c1c86ee1cd0f6b0c6f28d089dd1e53. Vérification dépôt : js/firebase-members.js appelle getDocFromServer(members/{uid}), exige emailVerified et active=true ; js/connexion.js contrôle membership ; connexion Google crée l'identité Firebase si nécessaire, formulaire email actuellement connexion uniquement, inscription email à prévoir. firestore.rules racine (members get propre UID, writes interdits et deny all) est obsolète selon registres, firestore.calendar-proposed.rules partiel, autres fragments R181/R190 ne constituent pas les règles consolidées effectivement publiées. R181 a été publiée sur confirmation utilisateur, R190 reste à vérifier. Bloquant : obtenir copie intégrale des règles actuellement actives via Console Firebase Firestore/Règles (pas de changement ni publication), préserver toutes les règles existantes. Ne pas remplacer par fichier racine. Conception proposée : invitations opaques cryptographiquement aléatoires, individuel 1 usage, groupée réutilisable sans expiration imposée, révocation, tout membre actif/vérifié peut inviter, lien fragment sans secret dans URL requête/journaux, validation d'identité puis admission atomique avec vérification actuelle de l'invitation et de l'émetteur, création strictement de son propre members/{uid} actif avec champs autorisés, aucune auto-réactivation, aucun rôle admin via invitation, aucune énumération publique des jetons, protection abus/rate limits, journal minimal ; étudier transactions et getAfter Firebase ou passerelle serveur à droits strictement limités, tests règles émulateur et deux comptes avant publication. Pas de nouvel IAM, secret, facturation ou nouvelle autorisation Google sans nécessité validée. Droits propriétaires ATC inchangés. B.28 albums et sécurité différée en attente. Prochaine action : Sylvain transmet le texte des règles actives (aucun secret ni mot de passe) ; fusion sécurisée et contrôle non-régression avant publication.


### DOC-007-B.29 — R190 reçue ; candidate R191, 16/12/2026
Sylvain a transmis les règles intégrales actuellement actives R190. Copie exacte sauvegardée dans `firebase-rules/production-r190.rules` (29 681 octets). Candidate `firebase-rules/production-r191-candidate.rules` : modification ciblée de members et ajout familyInvitations/familyInvitationLimits ; toutes les autres règles conservées à l'identique. Admission en lot atomique (getAfter), identité vérifiée, création uniquement du propre UID absent, aucun rôle administrateur, invitation individuelle à usage unique ou groupée sans échéance imposée, révocation irréversible par émetteur actif ; restriction de lecture aux invitations propres et temporisation d'émission 10 s par membre. Les liens groupés sont des secrets au porteur, transmissibles ; il faudra expliquer la révocation (n'exclut pas les membres déjà admis). Limite d'émission choisie à titre conservatoire, protection abusive complémentaire à revoir. Tests de syntaxe JS, copie R190 et absence de ressources Base64/Data URI réussis localement ; tests réels de règles et concurrence définis dans `tests/firestore-emulator/invitations.mjs`, à exécuter dans CI existante avec les autres tests. Aucun résultat émulateur revendiqué à ce stade. Pas de publication Firebase, pas de changement Worker, pas d'ouverture familiale. Priorité P0 : obtenir CI verte, corriger tout échec, intégrer parcours invitation/inscription sécurisé au portail (fragment URL, vérification email, création atomique, révocation), puis validation et ouverture contrôlée. Ne pas republier les anciens fichiers incomplets de règles ; retour possible vers R190. B.28 albums collaboratifs, retrait direct au contributeur et contrôles différés restent à faire. Reprise : lire les deux registres, consulter exécution CI du dernier commit R191 ; ne pas répéter OAuth, transfert, déduplication, séparation admin/Test déjà validés. 


### DOC-007-B.29 — CI R191 réussie, 16/12/2026
Commit 1969c1ebdd741daa438d0961c2da43667ee827ce : workflow Firebase security candidate run 49706493023, job 153116295074, completed/success. Journal vérifié : « R191: admission, invitation, expiration non imposée, révocation, accès, atomicité et R190 préservée. » puis script exited successfully (code 0). Tests positifs/négatifs émulateur réussis, y compris concurrence individuelle, invitations groupées, révocation, usurpation, accès anonyme et membre inactif. Tests existants exécutés également. Empreinte Git de la sauvegarde R190 identique au fichier transmis : 9ab97e3ceca6aced1847b668167c3a9103530e98. Statut : règles candidates validées en émulateur, non publiées ; aucune validation utilisateur de l'admission réelle. Étape suivante : implémenter l'émission et la réception des invitations au sein du portail Ispagnac, vérifier parcours d'identité (Google/email), puis organiser publication R191 et essai réel ciblé sans ouvrir à toute la famille avant contrôles. R190 reste active, Worker V0.6.10 inchangé, droits admin/Test déjà validés. Aucun lien réel créé. 


### DOC-007-B.29 — Intégration au portail, 16/12/2026
Développement réalisé : Mon compte familial (connexion.html, JS/CSS v1257) propose émission et liste de liens personnels, individuel/groupé, copie, partage WhatsApp explicite, révocation, indication des utilisations. Affichage de gestion uniquement si membre actif/vérifié et lecture serveur de familyInvitationLimits autorisée (R190 refuse, donc fonctionnalité masquée jusqu'à R191). Réception par fragment #invitation, jeton 256 bits aléatoire, effacé de l'adresse et conservé dans sessionStorage de l'onglet jusqu'à acceptation/abandon ; referrer no-referrer, aucun jeton en query du portail. Inscription e-mail et vérification ou compte Google existant, confirmation explicite « Rejoindre la famille » ; aucun accès tant que lot atomique n'a pas été accepté par règles. Aucun changement de rôle admin ou OAuth Drive. Module de lot partagé avec tests réels émulateur ; tests unitaires locaux liens, syntaxe JS, DOM et absence Base64/Data URI réussis. CI à vérifier ; aucun test navigateur réel ni publication R191 à ce stade. R190 et Worker V0.6.10 inchangés. Les liens groupés doivent rester dans le cadre familial ; révocation ne retire pas accès déjà attribués. Si validation CI, demander publication manuelle du fichier consolidé R191 EXACT, vérifier un nouvel invité en environnement réel sans distribuer de lien groupé avant contrôles ; le compte Test déjà membre ne permet pas de valider une nouvelle admission. Gestion via Mon compte familial plutôt que page technique. B.28 albums collaborateurs/retraits directs et sécurisation différée en attente.


### DOC-007-B.29 — Intégration validée en CI, 16/12/2026
Commit ea0e3a90ec2d766feb702df9b4c810ac55c4acf3 ; workflow Firebase security candidate run 49707023923, job 153118042639 completed/success. Journal vérifié : contrôles liens et confidentialité réussis, R191 admission/invitation/révocation/atomicité/R190 préservée, script exited successfully (0). Tests incluent désormais l'API cliente réellement utilisée par le portail. Validation émulateur positive, aucun test réel navigateur ou nouvel inscrit à ce stade. Prochaine action utilisateur : publier la candidate consolidée `firebase-rules/production-r191-candidate.rules` complète dans Console Firebase/Firestore/Règles (R190 sauvegardée ; aucun changement d'un autre fichier). Puis vérifier publication et tester émission individuelle avec admin, admission réelle via identité distincte non membre, révocation, accès membre normal ; ne pas distribuer de lien familial groupé à ce stade. Aucun déploiement Wrangler ni renouvellement OAuth. Contrôles de sécurité différés/B.28 restent ouverts. 


### DOC-007-B.29 — Publication R191 confirmée par Sylvain, 16/12/2026
Sylvain confirme explicitement que la publication des règles consolidées R191 a été faite dans Firebase. Confirmation utilisateur de publication, non vérifiée indépendamment par la console. R190 conservée en restauration. Prochain test réel : ouvrir Mon compte familial via portail avec Sylvain, créer une invitation individuelle de test, vérifier affichage active/0 inscription, ouvrir lien en navigation privée avec une identité vérifiée non membre (pas le compte Test déjà habilité). Vérifier admission, accès familial, compteur 1, non-réutilisation et révocation du lien groupé séparément ; aucune diffusion au groupe familial avant contrôles. Worker V0.6.10 inchangé, aucun Wrangler ou nouvel OAuth requis.


### DOC-007-B.29 — Admission réelle réussie ; amélioration UX profil, 16/12/2026
Sylvain confirme création d'un lien individuel, interface d'invitation reçue en navigation privée. Captures : compte existant refusé à la création, compte préexistant désactivé refusé en connexion (auth/user-disabled), puis création d'un compte de test avec e-mail vérification envoyé. Après vérification et acceptation, Sylvain confirme « C'est bon, j'ai bien été intégré à la famille. » Admission réelle validée par utilisateur ; compteur 1, non-réutilisation réelle et révocation du lien groupé pas encore explicitement vérifiés. Ne pas répéter l'inscription déjà validée. Demande ergonomique : le lien de création de profil en bas était trop discret et nécessitait défilement. Correctif JS/CSS v1258 : lorsque l'habilitation familiale et lecture du profil confirment qu'il manque le prénom/couleur, boîte modale « Bienvenue dans la famille ! » avec bouton direct vers profil-famille.html, pas de fermeture accidentelle Échap, pas de modal pour les profils complets. Bouton profil remonté avant les réglages du compte et les invitations, pour accès permanent. Aucun changement de règles R191, Worker ou données. Tests locaux module, syntaxe, DOM, absence Base64/Data URI réussis ; CI à vérifier. Validation réelle de la nouvelle UX reste à faire, idéalement avec le nouveau compte déjà admis si profil encore incomplet (pas besoin de nouvelle invitation). Contrôles différés, réel compteur/révocation et B.28 toujours ouverts.


### DOC-007-B.29 — Correctif profil : CI réussie, 16/12/2026
Commit 3528411033478a2abd868ff9bf5129277654fd1d ; workflow Firebase security candidate run 49709950563, job 153127776781 completed/success. Log vérifié : parcours personnalisation (absent/incomplet/existant, dialogue unique, pas de fermeture involontaire), R191 et tests de non-régression, script code 0. Attendre la publication Pages puis actualiser Mon compte familial (Ctrl+F5) avec le nouveau membre déjà intégré si le profil est encore incomplet. Ne pas supprimer un profil existant pour ce test. Validation UI réelle à venir ; aucune nouvelle modification Firebase ni Worker. 


### UX compte familial — changement e-mail contextuel, 16/12/2026
Sylvain demande de masquer « Actualiser mon compte après validation » en utilisation normale et de le faire apparaître seulement lors d'une demande de changement d'adresse. Correctif JS/CSS v1259 : bouton masqué par défaut ; après envoi réussi par Firebase verifyBeforeUpdateEmail, message box contextualisée et panneau « J’ai validé ma nouvelle adresse ». Marqueur local navigateur isolé par UID, persiste au rechargement, sans mot de passe ni jeton ; application ne prétend pas connaître les demandes effectuées sur un autre appareil. Après confirmation serveur de l'adresse cible vérifiée, rappel supprimé ; possibilité de masquer le rappel local sans révoquer le lien déjà reçu. Si session expirée, reconnexion avec nouvelle adresse. Aucun changement de règles Firebase, Worker, OAuth ni données serveur. Tests locaux module (normal, demande, persistance, isolation, validation, masquage, panne stockage), syntaxe, DOM, absence Base64/Data URI réussis. CI à vérifier ; validation navigateur réelle du changement d'adresse non réalisée pour ne pas modifier inutilement un compte. B.29 admission réelle validée, contrôles restants (compteur, révocation, non-réutilisation) et B.28 toujours ouverts.


### UX compte familial — CI rappel e-mail réussie, 16/12/2026
Commit bf708b6657eb9c7e0bc8417246f5747caf5321e4 ; workflow Firebase security candidate run 49710424390, job 153129384191 completed/success. Log vérifié : changement e-mail masquage, persistance, isolation, validation, abandon et stockage indisponible ; tests profil, invitations et calendrier, script code 0. Mise en dépôt validée par CI, rendu navigateur réel à vérifier après publication Pages ; ne pas modifier inutilement une adresse pour tester. Actualiser Mon compte familial (Ctrl+F5) pour vérifier l'absence de rappel sans demande. Aucun changement Worker/règles/services.


### UX inscription — confirmation de l'enregistrement du profil, 16/12/2026
Sylvain signale que le bouton « Enregistrer mon profil » ne donne aucun retour visible au bas de la page, et que le lien Retour au portail est discret. Analyse : l'ancien code affichait le succès dans le statut situé en haut de page, après transaction Firestore ; aucune preuve de succès réel du clic en capture seule. Correctif profil-famille HTML/JS/CSS v1260 : libellé Enregistrement… et champs bloqués durant transaction ; boîte modale « Profil enregistré ! » avec bouton « Accéder au portail Ispagnac » seulement après résolution sans erreur et session toujours identique. Échec/conflit couleur affiché près du bouton, pas de fausse confirmation ; formulaire conservé. Pas de changement de règles, OAuth, Worker ni gestion données. Tests locaux VM (attente, succès, erreur réseau, couleur prise, double-clic, changement identité), syntaxe, DOM, absence Base64/Data URI réussis. CI à vérifier. Validation réelle de l'UX à faire sans recréer de compte ; enregistrer simplement le même prénom/couleur sur le compte de test si souhaité. Contrôles de sécurité différés/B.28 et B.29 compteur/révocation restent ouverts.


### UX inscription — validation explicite des champs profil, 16/12/2026
Sylvain demande de laisser « Enregistrer mon profil » cliquable même lorsque le prénom et/ou la couleur manquent et d'afficher les messages exacts. Correctif profil-famille v1261 : validation JS explicite au clic (novalidate pour éviter message natif concurrent, champ prénom conserve required) ; si prénom vide ou espaces, modale « Veuillez renseigner votre prénom. » ; sinon si aucune couleur valide, « Veuillez choisir une couleur. » ; après fermeture, focus sur le champ ou la première couleur disponible. Aucune écriture Firestore dans ces cas. Bouton désactivé seulement pendant chargement initial/transaction, confirmation de succès v1260 conservée. Tests VM locaux étendus (formulaire vierge, blanc, prénom seul, focus, aucune écriture invalide, enregistrement valide), syntaxe, DOM, absence Base64/Data URI réussis. CI à vérifier sur ce commit incluant v1260. Aucun changement de règles Firebase/Worker ni données. Validation réelle navigateur à venir. 


### UX inscription — CI confirmation et validation réussies, 16/12/2026
Commit v1260 45e718575a3e6e1949280b956b6b55231634ca59 : workflow run 49710802827 completed/success. Commit v1261 e052b892a35fa8ecff0ea1272dfb2434f0d70045 : workflow Firebase security candidate run 49710963858, job 153131128445 completed/success. Log vérifié : enregistrement profil (succès, erreur, concurrence, session ; assertions ajoutées prénom/couleur manquants et focus), R191 et non-régression, script code 0. Mise en dépôt validée par CI, rendu navigateur réel à vérifier après publication Pages ; recharger profil-famille.html, pas de nouveau compte nécessaire. Aucun changement Worker/règles/services.


### UX invitations — deux boutons et gestion en modale, 16/12/2026
Sylvain demande de masquer les champs/liens d'invitation dans Mon compte familial, de ne conserver que deux boutons individuel/collectif et d'afficher les liens/actions dans une message box au clic. Correctif connexion JS/CSS v1262, module invitations UI v2 : boutons « Invitation individuelle », « Invitation collective » ; aucun lien chargé ni rendu initialement ; au clic, modale du type sélectionné avec récupération serveur des propres invitations, liens actifs uniquement copiables/partageables/révocables et historique utilisé/révoqué replié. Si aucun lien actif de ce type, création automatique d'un lien au clic ; sinon réutilisation des liens actifs existants, bouton explicite « Créer une nouvelle invitation ». Aucun lien créé lors du simple chargement du compte ; aucune diffusion automatique. Fermeture efface les liens du DOM, changement d'identité ferme et isole les données. Toutes les règles R191, quotas d'émission, droits et parcours d'admission inchangés. Tests locaux VM (masquage, filtrage, création unique vs réutilisation, copie, révocation, fermeture/isolation), syntaxe, DOM, absence Base64/Data URI réussis. CI à vérifier, pas de test réel ni émission de lien réel par assistant. Contrôles B.29 compteur/non-réutilisation/révocation réels et B.28 albums restent ouverts. 


### UX invitations — CI modales réussie, 16/12/2026
Commit 5dfcf8708c5dddb0e6176793363059113cd9ac73 : workflow Firebase security candidate run 49712490895, job 153136139371 completed/success. Log vérifié : invitations modales (aucun lien initial, filtrage, réutilisation, création, copie, révocation, fermeture/isolation), R191 et non-régression, script code 0. Mise en dépôt validée par CI, rendu navigateur réel à vérifier après publication Pages ; recharger Mon compte familial. Sylvain interroge le libellé « Révoquer » : expliqué annulation d'un lien non utilisé ou désactivation d'un lien collectif, sans retrait de membres existants ; libellé plus explicite proposé, pas encore validé/changé. Aucun lien réel supprimé, aucun changement Worker/règles/services.


### UX invitations — séparation annulation et création, 16/12/2026
Sylvain demande une section permanente séparée sous les boutons individuels/collectifs pour une invitation envoyée par erreur, donnant accès à l'historique et au dernier lien en priorité. Correctif connexion JS/CSS v1263, UI invitations v3 : section « Tu as envoyé un lien à la mauvaise personne ? » / « Désactiver un lien d’invitation », espacée des boutons création. Les modales création ne proposent plus de désactivation ni historique inactif ; gestion dédiée liste les liens actifs propres des deux types, récents en premier (tri serveur client existant), type/date/heure et suffixe de lien pour identification, historique utilisé/désactivé replié. Bouton « Désactiver ce lien » avec confirmation explicite ; pas de création en ouvrant la gestion, pas de réactivation, pas de suppression de membres. L'application connaît les liens créés et leurs utilisations, pas les destinataires ni l'envoi réel WhatsApp. Aucun changement de règles R191, Worker/OAuth, données réelles ; aucun lien réel désactivé par assistant. Tests VM locaux étendus (séparation visible, absence création en gestion, ordre, désactivation ciblée, autres liens préservés), syntaxe, DOM, absence Base64/Data URI réussis. CI à vérifier, contrôle navigateur réel à faire. B.28 et contrôles différés B.29 en attente.


### UX invitations — CI gestion distincte réussie, 16/12/2026
Commit 8b012ee38103f6c3905906d42e9a6dfd07c404b3 : workflow Firebase security candidate run 49712990202, job 153137786941 completed/success. Log vérifié : tests invitations modales (gestion distincte sans création, ordre récent, désactivation ciblée, autres liens, fermeture/isolation), R191 et non-régression, script code 0. Mise en dépôt validée par CI, rendu navigateur réel à vérifier après publication Pages ; recharger Mon compte familial. Aucun lien réel désactivé ni service/règle/Worker changé.

### UX-REGL-001 — V1.10.199 — Réglages généraux et atelier contextuel, 16/12/2026
Sylvain valide la fusion compte/profil, l'accès séparé Invitations, six cartes compactes en 2 × 3, et la roue crantée propre à Scalextric pendant l'atelier. Réglages : Mon compte, Invitations, Navigation, Apparence, Animations, Aide. Compte et Invitations utilisent deux vues de connexion.html (sans dupliquer Firebase ni modifier les droits), profil accessible en haut du compte ; préférences locales (mot d'accueil/lien du groupe WhatsApp existant) conservées dans Réglages > Mon compte > Préférences de cet appareil. Le retour des vues compte/invitations mène aux réglages ; l'admission par fragment d'invitation reste inchangée. Invitation individuelle/collective et annulation distincte conservées. Roue crantée atelier : dialogue dans l'iframe existante, message accepté uniquement de même origine et du parent attendu, contrôle de disponibilité et droits locaux existants ; trois fonctions Préférences des fiches, Photos en ligne/crédits, Sauvegardes/restauration conservées ; pas de seconde roue, pas de réinitialisation de la collection. Cache portail v1299 et atelier v147. Cartes compactes sans blocage du zoom/défilement sur les très petits écrans.
Statut : implémentation et tests locaux syntaxe, six cartes/liens, routage contextuel, garde des messages, trois actions atelier, tests VM existants compte/profil/invitations, absence Base64/Data URI réussis. Vérification visuelle réelle et CI à confirmer : Chromium local absent, aucun test navigateur effectif ni action sur un compte réel. Priorité haute : confirmer les six cartes sans scroll sur téléphone standard, chaque navigation, roue contextuelle en atelier (catalogue/collection/circuits), retour, trois modales et absence de régression de données, accès invitation autorisé, compte et invitation reçue. Aucune modification Firebase R191, Worker V0.6.10, OAuth, données ou droits. B.28 et contrôles différés B.29 restent ouverts. Repli : 1e366debfc2192ae8c57d696d5f3be01ddb76328. Reprise : lire les deux registres et vérifier main/Actions, ouvrir portail V1.10.199, ne pas refaire les validations Drive/OAuth déjà acquises.

### DOC-007-B.28 / UX-ALBUM-001 — V1.10.200 — Création d’album souple (16/12/2026)
Priorité haute. Sylvain signale dans Souvenirs > Albums que l'ancien formulaire impose deux dates précises et exige de parcourir les mois ; il demande uniquement le titre obligatoire, une incitation à renseigner une année, dates précises facultatives. Réalisé dans le portail local (js/app.js, css/souvenirs.css v2, cache v1300) : titre libre non vide, année à quatre chiffres facultative sans valeur par défaut, dates de début/fin natives repliées et facultatives individuellement ; année déduite de la première date connue si champ année vide, traversée d'année autorisée, incohérences signalées sans perdre le formulaire, aucun jour/mois/année fictif. Groupes par année décroissante, « Année à préciser » en dernier ; anciennes fiches datées classées par leur date sans migration ni modification, indices originaux conservés pour consultation, ajout, légende et suppression. Contrôle de doublon de période complète existant préservé ; plusieurs albums sans dates/autres précisions acceptés. En cas d'échec stockage local création annulée avec message. Une mention visible évite de confondre albums locaux et stockage familial Drive. Tests locaux : syntaxe, absence Base64/Data URI, VM titre seul, année seule, dates partielles, période complète, transition année, rejet valeurs incohérentes, doublon complet, regroupement/indices, conservation anciens médias, échec stockage, OK. Aucune action sur albums réels, aucun changement Worker V0.6.10, OAuth, Firebase ou permissions. Reste à valider rendu navigateur réel après Pages et intégrer ce modèle dans B.28 (albums collaboratifs, ajout par plusieurs membres, demande de retrait au contributeur, modification ultérieure du classement/année, contrôles sécurité différés). Ne pas assimiler cette UI locale à une publication Drive ; pas de nouveau déploiement Wrangler requis. Repli ca824c7cae20e7af0faa159b8414a096b75dc65d. Reprise : lire registres, vérifier main/Actions, ouvrir portail V1.10.200 et tester titre seul et année 2023 ; ne pas répéter essais OAuth/Drive déjà acquis.

### DOC-007-B.28.01 — Worker V0.6.11 candidat — pilote albums familiaux (16/12/2026)
Sylvain valide la reprise immédiate de B.28. Référence production : Worker V0.6.10, version Cloudflare b93b8599-6395-4266-b240-84444b8b98c5 (dernière confirmée), dépôt avant modification d72b01915e75887c2f6f6e9321fe54f4606aaf90. Développement candidat : /family/photo-album, /family/photo-list, /family/photo-upload, /family/photo-read (POST, origine officielle, même DO, contrôle Firebase identité/expiration/révocation/habilitation active avant accès et aux points sensibles). Les routes /oauth existantes restent strictement propriétaire, documents/OAuth/reclassement inchangés. Pilote fermé au propriétaire et à un seul UID Test explicitement configuré via secret Cloudflare ATC_FAMILY_PILOT_UID ; sans secret, propriétaire seul. Aucun mécanisme d'ouverture collective à ce stade. Le membre ne peut pas auto-déclarer son UID/attribution. Index familyPhotoIndexV1 et dossiers réservés familyPhotoFoldersV1 séparés, même dossier racine ATC Documents – Ispagnac, sous-racine « Photographies familiales » pour ne pas exposer ni déplacer les démonstrations déjà dans « Photographies ». Aucun import automatique/local ou modification de données existantes. Titre seul, année facultative/déduite, début/fin facultatifs et validés, classement Non daté, années dans limites existantes du Worker ; UID créateur et contributeur déterminés par le serveur, indicateur mine, aucun ID Drive, hash ou jeton retourné. Membres admis au pilote peuvent créer/lire/contribuer aux albums indépendamment de leur créateur. Déduplication familiale par album, attribution originale conservée, reprise d'une réservation incomplète réservée à l'auteur ; quotas pilote isolés 10 albums, 30 photos, 100 Mo, 5 Mo/fichier, contrôles format/dimensions/intégrité et confidentialité existants réutilisés. Aucun changement de scope OAuth, secrets existants, migrations DO, Firebase, ni production. Tests locaux node --test oauth-test.mjs owner-test.mjs : 41/41 réussis, dont trois nouveaux scénarios famille (isolation, rôle, révocation, attribution, dates, interruption, quotas, accès DO), syntaxe et anti-Base64 réussis ; tests simulés uniquement, pas de test réel ni déploiement. Workflow ATC Documents laboratoire actuel ne cible pas atc-documents-worker ; pas de résultat CI affirmé. Prochaine action : sauvegarder oauth-worker.mjs V0.6.10 local, récupérer candidat épinglé, Wrangler dry-run (pas de déploiement automatique), demander confirmation du résultat puis déployer. Configurer ensuite ATC_FAMILY_PILOT_UID avec UID exact du compte Test existant (ne pas communiquer secrets). Étape B.28.02 : raccorder Souvenirs/Albums aux quatre routes (aucun fallback silencieux local, afficher les contributeurs via profils, vues distinctes stockage local/partagé), épreuve réelle avec deux comptes et premières photos non confidentielles. B.28.03 : demandes de retrait entre membres, suppression vérifiée/restauration, reclassement, quotas production, revue sécurité et contrôles différés B.29 avant ouverture à tous ; documents ensuite. Ne pas répéter OAuth ni l'admission réelle déjà validés. Repli depuis commit précédent et rollback Cloudflare sur V0.6.10 si besoin, ne pas effacer de stockage.

### DOC-007-B.28.01 — V0.6.11 déployée (16/12/2026)
Sylvain fournit la sortie Wrangler 4.173.1 dry-run réussie : Total Upload 67,91 KiB / gzip 13,97 KiB, binding env.OAUTH_STORE (OAuthStore), puis déploiement réussi : startup 1 ms, upload 6,46 s, triggers 2,07 s, URL https://atc-documents.wispy-dust-cc1c.workers.dev, Current Version ID 78923f05-f24d-461c-b607-ecb7e3d47103. Commit candidat 040ebce025fdd4f816f94c1fc2358cc9509054af. Validation utilisateur du déploiement, pas encore de validation des nouveaux accès en conditions réelles. Au stade actuel, sans ATC_FAMILY_PILOT_UID, seul propriétaire actif/vérifié peut accéder aux nouvelles routes. Prochaine action : relever dans Firebase Authentication (projet ispagnac-famille) l'UID du compte Test existant et saisir localement avec npx wrangler secret put ATC_FAMILY_PILOT_UID dans C:\Users\sylva\ATC-Documents ; ne pas transmettre UID/valeur dans le chat. Ce changement de secret crée et déploie une nouvelle version ; relever le résultat sans valeur. Ensuite B.28.02 interface familiale et test par deux comptes. Pas de nouvel OAuth, pas de réouverture globale, quotas pilote et isolation des démos préservés.

### DOC-007-B.28.02 — V1.10.201 — interface Albums familiaux (16/12/2026)
Sylvain répond « Success » à la commande de configuration ATC_FAMILY_PILOT_UID : succès déclaré, UID exact et nouveau Version ID non transmis/non vérifiés indépendamment ; ni valeur ni secret enregistré. Worker V0.6.11 précédemment déployé, version 78923f05-f24d-461c-b607-ecb7e3d47103 avant changement secret. Raccordement effectué dans portail : onglet Souvenirs > Albums ouvre par défaut le stockage partagé Google Drive pilote via quatre routes /family/photo-* ; aucun fallback local en cas de refus, connexion Firebase existante, jeton d'ID demandé à chaque appel et transmis uniquement au Worker fixe (POST no-store, no-referrer, credentials omit, redirect error), API décide des droits. Anciens albums locaux explicitement séparés sous « Albums sur cet appareil » lorsqu'il en existe ; aucune migration, suppression ou copie automatique. Création avec titre seul, année facultative/déduite, début/fin facultatifs et validés, regroupement année décroissante / Année à préciser. Attribution serveur affichée via profils familiaux autorisés (Moi/prénom ou libellé générique si noms indisponibles), aucune adresse e-mail ni UID affiché. Ouverture album, sélection 10 fichiers maximum, qualité optimisée par défaut (JPEG 2 Mo/2560 px, métadonnées et transparence non conservées, source 25 Mo max, original intact sur appareil) ou original 5 Mo ; traitement séquentiel avec arrêt et bilan si échec, doublon signalé. Aperçu et téléchargement à la demande seulement (pas de miniatures automatiques), réponse binaire vérifiée par Worker et taille/type vérifiés côté client, object URL éphémère révoquée à fermeture/changement session/page, pas de Data URI/Base64 ni cache média, pas de liens Drive publics. Actualisation manuelle, refus/erreurs explicites, annulation et garde identité/vue, purge pagehide, aucun élargissement de rôles. Quotas pilote visibles 10 albums/30 photos/100 Mo ; nouvelle sous-racine « Photographies familiales » séparée des démos. Demande de retrait, suppression/restauration, reclassement familial, augmentation quotas et ouverture globale restent B.28.03 ; documents ensuite. Cache PWA v1301, version portail V1.10.201.
Tests locaux syntaxe, API simulée (dates, route fixe, bearer, refus, annulation, réponses non conformes), DOM simulé (connexion, création titre seul, ajout, attribution, aperçu, révocation URL, refus, changement d’identité, pagehide/pageshow), non-régression albums locaux et absence Base64/Data URI réussis. Aucun essai navigateur réel ni écriture réelle effectuée par assistant ; publication Pages et vérification utilisateur à venir. Essai réel conseillé : admin crée « Album pilote familial » avec année facultative et ajoute photo non confidentielle distinctive, compte Test dans navigation privée ouvre le même album, aperçoit/télécharge et ajoute une autre photo ; admin actualise et constate les deux contributeurs. Si HTTP 403 compte Test, vérifier UID configuré sans divulgation ; si indisponible ne pas basculer local. Ne pas répéter essais OAuth, admission, anciennes routes propriétaires. Retirer ultérieurement les photos de test via mécanisme prévu, pas de suppression automatique. Repli portail d8442684ce7744060c891afe69aa6cb96d45a72a, Worker inchangé. 

### UX-COMPTE-002 — Refonte parcours Mon compte (16/12/2026) — priorité haute, proposition à valider
Sylvain signale en V1.10.201 un flash de la page précédente, puis ouverture d'un écran aux couleurs différentes, et trop d'écrans pour accéder à profil et préférences locales. Audit : la carte Mon compte renvoie vers connexion.html?vue=compte, qui charge uniquement css/connexion.css (palette de repli olive, sans appearance.js/style du portail) ; profil-famille.html conserve le parcours d'inscription « Bienvenue » même pour un membre déjà enregistré ; Préférences de cet appareil renvoie vers index.html?reglages=preferences, provoquant une navigation supplémentaire. Appearance.settings contient encore un raccourci de modification d'identité redondant. Flash signalé par Sylvain, non reproduit indépendamment en navigateur ; causes exactes de transition à vérifier lors de l'implémentation. Le champ historique d.welcome est stocké mais non consommé par l'accueil/animations actuels dans les scripts inspectés ; d.wa est en revanche utilisé par le bouton Échanger/WhatsApp, distinct des liens d'invitation Ispagnac. Proposition : écran Mon compte intégré au portail (même bandeau, navigation, palette), identité immédiatement visible et modification prénom/couleur au même endroit, confirmation visible, connexion/sécurité regroupées avec actions selon fournisseur, déconnexion isolée, pas de paramètres techniques dans l'usage courant. L'inscription initiale et la validation e-mail restent guidées par les mécanismes existants ; page login uniquement pour besoin authentification, pas de duplication Firebase/droits. Supprimer le raccourci profil redondant d'Apparence ; retirer ancien mot d'accueil de l'interface sans effacer valeur ; configuration lien WhatsApp existant contextuelle dans Échanger (conserver valeur locale, ne pas confondre avec Invitations ; éventuelle configuration centrale sécurisée à étudier séparément). Six cartes de réglages et roue Scalextric contextuelle préservées. Statut : audit et proposition seulement, aucune modification applicative ni données/règles/services ; attendre validation de Sylvain. Après accord, tests de parcours compte existant, non connecté, nouveau membre, validation e-mail, Google vs mot de passe, mise à jour prénom/couleur, thèmes, retour, absence de régression invitations/album, mobile et contrôles automatiques. B.28.02 essai réel de partage reste à confirmer ; B.28.03/sécurité différée restent ouverts.

### UX-COMPTE-002 / UX-WA-001 — V1.10.202 — 16/12/2026
Sylvain valide la philosophie « Configurer au moment du besoin, administrer depuis les réglages » et le bouton Échanger à deux zones : appui principal ouvre le groupe par défaut, chevron toujours accessible ouvre la liste, choix ponctuel, étoile par défaut, ajout immédiat depuis l’accueil ; avec zéro groupe, aide contextuelle et ajout facultatif ; aucun groupe global imposé aux membres ou invités extérieurs. Mon compte natif dans le portail, profil prénom/couleur au même endroit, confirmation après sauvegarde, connexion et sécurité selon fournisseur, validation e-mail en cours uniquement, déconnexion isolée, gestion des groupes (ajout/renommage/modification/retrait/étoile). Ancienne page connexion conservée pour inscription/invitations et recours ; ancien lien préférences redirigé vers compte natif ; raccourci profil redondant retiré de l’apparence, d.welcome historique conservé sans interface. Liens WhatsApp personnels conservés localement par UID Firebase, accessibles dans la session membre vérifiée ; aucun partage serveur, aucun lien public ou groupe familial imposé. L’ancien d.wa reste intact mais n’est pas automatiquement attribué (propriétaire inconnu sur appareil partagé) : récupération du lien et saisie une seule fois dans le nouveau compte si nécessaire. Synchronisation multi-appareils non réalisée ; pas de création réelle de groupe WhatsApp, le raccourci conserve uniquement un lien d’invitation existant. Validation stricte HTTPS/hôte exact, dédoublonnage, pas de transmission de liens au service ATC ; ouverture avec noopener/noreferrer. Règles Firebase, Worker et stockage familial Drive inchangés. Cache PWA v1302 ; base de retour 37dbf578e3acfc649eb5dabe5367f3d26eb3ad2c.
Tests locaux : syntaxe JS, 8 tests/fichiers de tests réussis (groupes, URLs invalides, défaut et retrait, isolation UID, câblage, six cartes et roue contextuelle, dates albums, API albums et DOM simulé albums), vérification des ressources référencées et absence d’images Base64/Data URI dans les fichiers modifiés. Publication GitHub proposée par commit direct ; validation réelle du nouveau compte/WhatsApp sur écran mobile et ordinateur, changement de compte, lien réel, modification profil/e-mail/mot de passe et retour restent à effectuer par Sylvain. Aucun essai OAuth/Drive déjà validé répété ; B.28.02 essai réel du partage familial et B.28.03/sécurité différée toujours ouverts. Reprise : consulter les deux registres et HEAD, vérifier V1.10.202, tester Échanger et Mon compte, puis poursuivre le pilote familial sans ouvrir à tous avant validation.

### TOUR-UX-009 — V1.10.203 / moteur V9.9.4 — corrections actions fiches (16/12/2026)
Sylvain signale en V1.10.201 que les actions Itinéraire, Carte, Appeler et Site web sur les fiches Explorer, coups de cœur et Agenda ne fonctionnent pas, écran d'erreur Google et blocage. Audit HEAD 43888843d1632d119561ada9809dfbe4cf783d2a : liens d'action de la fiche en iframe sans target, donc navigation du cadre vers des services tiers potentiellement non intégrables ; Carte dirigeait incorrectement vers Google Maps search ; certains liens texte externes avaient déjà target blank. Correction dans le moteur commun prototype-tourisme-v92/app.js : Itinéraire Google Maps URL API 1 avec destination encodée, nouvel onglet target blank, noopener/noreferrer ; Carte bouton interne, ferme la fiche, bascule vers la vue carte, recentre niveau 17 sur coordonnées, ne modifie pas les filtres ; message si bibliothèque indisponible. Appeler URL tel: ciblant le contexte supérieur, choix dédoublonné si plusieurs numéros, numéro consultable en clair, dépend d'un gestionnaire téléphonique sur appareil ; Site web liens HTTP(S) validés (sans identifiants URL), nouvel onglet, doublons retirés. Actions géographiques aussi pour lieux familiaux sans inventer des coordonnées ou contacts absents. Aucune modification données DATAtourisme, profils, Drive, règles ou Worker. Version moteur 9.9.4 et requête 1024, portail 1.10.203, cache PWA 1303. Retour : 43888843d1632d119561ada9809dfbe4cf783d2a.
Tests locaux : 7 nouveaux tests DOM simulé (3 vues, itinéraire/site target blank, carte interne, téléphone simple/multiple, lieux familiaux, coordonnées/URLs invalides et carte indisponible, versions), 8 contrôles antérieurs albums/compte/WhatsApp/Scalextric réussis, syntaxe JS, présence des quatre SVG, absence d'images Base64/Data URI dans les sources modifiées. Navigateur réel non exécuté (binaire local Chromium absent malgré lanceur) : validation sur portail déployé à réaliser, vérifier les quatre boutons d'une fiche disposant des données dans Explorer et Agenda, puis un coup de cœur ; appel réel sur smartphone avec gestionnaire téléphonique. Ouverture externe peut échouer indépendamment (site indisponible/numéro périmé). Aucun essai OAuth/Drive répété. B.28.02/B.28.03/sécurité restent ouverts.

### TOUR-UX-010 — V1.10.204 / moteur V9.9.5 — action Localiser contextuelle (16/12/2026)
Sylvain valide la suppression de l’action Carte redondante lorsque la fiche est ouverte depuis la carte, et son renommage Localiser (nouveau pictogramme de repère géographique SVG séparé) depuis Liste et Mosaïque. Origine de la fiche mémorisée à l’ouverture y compris pendant chargement et repli local ; bouton visible uniquement pour les vues grid/list et coordonnées valides, ouvre la carte intégrée et recentre sur le lieu. Itinéraire Google Maps, Appeler et Site web inchangés ; même comportement dans Explorer, recommandations familiales et Agenda. Aucune modification des données, des services ni des droits. Moteur v9.9.5, requête 1025, cache PWA 1304. Repli 810204f326d967cfaf734d60f0bd3473bed795ba. Tests locaux : 9 tests DOM simulé du moteur réussis (3 vues, contacts, URL et coordonnées, recommandations, vue d’ouverture conservée, versions), syntaxe JS, SVG XML valide, absence Base64/Data URI dans les sources modifiées ; contrôle visuel et publication effective à confirmer. Essais réels TOUR-UX-009, UX-COMPTE-002, pilote familial et sécurité différée restent ouverts.

### DOC-007-B.28.02-A — V1.10.205 — retour d’ajout de photos sur Android (16/12/2026)
Sylvain signale la sélection d’une photo dans le premier album familial sur Android (Samsung ou autre), puis absence apparente de réaction au bouton Ajouter. La création/consultation de l’album est déclarée, transfert non confirmé. Cause réelle non identifiée : audit du code montre que le statut de transfert/erreur était en haut de rubrique, potentiellement hors écran mobile. Correction ergonomique et diagnostic : mode optimisé explicitement sélectionné, nombre/poids de fichiers sélectionnés, capture fichiers et qualité avant désactivation du formulaire, libellé de bouton en cours, étapes préparation/envoi distinctes, message local sous le bouton et bilan même si actualisation échoue ; code HTTP affiché pour erreur API, 400 upload spécifique. Refus 401/403 toujours bloquant ; formats JPEG/PNG/WebP, plafonds, droits, Drive et Worker inchangés. Aucun lien public ni stockage média local ajouté. Tests locaux syntaxe et 2 suites (API et DOM simulé : zéro photo, HEIC refusé, sélection, progression, verrouillage, statut de succès, HTTP 415, aperçu, isolation de session) réussis. Absence d’images Base64/Data URI contrôlée. Cache v1305. Base de repli 85a9f3bacc92af1c449541cb09b3645466b9914b. Validation réelle Android à reprendre avec une petite capture d’écran non confidentielle en mode optimisé ; noter le message précis sous Ajouter si échec, et vérifier que le fichier est visible dans l’album après actualisation. Ne pas répéter OAuth ni changer les droits. Le pilote reste fermé, B.28.02/B.28.03/sécurité ouverts.

### DOC-007-B.28.02-B — V1.10.206 — message box albums (16/12/2026)
Sylvain demande de remplacer les retours du transfert sur la page par des message boxes harmonisées pour guider les utilisateurs sur mobile. Réutilisation des classes du message box commun (portal-message-box, portal-message-actions, portal-message-primary) avec boîte liée à la session/vue : sélection absente, formats/taille refusés, trop de fichiers ; progression indéterminée dans la même boîte (préparation puis envoi et vérification, numéro de photo), fermeture bloquée pendant l’opération, bilan réel succès/doublons/interruption/HTTP avec bouton « J’ai compris ». Également création d’album : titre requis, progression et confirmation ; statut inline réservé aux chargements passifs et au secours si boîte indisponible. Dialogues, aperçus et requêtes nettoyés à la fermeture de vue/changement d’identité ; 401/403 retire immédiatement les données, aucun élargissement de droits. API, Worker, Drive, formats et limites inchangés. Tests syntaxe et 2 suites API/DOM simulé réussis : création, validation, modal de progression, protection contre fermeture, succès, refus 415/403, purge à changement d’identité, aperçu, annulation. Aucun Base64/Data URI ajouté. Cache v1306 ; repli 771c75cf207cf3450f08bfbde5ef1b3e5b8f5a0a. Validation réelle Android toujours à effectuer : photo non confidentielle en mode optimisé, relever le message box exact si le transfert échoue ; ne pas refaire les autorisations OAuth. Cause initiale non confirmée. B.28.02/B.28.03/sécurité restent ouverts.

### DOC-007-B.30 / UX-MEDIA-001 — harmonisation des transferts et classement documentaire (16/12/2026) — priorité haute, plan validé par demande utilisateur, réalisation à poursuivre
Sylvain demande de généraliser la message box de V1.10.206 à chaque envoi/ajout de fichiers (anomalies, factures et autres documents de Gestion, photos de recettes, autres points d’envoi). Demande également de lever l’ancienne restriction textuelle/locale grâce à Drive et de classer les documents par année et sous-répertoire selon nature. Audit HEAD a36512c32f2aa799747096b617bba14bd4f5af5a : js/app.js issue() stocke la photo facultative des anomalies via storeMedia/IndexedDB (alerte locale) ; anciennes fonctions addPhotos() et addFinance() restent locales (facture PDF/JPEG/PNG max 1 Mo dans démonstration historique), mais l’interface des dépenses familiales active est js/family-expenses.js (Firestore, champs textuels, pas de justificatif), et js/family-recipes.js / recipe-annotations.js (recettes/commentaires/notes sans ajout fichier) ; catalogue recettes illustré séparé, ne pas confondre les images de catalogue avec les contributions. Les checklists, contacts et lieux familiaux inspectés n’exposent pas de champ d’envoi. L’audit n’est pas exhaustif pour les ateliers autonomes et anciennes pages : vérifier tous les points d’envoi à la mise en œuvre. Aucun changement de code applicatif, droit ou donnée à ce jalon de cadrage ; essais réels Android du pilote B.28.02 toujours en attente, B.28.03/sécurité restent ouverts.
- UX-MEDIA-001 (haute, à faire) : extraire un composant commun de message box de transfert lié à la vue/session ; sélection/validation comprise, préparation, progression réelle sans pourcentage inventé, résultat confirmé ou interruption, décompte, doublon et message d'action ; mêmes boutons/charte mobile ; utiliser pour albums, anomalies, documents, recettes et tout ajout pertinent. Ne pas annoncer sauvegarde Drive lorsqu’une fonction est encore locale. Tests succès, erreur, refus, interruption/identité, fichier trop lourd, réessai, dédoublonnage.
- DOC-007-B.30.01 (haute, à faire) : après validation du pilote photo réel et sécurité, raccordement documentaire familial distinct des routes propriétaire/pilote historique ; proposition d’arborescence privée Documents / année (ou Année à préciser) / nature (Factures, Notices et garanties, Contrats et assurances, Travaux et entretien, Autres ; catégories évolutives), dossier créé à la demande ; année du document, non date d’envoi ; recherche/filtre année/nature, titre, ajout multiple, téléchargement/aperçu, classement/reclassement avec compétences serveur, intégrité, doublons, quotas et limites raisonnables par format plutôt que 1 Mo historique. Conserver données Firestore de dépenses et lier l’identifiant du justificatif sans dupliquer le fichier ; documents autonomes possibles sans dépense. Ne pas exposer les pièces confidentielles d’office aux invités extérieurs : valider périmètres et droits avant ouverture. Aucun lien Drive public ; sauvegarde, restauration et retrait selon politique à définir.
- DOC-007-B.30.02 (haute, à faire) : photos des anomalies liées à l’identifiant du signalement, privées, accessibles via le portail, attribution et retrait ; migration des fichiers locaux uniquement sur action vérifiée, pas de suppression automatique.
- DOC-007-B.30.03 (normale, à faire) : photos ajoutées aux recettes familiales/illustrations de cuisine, liées à l’identifiant de recette, contributions et droits de retrait ; préserver catalogue existant, annotations/textes et images d’origine.
Ordre recommandé : confirmer ajout photo Android V1.10.206, puis sécuriser et généraliser le composant, étendre les routes et écrans par lots (documents, anomalies, recettes) avec contrôles négatifs et régression ; pas de nouvelle autorisation OAuth déjà validée, pas de partage public du dossier. Les catégories exactes, quotas et droits documentaires restent à valider avant déploiement. Reprise : lire les deux registres et HEAD, reprendre B.28.02 puis B.30 selon cet ordre.


### DOC-007-B.28.02-C — Android : premier transfert réel confirmé, correction du traitement des lots (16/12/2026)
- Validation utilisateur V1.10.206 : capture Android de l’album « Vacances copains » année 2023 ; première photo optimisée de 95,4 Ko affichée, transfert et vérification confirmés par l’application ; deuxième source rejetée avant son envoi, message ambigu en-tête/dimensions. Cause exacte du deuxième fichier non confirmée (JPEG avec données supplémentaires, source hors limites ou format illisible possibles). Pas de nouvelle vérification OAuth.
- V1.10.207 : contrôle du JPEG source optimisé compatible avec données après fin JPEG (photos animées Android possibles), décodage navigateur puis réencodage JPEG statique obligatoires ; refus des dimensions excessives distingué du format illisible ; limites 25 Mo source, 64 MP, 16 000 px, résultat 2 Mo et 2 560 px inchangées. Fichiers incompatibles ignorés individuellement dans le lot du portail avec motif nominatif, poursuite des autres ; arrêt maintenu en cas de refus serveur, réseau, quota, 401/403 et changements d’identité. Aucune modification du Worker V0.6.11, des droits, des originaux Drive ou des quotas.
- Tests locaux réussis : six tests optimisation dont JPEG avec données après EOI et rejet hors limites, suite DOM simulée (lot mixte avec erreur de préparation puis succès, arrêt serveur, session, création, aperçu), suite API, syntaxe et absence de Data URI graphique/Base64 introduite. Cache v1307, retour possible au commit 6e5c013182c73d80e9e372e7d342823fb5745854. Validation réelle à poursuivre sur Android : même lot en mode optimisé, vérifier les résultats, le dédoublonnage et les fichiers suivants ; si rejet, relever le nouveau message ; vérifier aperçu/téléchargement et compte Test. Ne pas considérer les contrôles de sécurité B.28.03 comme validés. UX-MEDIA-001 et B.30 (documents, anomalies, recettes) restent à faire.


### DOC-007-B.28.02-D — Audit des formats et limites photos (16/12/2026) — priorité haute, diagnostic réalisé ; refonte à valider
Suite à l'interrogation de Sylvain, inspection du code HEAD b485f3910eec8135a50138c4ab089de0c3f5fc1c : Worker V0.6.11 PHOTO_ALBUMS=10, PHOTO_COUNT=30, PHOTO_BYTES=100000000 pour l'index pilote familial (réservations incluses), PILOT_MAX=5000000, formats JPEG/PNG/WebP, 40 MP et 12000 px par côté serveur ; module navigateur : 10 fichiers par sélection, source optimisée 25 Mo/64 MP/16000 px, cible JPEG 2 Mo/2560 px, original 5 Mo, HEIC/HEIF refusé par extension, JPEG animé source potentiellement retransformable en JPEG fixe depuis V1.10.207. Le fichier reçu après optimisation est vérifié à l'identique, pas l'original. Les seuils de pilote ne sont pas ceux de Drive. Cause exacte de la photo Android rejetée encore inconnue ; demander format/poids/dimensions de ce fichier (détails Galerie), ou fichier non confidentiel volontairement fourni ; ne pas relancer OAuth.
Proposition à valider : import automatique sans choix technique par défaut, détection du contenu et formats d'entrée usuels dont HEIC/HEIF via décodeur compatible et testé (pas de conversion via service tiers public), JPEG standard de consultation, conservation des fichiers déjà compatibles lorsque pertinente selon qualité/confidentialité et option original explicite ; évaluer résolution 3200–4096 px et cible flexible 2–5 Mo avec tests visuels, ne pas dégrader les fichiers inutilement. Photos haute résolution : décodage redimensionné/économe en mémoire mesuré sur mobiles, ne pas relever aveuglément les seuils ; 200 MP ≈ 800 Mo raster RGBA seul. Import de lots plus grands via file séquentielle, reprise et reporting par fichier, repli réseau sécurisé, vérification intégrité/doublons. Quotas de production à dimensionner selon stockage réellement disponible et index paginé/coûts ; garder quota global protecteur, lever les plafonds de démonstration 10/30 une fois pilote et sécurité validés. Si nécessaire transfert gros originaux par flux/reprise (Drive API) plutôt qu'augmenter le tampon Worker (128 Mo mémoire). Aucune modification du code, des droits, des limites, des données ni des autorisations au stade de l'audit. Priorité : éprouver Android/iPhone, JPEG standard et animé, HEIC, haute résolution, réseau interrompu, plusieurs contributeurs, consultation, droits et capacité, puis appliquer le composant commun UX-MEDIA-001 à B.30. Sources : https://developers.google.com/workspace/drive/api/guides/manage-uploads ; https://developers.cloudflare.com/workers/platform/limits/ ; https://www.samsung.com/us/support/answer/ANS10003680/ ; https://caniuse.com/heif .
