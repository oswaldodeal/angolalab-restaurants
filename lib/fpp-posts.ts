export const fppPostTypes = {
  idea: { en: 'Business idea', pt: 'Ideia de negócio' },
  question: { en: 'Question', pt: 'Pergunta' },
  project: { en: 'Project', pt: 'Projecto' },
  note: { en: 'Note', pt: 'Aviso' },
  literature: { en: 'Books & literature', pt: 'Livros e literatura' },
  finance: { en: 'Finance', pt: 'Finanças' },
  travel: { en: 'Travel', pt: 'Viagens' },
  transportation: { en: 'Transportation', pt: 'Transportes' },
  technology: { en: 'Technology', pt: 'Tecnologia' },
  health: { en: 'Health', pt: 'Saúde' },
  wholesale: { en: 'Wholesale', pt: 'Comércio grossista' },
  food: { en: 'Food', pt: 'Alimentação' },
  drinks: { en: 'Drinks', pt: 'Bebidas' },
  promotion: { en: 'Promotion', pt: 'Promoção' },
} as const;

export type FppPostType = keyof typeof fppPostTypes;

export const fppPostStatusLabels = {
  pending: { en: 'Awaiting review', pt: 'A aguardar análise' },
  published: { en: 'Published', pt: 'Publicado' },
  declined: { en: 'Declined', pt: 'Recusado' },
  removed: { en: 'Removed', pt: 'Removido' },
} as const;

export type FppPostStatus = keyof typeof fppPostStatusLabels;

export function isFppPostType(value: unknown): value is FppPostType {
  return typeof value === 'string' && Object.hasOwn(fppPostTypes, value);
}
