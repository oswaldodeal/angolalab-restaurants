import AngolaLabImageGallery from '@/components/AngolaLabImageGallery';
export const metadata={title:'IA Galeria da AngolaLab',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{category?:string;from?:string|string[]}>}){return <AngolaLabImageGallery language="pt" category={(await searchParams).category} fromMeAcha={(await searchParams).from==='meacha'}/>;}
