import 'server-only';
import {readMeAchaProfile} from '@/lib/meacha-identity';
import type {MeAchaBusinessChoice} from '@/lib/meacha-identity-policy';

type Selection={activeKey:string;businesses:MeAchaBusinessChoice[]|null};
type RelationshipIdentity={key:string;route:string;name:string;owners:(string|null)[]};

// Never substitute another profile when the active identity has not published a
// Community profile. The registry and ownership checks are server-side.
export function communityIdentityKey(userId:string,selection:Selection):string|null{
 if(selection.businesses===null)return null;
 if(selection.activeKey==='personal')return 'person:'+userId;
 return selection.businesses.some(b=>b.key===selection.activeKey)?selection.activeKey:null;
}
export async function activeCommunityIdentity<T extends RelationshipIdentity>(userId:string,profiles:T[],selection?:Selection):Promise<T|undefined>{
 const key=communityIdentityKey(userId,selection??await readMeAchaProfile(userId));
 return key?profiles.find(p=>p.key===key&&p.owners.includes(userId)):undefined;
}
