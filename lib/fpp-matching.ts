// Conservative bilingual pilot rules; suggestions are not verified transactions.
export function matchPostIntent(title: string, body: string) {
  const text = (title + ' ' + body).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const wholesale = /\b(por grosso|grossista|wholesale|atacado)\b/.test(text);
  const meat = /\b(carne|carnes|meat|beef|pork|frango|chicken)\b/.test(text);
  const supply = /\b(fornecemos|vendemos|distribuimos|we supply|we sell|we distribute|fornecedor de|supplier of)\b/.test(text);
  const demand = /\b(procuro|procuramos|preciso|precisamos|comprar|looking for|need|seeking|where can i)\b/.test(text);
  if (/\b(nao|not|never|scam|fraude)\b/.test(text)) return null;
  if (demand && /\b(bilhete|bilhetes|voo|voos|flight|flights|ticket|tickets|passagem|passagens)\b/.test(text) && /\b(para|ate|to|bound for)\b/.test(text)) return 'travel-offers' as const;
  if (wholesale && meat && supply && !demand) return 'wholesale-food' as const;
  if (!wholesale && demand && /\b(refeicao|almoco|jantar|meal|lunch|dinner|restaurant|restaurante)\b/.test(text) && /\b(barato|barata|economico|economica|promocao|desconto|affordable|cheap|discount|offer)\b/.test(text)) return 'offers' as const;
  return null;
}
