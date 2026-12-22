import ProducerRegistrationPage from '@/components/ProducerRegistrationPage';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}) { return <ProducerRegistrationPage language="pt" result={(await searchParams).result}/>; }
