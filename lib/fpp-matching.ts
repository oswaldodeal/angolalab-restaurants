// Conservative bilingual pilot rules; suggestions are not verified transactions.
export const bankingProducts = [
  {id:'credit-card',topic:'cards',category:'finance',pt:'Cartão de crédito',en:'Credit card',pattern:/\b(cartao de credito|cartoes de credito|credit cards?)\b/},
  {id:'debit-card',topic:'cards',category:'finance',pt:'Cartão de débito',en:'Debit card',pattern:/\b(cartao de debito|cartoes de debito|debit cards?)\b/},
  {id:'prepaid-card',topic:'cards',category:'finance',pt:'Cartão pré-pago',en:'Prepaid card',pattern:/\b(cartao pre[- ]?pago|cartoes pre[- ]?pagos|pre[- ]?paid cards?)\b/},
  {id:'bank-account',topic:'accounts',category:'finance',pt:'Conta bancária',en:'Bank account',pattern:/\b(contas? bancarias?(?! empresaria(?:l|is)| comerciais?| de poupanca)|(?<!business )(?<!corporate )bank accounts?)\b/},
  {id:'bank-loan',topic:'credit',category:'finance',pt:'Crédito e financiamento bancário',en:'Bank credit and financing',pattern:/\b(credito bancario|emprestimos? bancarios?|financiamento bancario|credito habitacional|credito automovel|credito pessoal|bank loans?|bank credit|bank financing|personal loans?|mortgages?)\b/},
  {id:'bank-transfer',topic:'payments',category:'finance',pt:'Transferências bancárias',en:'Bank transfers',pattern:/\b(transferencias? bancarias?|bank transfers?|wire transfers?)\b/},
  {id:'bank-payment',topic:'payments',category:'finance',pt:'Pagamentos bancários',en:'Bank payments',pattern:/\b(pagamentos? bancarios?|bank payments?)\b/},
  {id:'savings-account',topic:'savings',category:'finance',pt:'Conta poupança',en:'Savings account',pattern:/\b(contas?(?: de| bancarias? de)? poupanca|savings accounts?)\b/},
  {id:'business-banking',topic:'business',category:'finance',pt:'Serviços bancários empresariais',en:'Business banking',pattern:/\b(servicos bancarios empresariais|contas?(?: bancarias?)? empresaria(?:l|is)|contas?(?: bancarias?)? comerciais?|business banking|corporate banking|business bank accounts?|corporate bank accounts?)\b/},
] as const;
export const bankingRequest = /\b(qual banco|qual o banco|quais bancos|que banco|em que banco|onde (?:posso|podemos|conseguir|obter|abrir|fazer)|como (?:posso|podemos|conseguir|obter|abrir|fazer)|procuro|procuramos|preciso|precisamos|gostaria de|which banks?|where can i|how (?:can|do) i|looking for|need|seeking|want to (?:get|open|apply))\b/;
export function matchBankingTopic(title:string,body:string){
  const text=(title+' '+body).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if (!bankingRequest.test(text)||/\b(nao|not|never|scam|fraude|vendemos|fornecemos|we sell|we supply|distribuimos|we distribute|oferecemos|we offer)\b/.test(text)) return null;
  const products=bankingProducts.filter(p=>p.pattern.test(text));
  if(products.length===1) return products[0].topic;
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
