# Registre documentaire — recettes Ispagnac — mission Work

Base opérationnelle V1.10.128 validée sur smartphone par Sylvain. Objectif 150 recettes : conserver 40, créer 110 (decouverte-41 à decouverte-150). Aucun changement du catalogue actif avant réception et contrôle du ZIP.

Catalogue source : https://raw.githubusercontent.com/didoun31770-ui/ispagnac-demo/main/data/recipes-discovery.json

## Inventaire de départ

| ID | Titre | Photo déjà renseignée |
|---|---|---|
| decouverte-1 | Aligot de l’Aubrac | Oui — à vérifier |
| decouverte-2 | Truffade | Oui — à vérifier |
| decouverte-3 | Farçous aveyronnais | Non |
| decouverte-4 | Salade de pélardon chaud au miel | Non |
| decouverte-5 | Oignons doux des Cévennes farcis | Non |
| decouverte-6 | Truite aux amandes | Non |
| decouverte-7 | Omelette aux cèpes | Non |
| decouverte-8 | Coupétade lozérienne | Non |
| decouverte-9 | Clafoutis aux cerises | Oui — à vérifier |
| decouverte-10 | Moelleux aux châtaignes | Non |
| decouverte-11 | Tarte aux pommes | Non |
| decouverte-12 | Crêpes maison | Non |
| decouverte-13 | Pizza maison | Non |
| decouverte-14 | Pounti auvergnat | Non |
| decouverte-15 | Soupe de châtaignes | Non |
| decouverte-16 | Pommes de terre au roquefort | Non |
| decouverte-17 | Tartines de pélardon | Non |
| decouverte-18 | Salade aveyronnaise | Non |
| decouverte-19 | Brochettes de poulet au citron | Non |
| decouverte-20 | Ratatouille | Non |
| decouverte-21 | Quiche aux poireaux | Non |
| decouverte-22 | Gâteau au yaourt | Non |
| decouverte-23 | Crumble aux pommes | Non |
| decouverte-24 | Tarte aux myrtilles | Non |
| decouverte-25 | Pouteille de La Canourgue | Non |
| decouverte-26 | Manouls lozériens | Non |
| decouverte-27 | Fricandeau | Non |
| decouverte-28 | Flaune des Causses | Non |
| decouverte-29 | Fouace | Oui — à vérifier |
| decouverte-30 | Croquants de Mende | Non |
| decouverte-31 | Truite au lard | Non |
| decouverte-32 | Confiture de châtaignes | Non |
| decouverte-33 | Pizza cévenole | Non |
| decouverte-34 | Ravioles cévenoles | Non |
| decouverte-35 | Tiramisu aux châtaignes | Non |
| decouverte-36 | Velouté de lentilles au chèvre | Non |
| decouverte-37 | Pintade aux pommes | Non |
| decouverte-38 | Magret au miel de bruyère | Non |
| decouverte-39 | Compote de pommes et coings | Non |
| decouverte-40 | Omelette aux truffes | Non |

## Répartition cible (groupes exclusifs de planification, distincts des catégories applicatives)

45 terroir, 20 apéritifs/entrées, 25 plats familiaux, 15 grillades, 15 salades/été, 20 desserts, 10 confitures/conserves. Total 150, existantes comprises. Classer chaque recette dans un seul groupe de planification, sans changer ses catégories applicatives.

## Contrat de données

Tableau JSON de 150 objets. Conserver intégralement les champs des 40 existantes sauf enrichissement documentaire explicite. Nouvelles : id, title, category (Entrée, Plat, Dessert, Apéritif, Autre), servings entier 1–50, minutes entier 0–1440, ingredients tableau 1–40 objets quantity numérique 0–100000, unit chaîne, name chaîne, preparation, tips, origin, terroir booléen, heritage facultatif, source, referenceUrl, referenceName, referenceKind. Préparations originales reformulées, pas de copie textuelle substantielle. Photo : url, sourceUrl, sourceName, author, license si connue, embeddingAllowed, verificationDate, verificationStatus. Local uniquement si reproduction autorisée, chemin images/recettes/decouverte-N.webp, fichier correspondant dans ZIP. Distant HTTPS direct si intégration permise. Ne pas inventer les métadonnées. Vérifier les quatre photos existantes et les douze références existantes ; ne pas écraser une référence fonctionnelle sans justification. Aucun Base64/Data URI.

## Livrables

ZIP : recipes-discovery.json complet, photos locales sous images/recettes/, recettes-controle.csv, RAPPORT-COLLECTE.md. Rapport des liens testés, licences, échecs et doublons. Aucun commit ni modification du site par Work.

## Suivi

MAISON-004 : collecte Work à lancer, en attente. Intégration et tests après livraison. Firebase annotations : étendre les identifiants autorisés à 150 après contrôle et publication manuelle des règles complètes. Préserver les notes/commentaires existants. Version cible V1.10.129 après validation.
