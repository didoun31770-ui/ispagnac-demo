# Atelier Scalextric 1.0.2 · 13 décembre 2026

Les trois sources de vignettes sont chargées automatiquement en mode autonome privé. Ce réglage remplace le comportement initial décrit pour la version 1.0.1 ci-dessous. Le mode intégré conserve une liste explicite définie par le portail. Les préférences de la version 1.0.1 ne sont pas reprises. Aucune déclaration de licence n’a été faite. Les serveurs tiers reçoivent l’adresse IP du navigateur. Les images restent distantes et ne sont pas ajoutées aux sauvegardes. Une connexion est nécessaire.

Les tests Chrome ont confirmé le chargement direct de C2004, le remplacement neutre pour C2080, les trois sources activées, la désactivation persistante, l’isolation du mode hôte, la collection et les opérations sur les circuits. Les quatre illustrations de la Lotus 16 C.54 sont apparues dans la mosaïque Chrome simulée à 360 pixels. Aucun test physique Android. Les contrôles Node et Python des données, des ressources, des encodages et de la géométrie ont réussi. Les chiffres de disponibilité réseau restent ceux du précédent relevé partiel. Les 1 295 fiches candidates ne garantissent pas autant d’images accessibles.

---

# Atelier Scalextric 1.0.1 · Contrôle du 13 décembre 2026

## Couverture documentaire

Sur 1 765 variantes, 1 396 contiennent une URL directe d’image (1 214 références), 353 seulement une fiche ou une page documentaire et 16 aucun lien visuel indexé. Sur les 1 396, 55 ne proposent que des planches en accès direct. Les fichiers sont restés chez les éditeurs. Les cinq fiches avec photos locales sont conservées.

Le contrôle compare le code commercial normalisé au nom de fichier des images individuelles des trois sites tiers. Il écarte 49 associations sur 48 variantes. Un nom discordant ne prouve pas une erreur. La présence du code ne garantit ni l’identité ni la livrée. Une alternative existe pour certaines variantes. 58 URL sont partagées entre plusieurs variantes, planches comprises. Au maximum 1 295 fiches, correspondant à 1 123 références, peuvent présenter une vignette individuelle avec toutes les autorisations et des URL accessibles. Ce plafond inclut les cinq fiches locales. Il ne représente pas une couverture acquise.

## Relevé réseau partiel dans Chrome

| Source | URL principales | Testées | Décodées |
|---|---:|---:|---:|
| Wikimedia Commons | 3 | 3 | 3 |
| Scalextric Collector Guide | 573 | 311 | 311 |
| SlotRacer, planches | 25 | 25 | 25 |
| Slot32 | 716 | 469 | 448 |
| Slot Car Boutique | 19 | 19 | 19 |
| **Total** | **1 336** | **827** | **806** |

Le navigateur a décodé 806 des 827 URL distinctes du dernier relevé observable. Le relevé s’est interrompu avant confirmation des 509 autres. La session de prévisualisation a pris fin et la politique d’accès du navigateur a empêché la récupération de l’ancien onglet. Les 21 échecs n’ont pas pu être attribués individuellement. Aucun taux n’est extrapolé au catalogue. Le CSV marque les deux domaines incomplets comme non confirmés individuellement. Les 698 URL directes secondaires distinctes en dehors du relevé principal n’ont pas fait l’objet d’une campagne exhaustive. Les 15 essais préalables réussis ne sont pas ajoutés au décompte.

## Autorisations et tests

Les liens s’ouvrent chez les éditeurs. [Slot32](https://slot32.de/Impressum%20%2Cimpressum.html) indique une exigence d’autorisation écrite et [Slot Car Boutique](https://www.slotcar-boutique.com/fr/content/2-mentions-l%C3%A9gales) encadre la reproduction. Aucune licence générale d’affichage automatique identifiée pour le [guide](https://www.scalextricguide.com/). L’option Photos est désactivée pour ces trois sources à la livraison. Aucun accord n’a été sollicité ou présumé. Les pages de catalogue sont proposées par lien.

Tests réussis sous Node et Python sur la livraison finale, incluant la comparaison des références, les candidats autorisés, les images partagées, les filtres, la géométrie, les fichiers et l’absence de ressources graphiques encodées. Chrome a validé sur la version intermédiaire les tests hôte de la 1.0.0, les liens en mosaïque et détail, le filtre, le réglage des sources, le repli Commons et le remplacement neutre. L’icône externe et l’exclusion des codes discordants ont été affinées ensuite, sans nouvelle validation visuelle complète. Les 1 765 identités n’ont pas été contrôlées visuellement une par une. Aucun essai Android physique ou installation hors ligne supplémentaire. L’index du ZIP est documentation/INDEX-VISUELS.csv.

---

# Validation de l’application autonome 1.0.0

13 décembre 2026. Le rapport documentation/RAPPORT-VALIDATION.md décrit la bibliothèque de rails source. Le présent rapport concerne l’application.

## Données, intégrité et liens

- Contrôle CRC des 7 et 52 entrées des ZIP sources réussi. Les 1 765 lignes automobiles concordent avec le JSON. 1 576 codes distincts et 1 765 identifiants uniques. 506 années inconnues. Quatre WebP décodés pour cinq fiches. Les liens externes sans licence établie restent documentaires.
- Le validateur Python de la bibliothèque de rails exécuté sur la source confirme 216 références, 41 SVG, 3 JPEG, 12 géométries nominales, 28 indicatives, 2 partielles et 174 documentaires. Les 12 nominales et 27 indicatives à deux raccords sont posables. Le croisement indicatif C8210 est consultable.
- tests/check.py contrôle le manifeste, les imports locaux, les SVG, les fichiers de cache, les liens relatifs Markdown, les identifiants, les sommes des JPEG, les ressources et les encodages interdits. 5 669 URL documentaires distinctes vérifiées syntaxiquement. Les réponses HTTP de ces sources externes n’ont pas été contrôlées. L’inventaire donne les tailles et empreintes des fichiers livrés, hors sa propre empreinte.

## Essais exécutés avec succès

- Node, tests/math.mjs. Recherche combinée sur toutes les fiches, exécution des cinq tris et contrôle des années inconnues en fin de liste. Cent recherches combinées en 19 à 26 ms sur les deux premières exécutions, sans coût de rendu. Aucun benchmark de téléphone réel.
- Migration synthétique des quatre formats, priorité des états personnels, exclusion d’une référence ambiguë, conservation des archives. Comparaison documentaire des 37 références du prototype, dont 25 avec plusieurs variantes. Aucune migration de données réelles.
- Géométrie numérique de toutes les pièces posables, fermeture des cercles dans les deux sens, ovale de douze pièces, longueurs intérieures et extérieures, raccord Classic direct refusé et adaptateur accepté, capture magnétique, erreur de 1 mm, extrémités, chevauchement, rejet de deux cycles disjoints et nomenclature. Cercle C8206 × 8, environ 1 589,65 et 2 079,73 mm. Ovale avec quatre C8205 supplémentaires, environ 2 989,65 et 3 479,73 mm.
- Chrome sur page hôte, tests/host.html. Mosaïque de 36 fiches, liste, recherche, détail, trois indicateurs simultanés, note et états conservés après démontage puis réouverture IndexedDB, retrait d’une recherche, création de plan, cercle, rotation, annulation et rétablissement, conservation des huit rails hors plateau après réduction, duplication, 216 fiches techniques, réouverture de la base, import de circuit, exports JSON de circuit et de sauvegarde, CSV et SVG, restauration, image défaillante, thème, bouton hôte, démontage et vue restreinte. Les tests interceptent les Blob d’export et lisent leur contenu avant téléchargement.
- Vérification de largeur du module à 360, 768 et 1 280 px. Inspection visuelle Chrome dans deux cadres autonomes à 360 et 768 px. Création et ouverture de l’ovale, contrôle des longueurs et retour navigateur à la bibliothèque depuis le cadre étroit. Le montage intégré n’importe pas start.js, seul point d’enregistrement du service worker. Déploiement de la prévisualisation privée confirmé.

## Incidents résolus

Un lancement de Chromium local a échoué faute de binaire opérationnel. Les essais ont été exécutés dans Chrome sur le serveur de prévisualisation. La première campagne a décelé une délégation de clic inopérante sur ShadowRoot puis une collision d’identifiants entre le motif SVG et le champ de quadrillage. Les deux erreurs ont été corrigées. Le parcours hôte complet a réussi après les corrections et après ajout des tests d’export.

## Hors validation

Aucun test sur rails ou appareil Android physique. Installation PWA, fonctionnement hors réseau après installation, interaction entre deux service workers réels, persistance après redémarrage du système, glissement tactile réel, ajout de photos par caméra, pression mémoire, conflits simultanés, navigation avant et contrôle réseau des liens restent à vérifier. Les règles Firestore sont un exemple non exécuté. Pas de test sur la production ni d’accès aux données de Bruno. Aucun accord utilisateur présumé.
