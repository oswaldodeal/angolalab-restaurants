// Conservative bilingual pilot rules; suggestions are not verified transactions.
export const bankingProducts = [
  {id:'credit-card',category:'finance',pt:'Cartão de crédito',en:'Credit card',pattern:/\b(cartao de credito|cartoes de credito|credit cards?)\b/},
  {id:'debit-card',category:'finance',pt:'Cartão de débito',en:'Debit card',pattern:/\b(cartao de debito|cartoes de debito|debit cards?)\b/},
  {id:'prepaid-card',category:'finance',pt:'Cartão pré-pago',en:'Prepaid card',pattern:/\b(cartao pre[- ]?pago|cartoes pre[- ]?pagos|pre[- ]?paid cards?)\b/},
  {id:'bank-account',category:'finance',pt:'Conta bancária',en:'Bank account',pattern:/\b(contas? bancarias?|bank accounts?)\b/},
] as const;
export const bankingRequest = /\b(qual banco|quais bancos|em que banco|onde (?:posso|podemos|conseguir|obter|abrir)|como (?:posso|podemos|conseguir|obter|abrir)|procuro|procuramos|preciso|precisamos|gostaria de|which banks?|where can i|how (?:can|do) i|looking for|need|seeking|want to (?:get|open|apply))\b/;
export function matchBankingTopic(title:string,body:string){
  const text=(title+' '+body).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if (!bankingRequest.test(text)||/\b(nao|not|never|scam|fraude|vendemos|fornecemos|we sell|we supply|oferecemos|we offer)\b/.test(text)) return null;
  const products=bankingProducts.filter(p=>p.pattern.test(text));
  if(products.length===1) return products[0].id==='bank-account'?'accounts' as const:'cards' as const;
  if(products.length>1) return null;
  if(/\b(credito bancario|emprestimos? bancarios?|bank loans?|bank credit)\b/.test(text)) return 'credit' as const;
  return null;
}
export function matchPostIntent(title: string, body: string) {
  const text = (title + ' ' + body).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const wholesale = /\b(por grosso|grossista|wholesale|atacado)\b/.test(text);
  const meat = /\b(carne|carnes|meat|beef|pork|frango|chicken)\b/.test(text);
  const supply = /\b(fornecemos|vendemos|distribuimos|we supply|we sell|we distribute|fornecedor de|supplier of)\b/.test(text);
  const demand = /\b(procuro|procuramos|preciso|precisamos|comprar|looking for|need|seeking|where can i)\b/.test(text);
  if (/\b(nao|not|never|scam|fraude)\b/.test(text)) return null;
  if (matchBankingTopic(title, body)) return 'banking-research' as const;
  if (demand && /\b(bilhete|bilhetes|voo|voos|flight|flights|ticket|tickets|passagem|passagens)\b/.test(text) && /\b(para|ate|to|bound for)\b/.test(text)) return 'travel-offers' as const;
  if (wholesale && meat && supply && !demand) return 'wholesale-food' as const;
  if (!wholesale && demand && /\b(refeicao|almoco|jantar|meal|lunch|dinner|restaurant|restaurante)\b/.test(text) && /\b(barato|barata|economico|economica|promocao|desconto|affordable|cheap|discount|offer)\b/.test(text)) return 'offers' as const;
  return null;
}
