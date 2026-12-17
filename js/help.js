/* Message Box commune — aucune boîte native. */
(function(){
 let queue=Promise.resolve();
 function show(message,options={}){
 const run=()=>new Promise(resolve=>{
 const previous=document.activeElement,dialog=document.createElement('dialog');dialog.className='portal-message-box';dialog.setAttribute('aria-label',options.title||'Information');
 const title=document.createElement('h2');title.textContent=options.title||'Information';const p=document.createElement('p');p.textContent=String(message);if(["success","warning","error"].includes(options.state))p.dataset.state=options.state;dialog.append(title,p);
 let input;if(options.kind==='prompt'){input=document.createElement('input');input.value=options.value||'';input.setAttribute('aria-label',String(message));dialog.append(input);}
 const actions=document.createElement('div');actions.className='portal-message-actions';
 const button=(label,value,primary)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(primary)b.className='portal-message-primary'+(options.danger?' portal-message-danger':'');b.onclick=()=>dialog.close(value);actions.append(b);return b};
 if(options.kind)button(options.cancel||'Annuler','cancel',false);if(options.kind==='choice')button(options.alternative,'alternative',false);const accept=button(options.accept||'Fermer','accept',true);dialog.append(actions);
 dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close('cancel')});if(input)input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dialog.close('accept')}});
 dialog.addEventListener('close',()=>{const ok=dialog.returnValue==='accept',value=input?.value;dialog.remove();if(previous?.isConnected)previous.focus();resolve(options.kind==='choice'?dialog.returnValue:options.kind==='prompt'?(ok?value:null):ok)},{once:true});document.body.append(dialog);dialog.showModal();(input||actions.firstElementChild||accept).focus();
 });const result=queue.then(run);queue=result.catch(()=>{});return result;
 }
 window.portalNotice=(message,options={})=>show(message,{state:options.state});
 window.portalYesNo=(message,title)=>show(message,{kind:'confirm',title,accept:'Oui',cancel:'Non',danger:true});
 window.portalChoice=(message,options)=>show(message,{...options,kind:'choice'});
 window.portalConfirm=message=>{const danger=/^(Supprimer|Retirer)/i.test(message);return show(message,{kind:'confirm',title:danger?'Confirmer la suppression':'Confirmation',danger,accept:danger?(/^Retirer/i.test(message)?'Retirer':'Supprimer'):/^Rouvrir/i.test(message)?'Rouvrir':/^Restaurer/i.test(message)?'Restaurer':'Confirmer'})};
 window.portalPrompt=(message,value)=>show(message,{kind:'prompt',title:'Modifier',value,accept:'Enregistrer'});
})();
/* Guide utilisateur : conserver les identifiants utilisés par l'aide contextuelle. */
const Help=(()=>{
 const chapters=[
  ['installation','Installation et plein écran',[
   'Installe Ispagnac depuis le menu de ton navigateur (Ajouter à l’écran d’accueil ou Installer), puis ouvre-le avec son icône. Dans Réglages, Apparence, tu peux aussi activer le plein écran lorsque ton appareil le permet.'
  ]],
  ['account','Compte, profil et invitations',[
   'Pour accéder à l’espace familial, ouvre le lien d’invitation, connecte-toi ou crée un compte, vérifie ton adresse e-mail si nécessaire et rejoins la famille. Renseigne ton prénom et ta couleur dans Réglages, Mon compte.',
   'Les invitations individuelles ou collectives se gèrent dans Réglages, Invitations, selon tes droits. Partage les liens uniquement avec les personnes invitées. Désactiver un lien empêche les nouvelles inscriptions sans supprimer les comptes déjà membres.'
  ]],
  ['calendar','Séjours et occupation de la maison',[
   'Dans Séjours, sélectionne les dates d’arrivée et de départ (au moins une nuit). Les dates passées ne sont pas sélectionnables. Les périodes occupées restent consultables et sélectionnables pour envisager un séjour partagé.',
   'Un souhait reste en attente ; utilise WhatsApp pour en parler. Après accord des membres concernés, confirme ton séjour. Le calendrier indique les séjours souhaités et confirmés de la famille ; retrouve les tiens dans Mes séjours.'
  ]],
  ['agenda','Explorer, sorties et coups de cœur',[
   'Explorer permet de découvrir les environs en carte, mosaïque ou liste. Affine par catégorie, recherche, distance et favoris. Le cœur permet de retrouver les lieux appréciés ; les contributions familiales nécessitent une connexion.',
   'Consulte les recommandations dans Nos coups de cœur et les manifestations dans Sorties. Sélectionne une période ou les dates de ton séjour, puis affine les catégories. Vérifie les horaires et les conditions auprès de l’organisateur avant de partir.'
  ]],
  ['mobility','Météo, carburants et recharges',[
   'La rubrique Mobilité rassemble les stations-service et les bornes de recharge. Recherche autour d’Ispagnac, de ta position (si tu autorises le GPS) ou d’une adresse. Affine les critères, consulte la carte ou la liste et vérifie les informations avant ton déplacement.',
   'Météo affiche les prévisions locales. Le raccourci Rentrer ouvre un itinéraire vers la maison.'
  ]],
  ['whatsapp','Échanger avec la famille',[
   'Le raccourci WhatsApp ouvre le groupe choisi. Pour ajouter un groupe, copie son lien d’invitation depuis WhatsApp, puis utilise le chevron Échanger sur l’accueil ou Réglages, Mon compte, Mes groupes WhatsApp. Le groupe préféré et les liens sont mémorisés sur cet appareil.',
   'Ispagnac ne lit pas les conversations WhatsApp et n’envoie pas les messages à ta place. Dans Nos idées, propose, commente et vote ; Contacts utiles rassemble les informations pratiques partagées.'
  ]],
  ['media','Souvenirs, albums et photographies',[
   'Dans Souvenirs, retrouve les albums de famille et le Livre d’or. Choisis une année ou un album, ajoute des photos depuis l’appareil photo ou la galerie et attends la confirmation de transfert. Les membres peuvent contribuer aux albums et consulter les images partagées.',
   'Tu peux retirer tes propres photos. Un album contenant des photos d’autres membres ne peut pas être supprimé par son créateur seul. Les photos de souvenirs ou de recettes retirés peuvent encore apparaître dans leurs archives : retire-les séparément si tu ne souhaites pas les conserver.'
  ]],
  ['recipes','Recettes, courses et pense-bête',[
   'Recherche une recette par catégorie, enregistre tes favoris, consulte les ingrédients et la préparation. Sélectionne les ingrédients à ajouter à Mes courses. Les membres connectés peuvent contribuer à la rubrique recettes.',
   'Mes courses et Mon pense-bête sont des listes personnelles conservées uniquement sur cet appareil : ajoute, coche, modifie ou supprime des lignes selon tes besoins.'
  ]],
  ['house','La maison, checklists et alertes',[
   'Les checklists décrivent les procédures familiales (arrivée, départ, eau, hivernage…). Les consignes sont partagées ; les cases cochées restent personnelles à ton appareil. Suis uniquement les consignes validées par la famille.',
   'Pour signaler une anomalie dans la maison, indique son emplacement, décris le problème et joins une photo si utile. Une anomalie résolue rejoint l’historique avec ses photos. Supprimer ton signalement retire aussi ses photos ; si le retrait échoue, réessaie. Le bouton de nettoyage des anciennes photos n’apparaît que si tu en as à retirer.'
  ]],
  ['documents','Documents et dépenses',[
   'Dans Documents, ajoute une photo ou un PDF (notice, facture, etc.), renseigne son titre, son année et sa catégorie, puis enregistre. Tu peux ensuite rechercher, consulter ou télécharger les documents partagés selon tes droits.',
   'Dans Dépenses, enregistre une dépense et joins éventuellement son justificatif. Le retrait d’une dépense ne retire pas automatiquement ses justificatifs archivés ; tu peux retirer tes propres justificatifs séparément. N’ajoute que des documents utiles à la famille.'
  ]],
  ['games','Jeux et Atelier Scalextric',[
   'Retrouve les jeux de la maison dans Jeux : Pétanque, Mölkky et Sudoku. L’Atelier Scalextric de Bruno permet de découvrir et gérer sa collection et de concevoir des circuits. L’atelier dispose de ses propres réglages.'
  ]],
  ['personal','Personnalisation',[
   'Dans Réglages, Navigation, choisis jusqu’à cinq raccourcis parmi les rubriques disponibles. Touche un raccourci pour le remplacer, déplace-le avec les flèches et enregistre ton choix. Tu peux restaurer la configuration initiale.',
   'Dans Apparence et Animations, adapte les couleurs, le plein écran et les animations de démarrage à tes préférences. Ces réglages restent sur cet appareil.'
  ]],
  ['data','Données, confidentialité et sauvegardes',[
   'Les séjours, profils, contributions familiales et documents partagés sont enregistrés en ligne dans un espace réservé aux membres autorisés. Les photos et fichiers transmis dans les rubriques familiales sont stockés sur Google Drive privé. Une connexion et une confirmation sont nécessaires pour vérifier leur enregistrement.',
   'Les listes personnelles, réglages, groupes WhatsApp et anciens contenus identifiés comme locaux restent sur cet appareil. Effacer les données du navigateur peut les faire disparaître. Conserve une copie personnelle des fichiers importants ; ne partage jamais tes identifiants ou liens d’invitation publiquement.'
  ]],
  ['updates','Mises à jour et assistance',[
   'Pour actualiser Ispagnac, ouvre-le avec une connexion internet, recharge la page et vérifie le numéro de version en haut de l’écran. Sur une application installée, ferme-la puis rouvre-la si nécessaire. Évite de désinstaller ou de vider les données du navigateur.',
   'Si une fonction ne marche pas, vérifie ta connexion et ton compte puis réessaie. Dans Réglages, Aide, « Signaler un problème avec l’application » permet de décrire un dysfonctionnement technique et de suivre son traitement. La version est jointe automatiquement ; ton message est réservé à toi et à l’administrateur.'
  ]]
 ];
 function context(id){
  const c=chapters.find(x=>x[0]===id);
  return c?'<details class="context-help"><summary><img src="images/icones/reg-aide.svg" alt=""> Aide : '+c[1]+'</summary>'+c[2].map(p=>'<p>'+p+'</p>').join('')+'</details>':'';
 }
 function settings(){return '<section><h3>Guide d’utilisation</h3>'+chapters.map(c=>context(c[0])).join('')+'</section>'}
 return {context,settings};
})();
