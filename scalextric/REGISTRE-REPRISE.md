# Atelier 1:32 — v1.0.0 en développement
Mission autonome Bruno, Ispagnac en lecture seule. Inspection des deux archives du 13 décembre 2026.

Inspection terminée. ZIP CRC conformes, 1765 variantes / 1576 références, 216 rails dont 12 nominaux. Portail V1.10.98 commit 415e641, quatre clés locales confirmées. Choix ES modules, Shadow DOM, IndexedDB et calculs en mm.

Catalogue, filtres, profils locaux, archives et noyau géométrique écrits. Essais fonctionnels en attente.

Première campagne Chrome sur hôte de test. Corrigé la délégation de clic et la collision du quadrillage. Tests de cercle, persistance, réduction, import et restauration réussis. Photos optimisées par Blob.

## Livraison autonome 1.0.0 du 13 décembre 2026

[Prévisualisation privée](https://atelier-scalextric-bruno-131226.didoun31770.chatgpt.site) · [Guide](GUIDE-INTEGRATION.md) · [Suivi](REGISTRE-A-FAIRE.md) · [Validation](VALIDATION.md) · [Utilisation et formats](documentation/TECHNIQUE.md). Archive de référence scalextric-autonome-v1.0.0.zip. Préserver ce ZIP et une sauvegarde utilisateur avant évolution. Dernière référence Ispagnac contrôlée ec7b99f7, V1.10.100, sans changement du prototype. Aucune intervention sur le portail distant ni sur Firebase.

- index.html charge js/start.js, seul responsable de la PWA. sw.js et assets.js mettent en cache les ressources locales.
- js/app.js exporte mount et gère le cycle de vie, les fiches et les sauvegardes. js/catalog.js traite le catalogue. js/storage.js gère IndexedDB, les anciennes clés et la validation des plans. js/ui.js regroupe les fonctions communes.
- js/circuits.js fournit bibliothèque, gestes et exports. js/geometry.js traite poses, raccords, volumes plans, topologie et longueurs. css/app.css est isolé. Données documentaires et images d’origine sous data/ et images/. Aucune compilation ou dépendance applicative externe.
- Validations réalisées en Chrome et Node, résultats dans VALIDATION.md. Validation de Bruno et contrôles physiques en attente. L’activation Firebase et la migration réelle ne font pas partie de cette livraison.

## Prompt de reprise

> Reprends Atelier Scalextric autonome v1.0.0 à partir du ZIP scalextric-autonome-v1.0.0.zip. Lis les deux registres, VALIDATION.md, documentation/TECHNIQUE.md et GUIDE-INTEGRATION.md. Vérifie l’inventaire et les deux bases avant toute modification. Travaille hors du portail Ispagnac, strictement en lecture seule pour ce dépôt. Ne déploie rien sur Firebase. Préserve les identifiants, les archives du prototype et les profils. Priorités V01 à V03 du suivi, puis V06 à V10 selon les résultats. Distingue données indicatives et nominales. Ne transforme pas une sélection ambiguë en plusieurs variantes. Respecte les ressources séparées et les chemins relatifs. Exécute tests/build.py après modification, tests/check.py, tests/math.mjs sous Node, tests/host.html et tests/screens.html sur une origine de test. Documente les échecs et les essais non exécutés. Actualise les deux registres, le guide, le rapport et l’inventaire. Livre un ZIP multifichier versionné avec possibilité de retour à cette version. Pour une intégration explicitement demandée dans une mission distincte, suivre le prompt du guide.

## Reprise v1.0.1
Contrôle SHA et bases v1.0.0 effectué. Priorité aux visuels distants, sans copie des images ni modification du portail. Examiner les liens par variante et par domaine.

Développement v1.0.1 du 13 décembre 2026. La mosaïque, la liste et Mes recherches proposent un lien direct. Les réglages Photos sont locaux et indépendants du profil. Les images commerciales et illustrations nécessitent les autorisations appropriées. Les liens de planches restent externes. js/media.js prépare les variantes et compare les codes. js/unavailable.js recense les échecs de la campagne réseau. tests/photos.mjs exporte documentation/INDEX-VISUELS.csv. Les deux bases JSON restent identiques. Les premiers contrôles de la page hôte et de la mosaïque à 360 px ont réussi. L’icône du lien externe a été remplacée par une ressource SVG pour améliorer le rendu.

## Livraison 1.0.1

Archive scalextric-autonome-v1.0.1.zip. Garder la 1.0.0 pour retour arrière. Le relevé n’a pas abouti à une liste complète des erreurs individuelles. js/unavailable.js reste vide. Les échecs de chargement sont gérés pendant la consultation. Lire VALIDATION.md pour les chiffres et les limites. Aucun changement dans Ispagnac ou Firebase.

### Prompt actualisé

> Reprends le ZIP scalextric-autonome-v1.0.1.zip. Lis les deux registres et VALIDATION.md, puis GUIDE-INTEGRATION.md et documentation/TECHNIQUE.md. Conserve la v1.0.0 en secours et le portail Ispagnac en lecture seule. Vérifie l’inventaire et les bases. Poursuis P12 avec un relevé de disponibilité par URL sauvegardé au fil de l’eau. Ne confonds pas accessibilité, licence et correspondance de la miniature. Ne coche aucune autorisation au nom de Bruno. Garde les profils, les identifiants et les ressources séparées. Exécute python3 tests/package.py et les essais sur hôte, puis actualise les rapports, les registres et le ZIP avant livraison.

## V1.0.2
Reprise depuis 3f2ae08, copie autonome vérifiée. Demande de Sylvain pour son usage personnel. Les réglages de chargement ne constituent aucune déclaration de licence. Le mode intégré garde son paramétrage distinct.

Livraison scalextric-autonome-v1.0.2.zip. Aperçus distants automatiques en autonomie uniquement, réglage enregistré séparément sous scalextric.apercus.v2. La liste de la version 1.0.1 est conservée pour retour arrière. La collection et les circuits n’ont pas été migrés. Les images restent chez les éditeurs. Tests réussis dans Chrome. Validation par Sylvain sur son Samsung en attente.

### Prompt de reprise 1.0.2

> Reprends scalextric-autonome-v1.0.2.zip. Lis les deux registres, VALIDATION.md, GUIDE-INTEGRATION.md et documentation/TECHNIQUE.md. Vérifie la version et les ressources, préserve le profil et les préférences. Garde Ispagnac et Firebase en lecture seule. La consultation personnelle autonome utilise les trois sources distantes par défaut. En intégration, laisse le choix explicite à l’hôte. Vérifie P12, les références et les conditions des sources avant toute diffusion plus large. Relance python3 tests/package.py et les parcours tests/host.html et tests/screens.html. Consigne les résultats, actualise les registres et livre une nouvelle archive versionnée.


## Raccordement Ispagnac
Préparé : transmission palette via URL, retour portail, pas de nouveau service worker en mode lié. Dépôt GitHub et essais smartphone en attente. Reprendre via RACCORDEMENT-ISPAGNAC.md.
