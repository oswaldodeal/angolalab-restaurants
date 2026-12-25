import TalentMessagesPage,{type MessagesQuery} from '@/components/TalentMessagesPage';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<MessagesQuery>}){return <TalentMessagesPage language="pt" query={await searchParams}/>;}
