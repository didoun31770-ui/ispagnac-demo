# Catalogue Scalextric pour Ispagnac

Collecte du 13 décembre 2026 pour Bruno. Périmètre principal de 1957 à 2026, avec priorité aux voitures cataloguées avant 1997. Les données de collection personnelle restent gérées par le portail familial.

## Résultat

| Indicateur | Nombre |
| --- | ---: |
| Références commerciales distinctes | 1 576 |
| Fiches de modèles et variantes | 1 765 |
| Fiches supplémentaires sous une référence déjà représentée | 189 |
| Références comportant plusieurs fiches | 135 |
| Références documentées entre 1957 et 1996 | 408 |
| Fiches documentées entre 1957 et 1996 | 588 |
| Références au 1:32 | 1 573 |
| Références avec au moins un lien visuel ou vers une fiche illustrée | 1 561 |
| Références avec au moins une URL directe de visuel | 1 214 |
| Fiches avec une photographie locale | 5 |
| Fichiers photo réutilisables dans l’archive | 4 |

Le comptage des références conserve les codes de vente distincts et leurs suffixes. Une référence attribuée à plusieurs voitures compte une fois, avec autant de fiches distinctes que la documentation le permet. Les trois premières Minimodels sont incluses pour l’histoire du catalogue. La documentation photographique indique le 1:30 pour les C.51 et C.52. L’échelle de la C.53 reste à établir.

| Décennie de la première année documentée | Références | Fiches |
| --- | ---: | ---: |
| 1950–1959 | 3 | 3 |
| 1960–1969 | 71 | 160 |
| 1970–1979 | 54 | 101 |
| 1980–1989 | 143 | 148 |
| 1990–1999 | 153 | 201 |
| 2000–2009 | 70 | 70 |
| 2010–2019 | 195 | 195 |
| 2020–2026 | 381 | 381 |
| Année inconnue | 506 | 506 |
| **Total** | **1 576** | **1 765** |

Pour une référence réutilisée, le tableau compte le code dans la décennie de sa première fiche datée. Chaque variante conserve sa propre date dans le JSON. Les chiffres mesurent la couverture des sources exploitées et varient selon les périodes.

## Sources et collecte

| Source | Apport |
| --- | --- |
| [Scalextric Collector Guide — voitures](https://www.scalextricguide.com/category_details.asp?categoryid=1) et [index par référence](https://www.scalextricguide.com/item_all_by_cat.asp) | Rapprochement des lignes annuelles avec la catégorie automobile par modèle, couleur et numéro. Regroupement des années sous une même configuration, puis conservation des liens de fiche et des codes du catalogue. Les 37 galeries annuelles ont permis d’associer des visuels documentaires à 573 fiches. |
| [SlotRacer — catalogues numérisés](https://slotracer.online/library/scalextric/index.php) | Lecture directe des codes et des légendes sur une sélection de pages des catalogues 1997, 2007 et 2019. Ces pages donnent des preuves de présence et documentent notamment certaines versions numériques, analogiques ou convertibles. Les visuels du véhicule réel, silhouettes et prototypes restent signalés comme documents indicatifs. |
| [Australian Scalextric Racing and Collecting Club](https://www.scalextricaustralia.com/downloads/) | Affiches annuelles 2016, 2017 et 2019 à 2026, et dossiers individuels. Collecte des couples code et désignation depuis la couche texte des PDF et rapprochement avec les pages fabricant. Une année de gamme peut précéder la vente effective. |
| [Scalextric UK](https://uk.scalextric.com/catalogue/cars) et [annonces de gamme 2026](https://uk.scalextric.com/terms-conditions/range-launch-promotion-1) | Codes et fiches produit officiels, plus vérification de certaines références annoncées en 2026. Quand le fabricant ne date pas la miniature, l’année de la course ou de la voiture reproduite reste dans le libellé et ne sert pas au champ `year`. |
| [Slot32 — Scalextric](https://slot32.de/scalextric%2Crid%2C35%2Cpgruppen.html), [Slotcar Boutique](https://www.slotcar-boutique.com/fr/254-scalextric-voitures) et [Rails of Sheffield](https://railsofsheffield.com/blogs/news/scalextric-2026-range-announcements) | Compléments sur les références anciennes ou récentes, livrées et liens. Les informations marchandes sans date explicite sont laissées non datées. |
| [National Scalextric Collectors Club](https://www.nscc.co.uk/nscc-cars/nscc-limited-edition-cars/) | Années, titres et tirages de certaines éditions de club. |
| [Scalextric Ultimate Guide Books](https://scalextricultimateguidebooks.com/2020/01/15/scalextric-a-tempestuous-c-of-numbers/) et [Tri-ang Scalextric — Minimodels](https://triangscalextric.weebly.com/minimodels-history.html) | Identification et chronologie des trois Minimodels en tôle. |
| [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Scalextric), [Scalextric Car Restorations](https://scalextriccar.blogspot.com/2016/04/) et [AC Models Spares](https://www.acmodelsspares.co.uk/product/w9816-scalextric-spare/) | Recherche de photos réutilisables et recoupements ponctuels de référence, de couleur et de fiche de service. |

Le [catalogue de Scalextric.fr](https://www.scalextric.fr/catalogues-scalextric) était visible dans l’index de recherche mais son accès direct retournait 403. Les archives de Scalextric Car Restorations étaient irrégulièrement accessibles. Seules des références recoupées ont été utilisées. Les [conditions de WikiSlot](https://wikislot.com/legal/terms-and-conditions) interdisent la collecte systématique sans permission écrite. WikiSlot a été consulté pour évaluer la source et écarté de l’extraction. Aucun export ouvert couvrant l’ensemble de la gamme n’a été identifié.

## Photographies et droits

`image` est le chemin relatif du seul visuel principal prévu pour affichage dans le portail. Pour les visuels complémentaires, `images` contient des objets avec `source`, `imageUrl`, `path`, `kind`, `license`, `licenseUrl`, `credit` et `match`. Un `path` vide signifie que l’entrée est documentaire. Employer le lien de la fiche pour la consultation et conserver le crédit pour tout visuel affiché.

| Fiches | Photo locale et crédit | Licence et modification |
| --- | --- | --- |
| C.51 Maserati 250F et C.52 Ferrari 375 | D. Helber, [Scalextric-Tin-Cars-restored.png](https://commons.wikimedia.org/wiki/File:Scalextric-Tin-Cars-restored.png) | Domaine public déclaré. Conversion WebP. La Maserati est à gauche, la Ferrari à droite. Les deux exemplaires ont été restaurés. |
| C2357 TVR Speed 12 | Akwaaba, [2ScalextricCars.jpg](https://commons.wikimedia.org/wiki/File:2ScalextricCars.jpg) | Domaine public déclaré. Recadrage sur la TVR et conversion WebP. Le n°6, les flammes violettes et la carrosserie argentée sont visibles. |
| C2535W Porsche 911 GT1 n°32 | Akwaaba, [2ScalextricCars.jpg](https://commons.wikimedia.org/wiki/File:2ScalextricCars.jpg) | Domaine public déclaré. Recadrage sur la Porsche et conversion WebP. La référence complète est attestée par la fiche de service 329C. Le n°32 et le damier sont visibles. |
| C3021W Porsche 911 (997) GT3 RS | Caleb Bond at en.wikipedia, [photo originale](https://commons.wikimedia.org/wiki/File:Scalextric_Model_Porsche_997_With_White_Background.JPG) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Redimensionnement et conversion WebP. La livrée argent et orange correspond à la fiche de la voiture du coffret C1238. Le code du châssis n’est pas visible sur la photo. |

La plupart des visuels d’époque et de marchands n’ont pas de licence de réutilisation établie. Ils sont référencés par URL, sans copie dans l’archive. Les galeries du Collector Guide contiennent des images parfois recolorisées et une même image peut documenter plusieurs éditions. Les liens ne constituent donc ni une validation visuelle indépendante de chaque exemplaire, ni un jeu de photographies prêtes à publier. Aucune image générée n’a été utilisée.

## Années, variantes et informations manquantes

| Champ | Sens | Fiches sans valeur |
| --- | --- | ---: |
| `year` | Première année retenue pour cette fiche, avec la nature de la preuve dans `yearBasis` | 506 |
| `releaseYear` | Première commercialisation ou édition datée explicitement | 1 746 |
| `years` | Années de présence relevées dans les catalogues et gammes annuelles | 556 |
| `brand` | Marque de l’automobile reproduite, lorsqu’identifiable | 181 |
| `color` | Couleur donnée par la source ou directement observable sur l'édition | 867 |
| `livery` | Livrée identifiable dans une mention distincte | 1 541 |
| `raceNumber` | Numéro de course documenté, conservé en chaîne pour le zéro initial | 1 082 |
| `technology` | Analogique, numérique ou analogique avec possibilité de conversion, si documenté | 1 088 |
| `series` | Gamme ou édition explicitement identifiable | 1 685 |

- Des codes ont été réattribués. La C.136 correspond par exemple à une Ferrari 312T3 dans le guide historique et à une Renault Laguna dans le catalogue 1997. Les deux fiches partagent la référence commerciale et ont des `variantId` différents.
- Les points historiques et les suffixes significatifs sont conservés. Quand un détaillant présente un ancien code sous une forme complétée par des zéros et que le guide documente déjà le code d’époque, cette forme n’a pas été ajoutée comme référence indépendante sans autre preuve.
- Le récit d’origine retient Ferrari C.52 en 1957 et Maserati C.51 en 1958 selon les sources Minimodels et SUGB. Les peintures illustrées sur les deux premières fiches appartiennent aux exemplaires restaurés photographiés.
- Pour la TVR argent et violet, une annonce isolée portait le code C2354. Les sources spécialisées identifient la TVR argentée sous C2357 et le [journal du NSCC](https://www.nscc.co.uk/pdf/journal_2009/May%202009.pdf#page=12) identifie C2354 comme une Porsche 911 GT3 R Hewlett-Packard.
- La gamme britannique et les références internationales attestées dans les sources consultées structurent la couverture. Les voitures des catalogues espagnols indépendants SCX/Exin, les autres échelles modernes, les motos, camions et coffrets multi-voitures sont hors du comptage principal. Les voitures de coffret sont éligibles quand une référence individuelle est documentée. Les variations inédites hors catalogue, les couleurs rares et les exclusivités commerciales restent incomplètes.

## Intégration dans le portail d’Ispagnac

- `scalextric-catalogue.json` est un tableau JSON UTF-8. Copier ce fichier vers `data/scalextric-catalogue.json` lors de l’intégration. Les photos accompagnent le fichier dans `images/scalextric/` à la racine du portail.
- `scalextric-catalogue.csv` contient toutes les fiches et les mêmes champs, en UTF-8 avec BOM pour faciliter l’ouverture dans Excel. Le séparateur est le point-virgule et les listes et objets restent représentés en JSON dans les cellules.
- Le module V1.10.90 utilise la chaîne `ref` comme clé de `localStorage` dans `ispagnac-slot-collection-v1`. Les 37 chaînes préexistantes, points compris, sont présentes dans cette livraison. Les URL présentes dans l’ancien catalogue ont été conservées dans `sources`.
- Pour retrouver exactement le comportement actuel et afficher une seule carte par référence, exploiter la vue primaire avec `(await response.json()).filter(car => car.isPrimary)`. Le jeu complet permet ensuite d’afficher les variantes par groupe `ref`. Pour mémoriser chacune séparément dans une version ultérieure, il faudra utiliser `variantId` et garder les données historiques au niveau de la référence tant que l’utilisateur n’a pas désigné sa variante.
- Les variantes historiques utilisent une clé déterministe fondée sur référence, modèle, couleur et numéro. Les références modernes uniques ont une clé dérivée de leur référence. Conserver ces identifiants pendant une correction éditoriale afin de préserver les futurs favoris par variante. Afficher un libellé tel que « Année à documenter » lorsque `year` vaut `null`.

## Contrôles de livraison

- JSON lu en JavaScript et en Python. Correspondance exacte des champs et des 1 765 lignes entre JSON et CSV. Unicité des identifiants de variantes et présence d’une fiche primaire par référence.
- Vérification des chemins relatifs et décodage des quatre WebP. Recherche automatisée des images encodées et des URI intégrées, sans détection.
- Vérification de la forme des 5 628 URL distinctes. Les liens externes ont été contrôlés par échantillonnage et en lisant les sources collectées. Trois anciens liens PhantomDrum étaient indisponibles au contrôle et restent archivés, avec des sources de remplacement par fiche. Quelques galeries de marchands peuvent changer d’adresse ou bloquer l’accès direct.
- Le module JavaScript du dépôt a été exécuté avec un DOM simulé et les 37 choix de test déjà saisis. Recherche, filtres, ouverture de fiche, chemin local du visuel et sauvegarde des choix après rechargement ont été vérifiés avec la vue primaire. Le rendu sur le site en ligne et sur téléphone réel n’a pas été testé.
- Le dépôt, le site et les données de collection personnelle n’ont fait l’objet d’aucune écriture pendant cette mission.
