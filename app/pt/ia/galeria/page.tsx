import AngolaLabImageGallery from '@/components/AngolaLabImageGallery';
export const metadata={title:'AngolaLab IA · Galeria de imagens',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{category?:string}>}){return <AngolaLabImageGallery language="pt" category={(await searchParams).category}/>;}
