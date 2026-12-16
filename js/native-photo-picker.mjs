// Native acquisition: call open synchronously from a source button, never upload here.
export function createNativePhotoPicker({host,current,onError=()=>{},onCancel=()=>{}}){
 let pending=null;
 function cancel(){
  const input=pending;if(!input)return;pending=null;input.onchange=null;input.remove();
 }
 function open({camera=false,multiple=true,onFiles}){
  if(!current())return;cancel();
  const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';input.multiple=!camera&&multiple;input.hidden=true;
  if(camera)input.setAttribute('capture','environment');
  pending=input;
  input.addEventListener('cancel',()=>{if(pending===input){cancel();if(current())onCancel()}});
  input.onchange=()=>{
   if(pending!==input)return;
   const alive=current()&&input.isConnected,files=Array.from(input.files||[]);
   cancel();if(alive){if(files.length)onFiles(camera||!multiple?files.slice(0,1):files);else onCancel()}
  };
  host.append(input);
  try{input.click()}catch{cancel();if(current())onError()}
 }
 return {open,cancel,get pending(){return pending!==null}};
}
