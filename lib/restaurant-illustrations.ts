export const restaurantIllustrations = [
 {id:'mucua-juice',category:'drinks',pt:'Sumo de múcua',en:'Baobab juice'},
 {id:'passionfruit-juice',category:'drinks',pt:'Sumo de maracujá',en:'Passion fruit juice'},
 {id:'tamarind-juice',category:'drinks',pt:'Sumo de tamarindo',en:'Tamarind juice'},
 {id:'pineapple-juice',category:'drinks',pt:'Sumo de ananás',en:'Pineapple juice'},
 {id:'mucua-icecream',category:'desserts',pt:'Gelado de múcua',en:'Baobab ice cream'},
 {id:'mango-icecream',category:'desserts',pt:'Gelado de manga',en:'Mango ice cream'},
] as const;
export function restaurantIllustration(id:unknown,category?:string|null){
 return restaurantIllustrations.find(item=>item.id===id&&(!category||item.category===category));
}
export function restaurantIllustrationPath(id:unknown,category?:string|null){
 const item=restaurantIllustration(id,category);return item?'/gallery/restaurant/'+item.id+'.jpg':null;
}
