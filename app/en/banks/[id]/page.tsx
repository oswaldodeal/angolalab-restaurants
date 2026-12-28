import BankPublicProfile from '@/components/BankPublicProfile';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{id:string}>}){return <BankPublicProfile language="en" id={(await params).id}/>;}
