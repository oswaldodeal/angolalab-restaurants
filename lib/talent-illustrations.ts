import type { TalentLanguage } from './talent-project-fields';
export const illustrationCategories={
 "technology": {
  "pt": "Tecnologia",
  "en": "Technology"
 },
 "research": {
  "pt": "Investigação",
  "en": "Research"
 },
 "education": {
  "pt": "Educação",
  "en": "Education"
 },
 "agriculture": {
  "pt": "Agricultura",
  "en": "Agriculture"
 },
 "tourism": {
  "pt": "Turismo",
  "en": "Tourism"
 },
 "business": {
  "pt": "Negócios",
  "en": "Business"
 },
 "hobbies": {
  "pt": "Hobbies e criatividade",
  "en": "Hobbies and creativity"
 },
 "fisheries": {"pt":"Pescas e aquicultura","en":"Fisheries & aquaculture"},
 "poultry": {"pt":"Avicultura","en":"Poultry"},
 "livestock": {"pt":"Pecuária","en":"Livestock"},
 "property": {"pt":"Imóveis","en":"Property"},
 "construction": {"pt":"Construção e Engenharia","en":"Construction & Engineering"},
 "mobility": {"pt":"Mobilidade e Transportes","en":"Mobility & Transport"},
 "manufacturing": {"pt":"Indústria e Fabrico","en":"Industry & Manufacturing"}
} as const;
export const talentIllustrations=[
 {
  "id": "technology",
  "category": "technology",
  "pt": "Tecnologia e engenharia",
  "en": "Technology and engineering"
 },
 {
  "id": "drones-technology",
  "category": "technology",
  "pt": "Drones e Tecnologia",
  "en": "Drones and Technology"
 },
 {
  "id": "research",
  "category": "research",
  "pt": "Investigação académica",
  "en": "Academic research"
 },
 {
  "id": "teamwork",
  "category": "education",
  "pt": "Trabalho em equipa",
  "en": "Teamwork"
 },
 {
  "id": "agriculture",
  "category": "agriculture",
  "pt": "Agricultura e inovação",
  "en": "Agriculture and innovation"
 },
 {
  "id": "agricultural-irrigation",
  "category": "agriculture",
  "pt": "Irrigação Agrícola em Angola",
  "en": "Agricultural Irrigation in Angola"
 },
 {
  "id": "smart-agriculture",
  "category": "agriculture",
  "pt": "Agricultura Inteligente em Angola",
  "en": "Smart Agriculture in Angola"
 },
 {
  "id": "tourism",
  "category": "tourism",
  "pt": "Turismo e hospitalidade",
  "en": "Tourism and hospitality"
 },
 {
  "id": "business",
  "category": "business",
  "pt": "Comércio e empreendedorismo",
  "en": "Commerce and entrepreneurship"
 },
 {
  "id": "education",
  "category": "education",
  "pt": "Sala de aprendizagem",
  "en": "Learning studio"
 },
 {
  "id": "hobbies",
  "category": "hobbies",
  "pt": "Arte e interesses criativos",
  "en": "Art and creative interests"
 },
{
 "id": "computer-network",
 "category": "technology",
 "pt": "Redes de computadores",
 "en": "Computer networking"
},
{
 "id": "food-processor",
 "category": "agriculture",
 "pt": "Processador de alimentos",
 "en": "Food processor"
},
{
 "id": "fishery",
 "category": "fisheries",
 "pt": "Pesca marítima",
 "en": "Marine fisheries"
},
{
 "id": "aquaculture",
 "category": "fisheries",
 "pt": "Aquicultura · criação de peixe",
 "en": "Aquaculture · fish farming"
},
{
 "id": "poultry",
 "category": "poultry",
 "pt": "Avicultura",
 "en": "Poultry farming"
},
{
 "id": "livestock",
 "category": "livestock",
 "pt": "Pecuária",
 "en": "Livestock farming"
},
{
 "id": "meat-processor",
 "category": "livestock",
 "pt": "Processamento de carne",
 "en": "Meat processing"
},
{
 "id": "milk",
 "category": "livestock",
 "pt": "Produção de leite",
 "en": "Milk production"
},
{
 "id": "cheese",
 "category": "livestock",
 "pt": "Produção de queijo",
 "en": "Cheese production"
},
{
 "id": "family-housing",
 "category": "property",
 "pt": "Habitação acessível para famílias",
 "en": "Affordable family housing"
},
{
 "id": "student-housing",
 "category": "property",
 "pt": "Alojamento acessível para estudantes",
 "en": "Affordable student accommodation"
},
{
 "id": "structural-steel",
 "category": "construction",
 "pt": "Projectos de estruturas metálicas",
 "en": "Structural steel projects"
},
{
 "id": "lift-systems",
 "category": "construction",
 "pt": "Sistemas de elevadores",
 "en": "Lift systems"
},
{
 "id": "electric-motorbike",
 "category": "mobility",
 "pt": "Motociclo eléctrico",
 "en": "Electric motorbike"
},
{
 "id": "robotics",
 "category": "technology",
 "pt": "Robótica e automação",
 "en": "Robotics and automation"
},
{
 "id": "ceramics",
 "category": "manufacturing",
 "pt": "Fabrico de cerâmica",
 "en": "Ceramics production"
},
{
 "id": "woodworking",
 "category": "manufacturing",
 "pt": "Carpintaria e transformação de madeira",
 "en": "Carpentry and woodworking"
},
{
 "id": "charcoal",
 "category": "manufacturing",
 "pt": "Carvão vegetal",
 "en": "Wood charcoal"
},
{
 "id": "hotel-building",
 "category": "tourism",
 "pt": "Edifício hoteleiro",
 "en": "Hotel building"
},
{
 "id": "market-intelligence",
 "category": "research",
 "pt": "Economia e Inteligência dos Mercados",
 "en": "Economics & Market Intelligence"
},
{
 "id": "coffee-uige",
 "category": "agriculture",
 "pt": "Café do Uíge · Produção e exportação",
 "en": "Uíge coffee · Production and export"
},
{
 "id": "orange-product",
 "category": "agriculture",
 "pt": "Laranja",
 "en": "Orange"
},
{
 "id": "banana-product",
 "category": "agriculture",
 "pt": "Banana",
 "en": "Banana"
}
] as const;
export const galleryPath=(language:TalentLanguage)=>language==='pt'?'/pt/ia/galeria':'/en/ai/gallery';
export const illustrationId=(v:unknown):v is typeof talentIllustrations[number]['id']=>typeof v==='string'&&talentIllustrations.some(item=>item.id===v);
export const illustrationCategory=(v:unknown):v is keyof typeof illustrationCategories=>typeof v==='string'&&Object.hasOwn(illustrationCategories,v);

// Refresh revised illustrations without invalidating unrelated gallery images.
export const illustrationImagePath=(id:string)=>'/api/talent/illustrations/'+encodeURIComponent(id)+'?v='+(id==='agricultural-irrigation'?'5':'2');
