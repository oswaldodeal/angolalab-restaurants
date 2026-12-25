import type {TalentLanguage} from './talent-project-fields';
export const collaborationReasons={
 employment:{pt:'Emprego',en:'Employment'},university:{pt:'Colaboração universitária',en:'University collaboration'},research:{pt:'Investigação',en:'Research collaboration'},business:{pt:'Parceria empresarial',en:'Business partnership'},general:{pt:'Pedido de informação',en:'Project enquiry'}
} as const;
export const collaborationReason=(v:unknown):v is keyof typeof collaborationReasons=>typeof v==='string'&&Object.hasOwn(collaborationReasons,v);
export const collaborationInboxPath=(lang:TalentLanguage)=>lang==='pt'?'/pt/conta/colaboracoes':'/en/account/collaborations';
