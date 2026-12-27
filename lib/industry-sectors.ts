export type IndustryLanguage = 'pt' | 'en';

export const industrySectors = [
  { id: 'agriculture', slug: { pt: 'agricultura', en: 'agriculture' }, title: { pt: 'Agricultura', en: 'Agriculture' }, examples: { pt: 'Laranjas, mandioca, milho, legumes e outros produtos agrícolas.', en: 'Oranges, cassava, maize, vegetables and other agricultural products.' } },
  { id: 'fisheries', slug: { pt: 'pescas', en: 'fisheries' }, title: { pt: 'Pescas', en: 'Fisheries' }, examples: { pt: 'Peixe fresco, congelado e outros produtos da pesca.', en: 'Fresh fish, frozen fish and other fishery products.' } },
  { id: 'poultry', slug: { pt: 'avicultura', en: 'poultry' }, title: { pt: 'Avicultura', en: 'Poultry Farming' }, examples: { pt: 'Ovos, frangos e outros produtos avícolas.', en: 'Eggs, chickens and other poultry products.' } },
  { id: 'livestock', slug: { pt: 'pecuaria', en: 'livestock' }, title: { pt: 'Pecuária', en: 'Livestock Farming' }, examples: { pt: 'Bovinos, caprinos, ovinos e outros produtos pecuários.', en: 'Cattle, goats, sheep and other livestock products.' } },
] as const;

export type IndustrySector = (typeof industrySectors)[number];

export function industryPath(language: IndustryLanguage, sector?: IndustrySector) {
  const root = language === 'pt' ? '/pt/industria' : '/en/industry-connection';
  return sector ? root + '/' + sector.slug[language] : root;
}

export function industrySectorForSlug(language: IndustryLanguage, slug: string) {
  return industrySectors.find(sector => sector.slug[language] === slug);
}

export function industryRegistrationPath(language: IndustryLanguage) {
  return industryPath(language) + (language === 'pt' ? '/registar' : '/register');
}

export function industryGroupPath(language:IndustryLanguage,sector:IndustrySector,product:string,province:string) {
  const params=new URLSearchParams({product,province});
  return industryPath(language,sector)+'?'+params.toString();
}
