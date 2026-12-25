import Image from 'next/image';

/** Shared on-screen mark for AngolaLab-generated illustrations only. */
export default function AngolaLabIllustrationMark(){
 return <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 z-[1] flex h-9 w-9 items-center justify-center rounded-full bg-[#21252d]/90 shadow-md sm:h-11 sm:w-11"><Image src="/angolalab-icon-gold3.png" alt="" width={44} height={44} className="h-full w-full rounded-full object-contain" /></span>;
}
