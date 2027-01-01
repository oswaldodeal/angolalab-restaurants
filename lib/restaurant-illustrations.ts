export const restaurantIllustrations = [
 {id:'mucua-juice',category:'drinks',pt:'Sumo de múcua',en:'Baobab juice'},
 {id:'passionfruit-juice',category:'drinks',pt:'Sumo de maracujá',en:'Passion fruit juice'},
 {id:'tamarind-juice',category:'drinks',pt:'Sumo de tamarindo',en:'Tamarind juice'},
 {id:'pineapple-juice',category:'drinks',pt:'Sumo de ananás',en:'Pineapple juice'},
 {id:'mucua-icecream',category:'desserts',pt:'Gelado de múcua',en:'Baobab ice cream'},
 {id:'mango-icecream',category:'desserts',pt:'Gelado de manga',en:'Mango ice cream'},
 {id:'grilled-tilapia-salad',category:'mains',pt:'Tilápia grelhada com salada',en:'Grilled tilapia with salad'},
 {id:'grilled-horse-mackerel-salad',category:'mains',pt:'Carapau grelhado com salada',en:'Grilled horse mackerel with salad'},
 {id:'grilled-grouper-salad',category:'mains',pt:'Garoupa grelhada com salada',en:'Grilled grouper with salad'},
 {id:'grilled-salmon-salad',category:'mains',pt:'Salmão grelhado com salada',en:'Grilled salmon with salad'},
] as const;
export function restaurantIllustration(id:unknown,category?:string|null){
 return restaurantIllustrations.find(item=>item.id===id&&(!category||item.category===category));
}
export function restaurantIllustrationPath(id:unknown,category?:string|null){
 const item=restaurantIllustration(id,category);return item?'/gallery/restaurant/'+item.id+'.jpg':null;
}

// Only curated, category-specific title matches are eligible for automatic discovery artwork.
const aliases:Record<string,readonly string[]>={
 'mucua-juice':['muçua juice','múcua juice','suco de múcua'],
 'passionfruit-juice':['passionfruit juice','suco de maracujá'],
 'tamarind-juice':['suco de tamarindo'],
 'pineapple-juice':['sumo de abacaxi','suco de abacaxi','suco de ananás'],
 'mucua-icecream':['gelado de muçua','sorvete de múcua','múcua ice cream','baobab ice-cream'],
 'mango-icecream':['sorvete de manga','mango ice-cream'],
};
const normalizedTitle=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-–—_]+/g,' ').replace(/\s+/g,' ').trim();

/** MeAcha presentation only. Nothing is saved to the restaurant's menu. */
export function menuDiscoveryImage(item:{name:string;nameEn?:string|null;category:string;photo?:string|null;illustrationId?:string|null},restaurantCover?:string|null){
 if(item.photo)return {image:item.photo,restaurantImage:false,menuIllustration:Boolean(item.illustrationId)};
 const titles=[item.name,item.nameEn].filter((name):name is string=>typeof name==='string'&&name.trim()!=='').map(normalizedTitle);
 const matches=restaurantIllustrations.filter(illustration=>illustration.category===item.category&&[illustration.pt,illustration.en,...(aliases[illustration.id]??[])].map(normalizedTitle).some(name=>titles.includes(name)));
 const image=matches.length===1?restaurantIllustrationPath(matches[0].id,item.category):null;
 return image?{image,restaurantImage:false,menuIllustration:true}:{image:restaurantCover??null,restaurantImage:Boolean(restaurantCover),menuIllustration:false};
}
