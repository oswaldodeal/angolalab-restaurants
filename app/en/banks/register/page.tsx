import BankRegistrationPage from '@/components/BankRegistrationPage';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{result?:string;serviceResult?:string}>}){return <BankRegistrationPage language="en" result={(await searchParams).result} serviceResult={(await searchParams).serviceResult}/>;}
