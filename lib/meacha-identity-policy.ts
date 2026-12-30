export type MeAchaBusinessKind='restaurant'|'travel'|'accommodation'|'bank'|'industry';
export type MeAchaBusinessChoice={key:string;id:string;kind:MeAchaBusinessKind;name:string};
export type MeAchaIdentity={name:string;photo:string;business:boolean};
export const identityCookie='meacha_active_profile';
export type ProfilePreference={userId:string;key:string};
export function decodeProfilePreference(raw:unknown):ProfilePreference|null{
 if(typeof raw!=='string'||raw.length>1024)return null;
 try{const value=JSON.parse(raw);return typeof value?.userId==='string'&&typeof value?.key==='string'?{userId:value.userId,key:value.key}:null;}catch{return null;}
}
export function maySelectProfile(key:unknown,businesses:MeAchaBusinessChoice[]|null):key is string{
 return key==='personal'||(typeof key==='string'&&Boolean(businesses?.some(b=>b.key===key)));
}
// A missing preference preserves the existing single-business default. An invalid or revoked
// selection falls back to personal, never another business. The cookie cannot grant ownership.
export function activeProfileKey(userId:string,preference:ProfilePreference|null,businesses:MeAchaBusinessChoice[]|null):string{
 if(preference?.userId===userId)return maySelectProfile(preference.key,businesses)?preference.key:'personal';
 return businesses?.length===1?businesses[0].key:'personal';
}
