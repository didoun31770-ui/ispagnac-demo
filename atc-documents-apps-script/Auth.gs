// Laboratoire uniquement. Ne pas exposer au public.
// Configurer FIREBASE_WEB_API_KEY dans les propriétés du script.
function checkFamilyToken_(token) {
  if (typeof token !== 'string' || token.length > 12000 ||
      !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) {
    throw new Error('Session absente ou invalide');
  }
  const key = PropertiesService.getScriptProperties().getProperty('FIREBASE_WEB_API_KEY');
  if (!key) throw new Error('Configuration Firebase manquante');
  const lookup = UrlFetchApp.fetch(
    'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(key),
    {method:'post', contentType:'application/json', payload:JSON.stringify({idToken:token}), muteHttpExceptions:true}
  );
  if (lookup.getResponseCode() !== 200) throw new Error('Session Firebase refusée');
  const user = JSON.parse(lookup.getContentText()).users?.[0];
  if (!user || user.emailVerified !== true || user.disabled === true ||
      typeof user.localId !== 'string' || !user.localId || user.localId.includes('/')) {
    throw new Error('Compte non autorisé');
  }
  const member = UrlFetchApp.fetch(
    'https://firestore.googleapis.com/v1/projects/ispagnac-famille/databases/(default)/documents/members/' + encodeURIComponent(user.localId),
    {headers:{Authorization:'Bearer '+token}, muteHttpExceptions:true}
  );
  if (member.getResponseCode() !== 200 ||
      JSON.parse(member.getContentText()).fields?.active?.booleanValue !== true) {
    throw new Error('Accès familial refusé');
  }
  return {uid:user.localId};
}
function testFamilyAuthorization(token) {
  checkFamilyToken_(token);
  return {authorized:true};
}
function testRejectMissingToken() {
  let rejected=false;
  try { checkFamilyToken_(''); } catch(e) { rejected=true; }
  if (!rejected) throw new Error('Test de refus échoué');
  Logger.log('SUCCES : session absente refusée');
}
