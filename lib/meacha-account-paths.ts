export type AccountView='profile'|'switch';
export const accountView=(value:unknown):AccountView|undefined=>value==='profile'||value==='switch'?value:undefined;
export function meachaAccountPath(language:'pt'|'en',view?:AccountView){
 return (language==='pt'?'/pt/conta':'/en/account')+(view?'?view='+view:'');
}
