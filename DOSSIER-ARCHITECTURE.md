# Ispagnac — dossier d’architecture permanent

État initial : 11 décembre 2026. Document évolutif, non définitif.

## Services et responsabilités
- GitHub : didoun31770-ui/ispagnac-demo, code et ressources du portail, GitHub Pages.
- DATAtourisme : dépôt indépendant didoun31770-ui/tourisme-mutualise, collecte et snapshots. Consommation du dernier snapshot par le portail à vérifier.
- Firebase Firestore Spark : choix validé, non déployé. Registre familial privé, authentification et règles d’accès à concevoir et tester.
- Stockage navigateur : données et préférences existantes ; migration des séjours à préparer sans perte.

## Flux cible
Portail → authentification Firebase → registre des séjours → calendrier et Sorties. DATAtourisme reste indépendant. Aucun secret ni donnée familiale dans GitHub public.

## Maintenance et réversibilité
À documenter et tester : configuration, accès administrateur, quotas, export JSON privé, restauration, migration, contrôles de disponibilité, versions, procédures de diagnostic et retour arrière. Pas d’abonnement payant sans autorisation. Aucun mécanisme hôtelier de verrouillage.

## Livraison documentaire
Rapport PDF illustré final : architecture, dépendances, flux, coûts, maintenance, sauvegardes, migration et reprise. Actualiser ce dossier à chaque étape significative avec les deux registres.
