import TalentCollaborationInbox from '@/components/TalentCollaborationInbox';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}){return <TalentCollaborationInbox language="en" result={(await searchParams).result}/>;}
