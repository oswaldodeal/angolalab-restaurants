export const businessInterests = [
  { id: 'wholesale-food', pt: 'Alimentos por grosso', en: 'Wholesale food' },
  { id: 'food-producers', pt: 'Produtores de alimentos', en: 'Food producers' },
  { id: 'drinks', pt: 'Fornecedores de bebidas', en: 'Drinks suppliers' },
  { id: 'furniture-decor', pt: 'Mobiliário e decoração', en: 'Furniture and décor' },
] as const;

export type BusinessInterest = typeof businessInterests[number]['id'];

export function isBusinessInterest(value: unknown): value is BusinessInterest {
  return businessInterests.some(interest => interest.id === value);
}
