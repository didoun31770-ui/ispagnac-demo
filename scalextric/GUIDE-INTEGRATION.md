# Intégrer Atelier Scalextric 1.0.2 à Ispagnac

## État de référence
 
Dernier contrôle du 13 décembre 2026, V1.10.100, ec7b99f785f0881c5d6e1ba0c541c324554654f5. Le portail a évolué pendant le développement. Les modifications des idées et de l’entretien ne changent ni le point d’entrée Scalextric ni les quatre formats locaux. Le registre FINAL-COLLAB-001 prévoit de terminer les modules collaboratifs avant intégration. Les règles familyIdeas mentionnées dans le registre illustrent la nécessité de comparer les règles serveur à celles du dépôt.

[Portail](https://didoun31770-ui.github.io/ispagnac-demo/) · [Dépôt](https://github.com/didoun31770-ui/ispagnac-demo) · lecture du commit 415e641aa0b7bf5d8777c6d85e421f205d628f7d, V1.10.98. Aucune écriture distante. Comparer les registres et la branche publiée à cette référence avant intervention. Préserver un point de retour et l’ancienne implémentation hors exécution.

## Copie et démarrage

Décompresser le dossier scalextric/ à la racine du portail. Ne pas déplacer ses sous-répertoires. Le site statique n’a besoin que de js/, css/, data/, images/ et, en autonome, index.html, manifest.webmanifest, assets.js et sw.js. Aucun paquet à compiler. Conserver les crédits. Ne pas charger js/start.js dans le portail. Pour empêcher même l’installation accidentelle de la PWA secondaire, exclure ses quatre fichiers de racine et js/start.js du déploiement intégré. Le module ne s’enregistre auprès d’aucun service worker. Si le portail met les données en cache, actualiser la version de son cache et éviter deux versions simultanées du JSON.

Dans js/app.js du portail, la branche Scalextric de drawGame appelle scalextricCatalogue(el). Remplacer ce seul appel par un pont asynchrone. Conserver la navigation existante de gameBody et retirer la balise de l’ancien js/scalextric.js dans index.html lorsque le retour arrière est prêt. Le script classique du portail doit utiliser import() avec un chemin relatif à la page. Exemple de fonction du pont, après vérification des droits par le portail.

~~~js
async function ouvrirAtelier(el, user, storage, permissions, navigation, onExit) {
  const {mount} = await import('./scalextric/js/app.js')
  const host = document.createElement('div')
  el.replaceChildren(host)
  const palette = () => Object.fromEntries(
    ['main','accent','ink','muted','bg','surface','border','soft','on-main']
    .map(k => [k,getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim()]))
  const api = await mount(host, {user,storage,permissions,navigation,onExit,palette:palette()})
  if (!host.isConnected) { await api.unmount(); return }
  return {api, refreshTheme: () => api.setPalette(palette())}
}
~~~

Monter une fois par ouverture. Dans le routeur, conserver le handle et attendre api.unmount() avant de remplacer gameBody, de changer de compte ou de déconnecter. Invalider les montages en cours lors d’un départ rapide. refreshTheme suit les changements de data-palette. Les variables de css/style.css du portail sont passées sans les deux tirets. La feuille de style locale et les identifiants sont isolés dans un Shadow DOM. L’hôte doit disposer d’une largeur fluide, sans transformation ni découpe qui gênerait le plein écran.

## Retour

Le portail gère déjà popstate et les états ispagnacPage et ispagnacGame. En mode intégré, aucun écouteur global du module. Fournir navigation.push() qui empile une copie de history.state avec une profondeur slotDepth incrémentée. Pour un retour système vers une profondeur moindre, appeler api.back() avant le rendu du portail. Si true, l’étape interne est consommée, conserver le DOM. Sinon démonter puis reprendre le comportement Jeux. Pour navigation.pop() déclenché par un bouton interne, la vue a déjà été refermée. Armer un indicateur pour ignorer le prochain popstate interne, puis history.back(). onExit quitte le module en revenant au menu Jeux et en dépilant la profondeur résiduelle. Tester fiche, bibliothèque, éditeur et fenêtre de réglages. Le mode autonome gère pushState lui-même.

## Identité et stockage

Réutiliser observeIdentity de js/firebase-auth.js et checkMembership de js/firebase-members.js du portail. Exiger une identité vérifiée et members/{uid}.active côté serveur. Choisir le véritable UID de Bruno, jamais son prénom. Aucun secret à copier. Hors ligne, éviter l’affichage du dernier profil à un autre compte.

| Utilisateur | permissions | Données transmises |
|---|---|---|
| Bruno | {write:true} | Profil complet |
| Lecteur autorisé | {wantedOnly:true} | Projection des seules recherches |
| Délégué explicite | {wantedOnly:true,writeWanted:true} | Même projection avec édition des recherches |
| Autres | aucune | Refuser le montage |

Sans storage, le profil est local à l’origine et à user.uid. Cette option sert aux essais privés. Ne jamais utiliser un stockage partagé de navigateur comme contrôle d’accès familial. Sans permissions, l’intégration est en lecture seule. La projection familiale doit obligatoirement venir du serveur, sans prix, photos, notes, favoris ou plans.

Contrat storage fourni par l’hôte, à implémenter lors du raccordement Firestore.

- load() renvoie une promesse du profil décrit dans documentation/TECHNIQUE.md. Pour un lecteur, construire cars uniquement avec les entrées variantId vers {wanted:true}, boards vide et archive vide.
- save(snapshot) renvoie une promesse. Les appels sont sérialisés. Comparer à la dernière version validée, appliquer uniquement les changements, refuser les conflits et remonter une erreur explicite. Pour le délégué, écrire uniquement les ajouts ou retraits dans wanted. Le retrait supprime le document. Ne pas persister wanted en double dans privateCars.
- subscribe(callback) facultatif renvoie une fonction de désabonnement. Envoyer un profil complet cohérent après synchronisation, sans réinjecter les écritures locales. Une modification reçue pendant une édition invite à rouvrir le module. Prévoir des révisions et transactions pour éviter l’écrasement concurrent.
- close() libère les ressources. api.flush() attend la file locale. Contrôler aussi les erreurs de l’adaptateur avant une migration, car l’interface les affiche et les intercepte.

Utiliser slotOwners/{uid}/privateCars/{variantId}, plans/{id}, wanted/{variantId}, et slotAccess/{uid}/people/{viewer} avec role read ou delegate administré hors client. Séparer les photos dans un stockage privé autorisé et remplacer les Blob par des identifiants dans Firestore. Conserver l’archive de migration en local. Ne pas écrire le profil entier dans un document. Voir [exemple de règles](documentation/firestore-exemple.rules). Le firestore.rules consulté n’autorise que la lecture de sa propre fiche membre. Vérifier la configuration réellement déployée et les autres règles proposées avant fusion. Une permission globale existante peut élargir les accès. Tester par émulateur propriétaire, lecteur, délégué, inactif, adresse non vérifiée et visiteur. Aucun déploiement automatique.

## Reprise locale et retour arrière

1. Depuis le navigateur d’origine, exporter d’abord le profil autonome. Sur une autre origine, utiliser Sauvegardes → Restaurer pour transférer ce fichier vers un profil local vierge testé. Restaurer remplace le profil cible.
2. Sur l’origine exacte du portail, avec l’accord de Bruno, ouvrir Sauvegardes → Reprise d’Ispagnac. Vérifier que le navigateur appartient bien à Bruno. Les quatre anciennes clés sont communes au navigateur. Les comptes Firebase ne permettent pas de les attribuer automatiquement.
3. ispagnac-slot-collection-v1 contient un objet référence vers owned ou wanted. ispagnac-slot-personal-v2 contient un objet variantId ou référence vers {owned,wanted,fav}. Le second prime sur le premier pour une même correspondance. Les entrées déjà renseignées sont préservées. Une référence non unique ou absente est signalée. Utiliser la liste des cas et l’export original pour sélectionner manuellement la bonne fiche.
4. ispagnac-slot-board-v1 contient un plateau {name,length,width,grid,zoom,pieces}. ispagnac-slot-library-v1 contient [{id,board}]. Le prototype emploie des cm pour le plateau, des mm et un axe Y descendant pour les pièces {type,x,y,angle}. Droites de 350 mm et quarts de cercle de rayon 300 mm sans référence. Les dessins sont conservés en lecture et les objets d’origine réexportables. Refaire le tracé en vérifiant les références réelles. Des doublons entre anciens plateaux sont possibles.
5. Contrôler les totaux, comparer les recherches sur deux comptes de test puis obtenir la validation de Bruno avant transfert réel. Les anciennes clés ne sont jamais modifiées. Pour annuler, restaurer atelier-avant-import.json ou la sauvegarde préalable, rétablir les deux appels historiques et le cache du portail, retirer le pont. Pour un futur transfert serveur, prendre une sauvegarde indépendante avant toute écriture et isoler la version migrée jusqu’à validation.

## Prompt d’intégration

> Reprends didoun31770-ui/ispagnac-demo. Lis les deux registres du portail, vérifie la branche publiée et son état réel, puis lis les registres et GUIDE-INTEGRATION.md du ZIP scalextric-autonome-v1.0.2.zip. Préserve un point de retour. Importe le module sans sa PWA autonome et raccorde drawGame, le thème, le retour Jeux et la fermeture du module. Réutilise l’identité Firebase vérifiée et les membres actifs. Prépare l’adaptateur différentiel et les règles avec projection des seules recherches aux lecteurs autorisés. Refuse les accès inconnus et teste les droits dans l’émulateur. Préserve toutes les anciennes clés, produis un bilan à blanc des correspondances et laisse les variantes ambiguës à Bruno. Ne déploie ni règles ni migration réelle sans autorisation. Exécute les tests du module, les contrôles du portail et les parcours mobile et bureau, dont le retour Android et le fonctionnement du cache. Contrôle les ressources et l’absence de données graphiques intégrées au code. Mets les registres à jour. Fournis le lien de contrôle, le bilan précis, les limites et la procédure de retour arrière.

## Mise à jour photographique 1.0.2

Utiliser scalextric-autonome-v1.0.2.zip à la place du ZIP 1.0.0 dans la mission ci-dessus. Importer également js/media.js, js/unavailable.js et images/icones/external.svg. Les deux bases documentaires, les identifiants et le schéma IndexedDB restent inchangés.

En autonomie privée, les trois sources de vignettes sont actives par défaut. Le bouton Photos gère uniquement la préférence technique. Le montage hôte ignore ces préférences. L’option facultative authorizedPhotoHosts accepte un tableau de noms d’hôtes exacts pour lesquels l’hôte a obtenu les droits d’affichage. Par défaut, passer [] et conserver les liens externes. Hôtes possibles selon les accords obtenus, dans les limites du droit accordé, www.scalextricguide.com, slot32.de et www.slotcar-boutique.com. Si l’autorisation est individuelle, ne pas activer un domaine entier. Les originaux Wikimedia Commons des photos déjà livrées restent utilisables en secours. Vérifier la politique img-src de l’hôte pour les images locales, les URL Blob personnelles et les seuls domaines autorisés. Ne pas mettre en cache ces images tierces avec le service worker du portail. Ne pas relayer les photos via un proxy.

Les accès externes utilisent des liens HTTPS dans un autre onglet et ne transmettent pas de référent. Vérifier que les ouvertures de photos, les variantes ambiguës, les retours système et les données de collection restent corrects. En cas de retour à la version précédente, restaurer le dossier et son manifeste de cache en bloc. L’ancienne version ignore la préférence photographique.
