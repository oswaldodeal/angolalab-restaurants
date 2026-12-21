import BankInstitutionProfile from '@/components/BankInstitutionProfile';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{id:string}>}){return <BankInstitutionProfile id={(await params).id} language="pt"/>;}
