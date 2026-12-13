# Bibliothèque technique Scalextric 1:32

Version 1.0.0 · 13 décembre 2026

Le fichier `scalextric-tracks.json` contient le catalogue et les modèles géométriques. Le CSV reprend les caractéristiques principales en UTF-8, avec un séparateur point-virgule et un point décimal. Les sources web, référencées par identifiant, figurent dans `sourceIndex`. Les dessins et photographies sont des fichiers indépendants.

## Charger les données

```js
const catalogUrl = new URL("./scalextric-tracks.json", import.meta.url);
const response = await fetch(catalogUrl);
if (!response.ok) throw new Error(`Catalogue inaccessible (${response.status})`);
const catalog = await response.json();

const availableForAssembly = catalog.items.filter((item) => item.autoAssembly);
const iconUrl = (item) => item.icon ? new URL(item.icon, catalogUrl).href : null;
```

Le filtrage initial utilise `autoAssembly`. Les tracés `estimated` sont consultables et utilisables en prévisualisation volontaire. Un objet `partial` peut fournir des axes ou des relations topologiques utiles pour une future modélisation. Le statut `documentary` indique une fiche d’inventaire et, selon la source, des cotes ou contraintes partielles.

| Statut | Modèle livré | Assemblage automatique par défaut |
| --- | --- | --- |
| `nominal` | Raccords, fentes et contour nominal du plateau de roulement | Oui, pour le dessin à l’échelle |
| `estimated` | Tracé indicatif, cote divergente ou hypothèse de profil | Non |
| `partial` | Quelques raccords ou trajets décrits, géométrie incomplète | Non |
| `documentary` | Identification et renseignements disponibles | Non |

## Repère local et raccords

L’unité est le millimètre à l’échelle de la pièce physique. L’origine est le centre du premier plan de raccordement `A` sur la surface de roulement. X pointe dans le sens initial de progression, Y vers la gauche du pilote et Z vers le haut. Un lacet positif tourne de +X vers +Y, dans le sens antihoraire lorsque la piste est vue du dessus. Un moteur d’affichage écran à Y descendant applique la conversion Y écran = −Y monde au moment du rendu.

Chaque raccord possède une orientation **sortante**. Celui de l’origine pointe vers l’amont à 180°. La sortie d’une droite pointe à 0°. Une courbe à gauche de 45° donne une sortie dont le lacet est à 45°. Chaque raccord comporte des points de fente distincts. Deux raccords s’assemblent lorsque leurs centres coïncident, que leurs normales s’opposent, que leurs familles sont compatibles et qu’une bijection aligne les centres des fentes.

| Champ d’un raccord | Format et interprétation |
| --- | --- |
| `id` | Identifiant local stable. `A` est le raccord d’origine. |
| `positionMm` | Triplet local `[x,y,z]`, au centre de la jonction nominale. |
| `outwardYawDeg` | Lacet sortant en degrés, dans `[0,360[`. |
| `pitchDeg`, `rollDeg` | Tangage et roulis. Les raccords chiffrés de cette version sont plans, à 0°. |
| `type` | Clé de `connectorTypes`. Les appariements directs se lisent dans `directMateTypes`. |
| `profile` | Profil mécanique détaillé, actuellement `null`. Les languettes, ergots et contacts demandent un relevé indépendant. |
| `lanePorts` | Liste de `{id, positionMm}`. Les identifiants sont locaux au raccord. |

Les identifiants `v1` et `v2` sont stables à l’intérieur d’une pièce. Sur le raccord A d’un rail standard, `v1` est à gauche en entrant. Pour raccorder deux pièces, apparier les ports dans le repère monde par position. Une rotation ou l’utilisation du raccord B comme entrée peut changer l’association des noms locaux.

## Transformation et fermeture

Pour assembler un raccord local Q au raccord monde P, utiliser la rotation autour de Z `ψ = yaw(P) + 180° − yaw(Q)`. La translation vaut `t = P.position − Rz(ψ) × Q.position`. Appliquer `Rz(ψ) × p + t` aux coordonnées, centres d’arc et sommets. Additionner ψ aux angles de départ et aux lacets. Conserver le signe de chaque balayage pour une rotation.

Une réflexion par rapport à X change le signe de Y, des angles et des balayages. Elle ne sert qu’à construire un rendu ou une variante dont l’équivalence physique est établie. Pour placer une courbe passive dans l’autre sens, prendre son raccord B comme entrée par rotation, puis recalculer l’association des ports. Pour une pièce asymétrique ou active, utiliser la version commerciale correspondant au sens souhaité. `reversible` distingue le sens de circulation, l’échange des extrémités, la possibilité de représenter la courbe en miroir et le retournement par la face inférieure. `null` signifie que la propriété reste à vérifier.

La fermeture mathématique demande un décalage résiduel compatible avec la tolérance du solveur, des orientations opposées et la concordance des fentes. L’état du plastique, le jeu des clips ou une différence d’entraxe sur une vieille série peuvent modifier l’assemblage réel. Les tolérances du script ne constituent aucune spécification de fabrication.

## Primitives, longueurs et enveloppes

| Objet | Format et interprétation |
| --- | --- |
| Segment `line` | `{type,start,end}`. Les extrémités sont des triplets millimétriques. Longueur euclidienne, avec Z si présent. |
| Arc `arc` | `{type,center,radiusMm,startDeg,sweepDeg}`. Cercle dans un plan XY de Z constant. Les points valent `C + r(cos θ,sin θ,0)` entre l’angle initial et l’angle final. Longueur `r × abs(sweepDeg) × π/180`. |
| `lanePaths[]` | `{id,from,to,condition,directionality,segments,lengthMm}`. `from` et `to` contiennent les clés `connector` et `port`. |
| `condition` | `through` désigne un trajet de passage. `digital_command_from_v1` et `digital_command_from_v2` désignent une branche activée par ordre de changement. |
| `directionality` | `both_geometric` décrit une trajectoire parcourable dans les deux sens dans le modèle. `forward` limite le trajet au sens indiqué pour la pièce active. |
| `outline` | Primitives orientées d’un contour fermé en projection. Les extrémités sont jointives. |
| `boundingBox` | `{min,max,kind,includesConnectorTabs,includesHousing}`. Boîte locale du contour de piste, alignée sur XYZ, calculée avec les extrema des arcs. |
| `overallDimensionsMm` | Encombrement physique complet, languettes et boîtier compris si applicable. La valeur reste `null` quand ce hors-tout n’est pas établi. |
| `elevation` | `{kind,bankAngleDeg,riseMm,clearanceMm,profileSamples}`. Le type indique si le modèle est plan, relevé, en rampe, à niveaux séparés ou inconnu. |
| `intersection` | `{kind,crossingDoesNotSwitchLanes,electricalIsolation}` pour un croisement documenté. La présence d’une intersection graphique ne crée aucun itinéraire entre les branches. |

Pour C7036, deux trajets de passage ont une longueur nominale et deux trajets déviés possèdent des ports identifiés avec `segments: null` et `lengthMm: null`. Les deux trajets déviés ne participent donc à aucun calcul métrique. `laneLengthsMm` contient les longueurs des trajets `through`, dans leur ordre d’apparition. Pour le croisement C8210, `laneCount` signifie deux voies par section principale, et quatre itinéraires relient les quatre raccords. C8210 dispose d’une représentation indicative à quatre raccords.

Pour calculer un tour passif, suivre chaque port sur le graphe réel des itinéraires. Une paire de permutations peut restituer l’ordre des fentes, alors qu’une permutation seule change la fente d’arrivée. La somme des longueurs n’est définie que si tous les itinéraires retenus sont métriques. Les tronçons verticaux futurs pourront employer des segments 3D ou des courbes paramétriques et documenter leur intégration numérique dans une révision du schéma.

Les données sont indépendantes du plateau, du quadrillage et du zoom. Après rotation, évaluer les extrema à partir du contour transformé pour un encombrement serré. Pour la collision, un chevauchement de boîtes sert de présélection. Le test précis utilise les contours, les zones de jonction et, pour les passages superposés, les profils d’altitude et de dégagement. La boîte plane ne permet pas de confirmer la compatibilité verticale.

## Référence, provenance et portée des cotes

| Champ | Règle |
| --- | --- |
| `id`, `ref`, `referenceVariants` | Identifiant normalisé, code commercial principal et écritures alternatives reconnues. Les correspondances PT/C publiées sous deux codes figurent dans `related`. |
| `generation`, `range` | Système de piste et nom de gamme. `historique` correspond aux accessoires ou assemblages anciens dont le profil ne se ramène pas à une génération unique. |
| `publication` | Années d’attestation, période approximative si connue, première et dernière années de vente seulement lorsqu’établies. |
| `lengthMm` | Sur une droite, cote nominale publiée. Sur un arc modélisé, longueur de l’axe médian. Sur un lot ou une pièce particulière, lire `evidence.lengthMm.scope`. |
| `widthMm`, `thicknessMm` | Largeur du plateau de roulement du modèle si renseignée, épaisseur physique seulement si documentée. |
| `innerRadiusMm`, `centerRadiusMm`, `outerRadiusMm` | Rayons par rapport au centre de courbure. Sur une courbe relevée, vérifier la portée de la cote dans `evidence` avant tout usage en plan. |
| `radiusGroup`, `angleDeg`, `crossingAngleDeg` | Famille commerciale de courbe, balayage documenté et angle d’intersection, respectivement. Un groupe commercial seul ne donne pas une géométrie. |
| `laneCount`, `laneSpacingMm` | Nombre de voies de la section traversante et distance entre les centres de fente au raccord dans le modèle régulier. |
| `sources`, `sourceIndex` | Liens de fiche vers `{title,url}`. Une fiche conserve ses sources même avec des champs inconnus. |
| `evidence` | Objet indexé par champ. `kind` indique l’origine, `sources` ou `inputs` les justificatifs, `scope` le périmètre et `includesConnectorTabs` l’inclusion des languettes si connue. Les champs additionnels chiffrés précisent certains modèles. |
| `observations` | Cotes concurrentes ou repères graphiques du document, avec `field`, `value`, `kind`, `source` et `scope`. |
| `confidence` | Confiance distincte pour l’identification commerciale et le modèle géométrique. |
| `images`, `media` | Chaque référence peut pointer vers des identifiants d’images. Les trois photos livrées restent des vues de contexte dans `media`, indépendantes d’un SKU précis. |
| `icon` | Chemin relatif depuis le JSON. Les SVG d’origine géométrique adoptent `currentColor` si insérés en ligne ou utilisés comme masque CSS. Une balise `img` ne transmet pas automatiquement la couleur du parent. |

Les valeurs `documented_nominal` proviennent d’une source documentaire. `converted_nominal` indique une conversion d’unités et `calculated_nominal` une dérivation à partir d’entrées nominales. `estimated` signale une approximation par équivalence ou par lecture d’un schéma. Les données mesurées à ajouter ultérieurement devront porter `kind: "measured"` avec date, instrument, exemplaire, erreur estimée et périmètre de la mesure. Aucun exemplaire n’a été mesuré pour cette version. Les valeurs inconnues sont `null` et les structures indisponibles sont des tableaux vides.

## Classic, Sport et Digital

| Série | Rayon extérieur de référence | Profil |
| --- | --- | --- |
| Sport R1, R2, R3, R4 | 214, 370, 526, 682 mm | Nominal à 156 mm de large et à 78 mm entre fentes. |
| Classic C152/C156, C151/C154, C153 | 215, 372, 527 mm | La planche du constructeur donne le rayon du bord extérieur. Les modèles Classic reprennent 155,575 mm de largeur nominale historique convertie et une hypothèse d’entraxe de 78 mm. |
| Classic C187 | 208 mm intérieur et 352 mm extérieur, 60° | Courbe relevée. Portée des rayons en projection et raccords 3D à vérifier. |
| Caoutchouc ancien et Start | Selon la fiche | Profils distincts de Classic et Sport. |

Pour un rail Sport régulier, `R intérieur = R extérieur − 156` et `R médian = R extérieur − 78`. Les rayons des fentes sont `R médian ± 39`. Dans le repère local d’une courbe à gauche, le centre du cercle est `[0,R médian,0]`. Le raccord médian en sortie est `[R médian × sin θ, R médian × (1 − cos θ), 0]`. Les pas de rayon entre courbes Sport adjacentes valent 156 mm. Deux pistes entièrement juxtaposées peuvent ainsi former quatre voies en plan, avec entraxe nominal de 78 mm à la jonction entre les paires. Côté Classic, le catalogue illustre aussi des configurations multivoies. [Planche Sport Hornby](https://arwico.ch/media/mageworx/downloads/attachment/file/s/c/scalextric_2025_catalogue.pdf#page=45) · [Planche Classic Scalextric](https://slotracer.online/library/scalextric/images/track-plans-04/large/track-plans-4-003.jpg)

Le raccordement mécanique et l’exploitation électrique sont distincts. C8222 apporte un raccord Classic à A et Sport à B. PT/50 relie le caoutchouc et le Plexytrack. C8525 relie l’ancien Start au Sport. Les modèles des deux derniers adaptateurs restent documentaires. Les bases analogiques et numériques sont à sélectionner selon le mode du réseau et la référence exacte. Pour Digital, Scalextric demande d’utiliser une seule base Digital et son alimentation. Les croisements, capteurs, rails de stands et aiguillages demandent un contrôle par référence et par révision de base. [Support Scalextric Digital](https://support.scalextric.com/hc/en-gb/articles/360016223819-Is-all-Scalextric-track-compatible-with-Digital) · [Notice ARC](https://www.pendleslotracing.co.uk/downloads/scalextric-arc-track-tips.pdf) · [Plexytrack et PT/50](https://www.phantomdrum.co.uk/scalexracer/pdf/scalextric-04-1963.pdf#page=15)

`compatibility.connectorFamilies` indique les familles de raccords, et `analog` et `digital` utilisent `compatible`, `conditional`, `incompatible`, `unknown` ou `not_applicable`. `rules` précise les conditions éventuelles. `adapter_electrical_continuity` demande de vérifier le passage électrique et mécanique de l’adaptateur. `analog_power_or_sensor_only` désigne les références analogiques exclues en Digital. `arc_pro_revision` et `direction_and_powerbase_revision` demandent d’identifier la révision et le sens des pièces numériques. `paired_analog_crossover` concerne les familles de permutations fournies ou utilisées par paires. `crossing_electrical_isolation` demande de vérifier l’isolation des branches sur le modèle. [Fiche Hornby C7036](https://uk.scalextric.com/products/scalextric-pro-straight-lane-change-track-accessory-set-c7036) · [Guide Action Slot Racing](https://www.actionslotracing.co.uk/pages/useful-information-and-advice)

Les SVG sont des dessins originaux tirés des géométries livrées. Les conditions de réutilisation et les crédits photographiques figurent dans le [manifeste](../images/scalextric/tracks/photos/LICENCES.md).
