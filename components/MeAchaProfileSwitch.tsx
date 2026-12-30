import {readMeAchaProfile} from '@/lib/meacha-identity';
import MeAchaProfileSelector from '@/components/MeAchaProfileSelector';
export default async function MeAchaProfileSwitch({userId,language}:{userId:string;language:'pt'|'en'}){
 const profile=await readMeAchaProfile(userId);
 return <MeAchaProfileSelector language={language} {...profile}/>;
}
