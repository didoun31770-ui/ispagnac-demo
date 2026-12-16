// Only an authenticated, authorized member whose loaded profile is incomplete enters onboarding.
export function requiresFamilyProfile(own,palette){
 return !own?.firstName?.trim()||!Object.hasOwn(palette,own.color);
}
export function updateProfilePrompt({dialog,link,required}){
 link.textContent=required?"Créer mon profil familial":"Modifier mon profil familial";
 if(required){if(!dialog.open)dialog.showModal();}
 else if(dialog.open)dialog.close();
}
export function bindProfilePrompt(dialog){
 dialog.addEventListener("cancel",event=>event.preventDefault());
}
