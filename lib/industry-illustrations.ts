import { talentIllustrations } from '@/lib/talent-illustrations';
import { industrySectors } from '@/lib/industry-sectors';
/** The shared gallery is the sole source; limit producer choices to their own sector. */
export const industryIllustrations=talentIllustrations.filter(item=>industrySectors.some(sector=>sector.id===item.category));
export const industryIllustration=(id:unknown)=>typeof id==='string'?industryIllustrations.find(item=>item.id===id):undefined;
