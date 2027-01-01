export type TalentLanguage='pt'|'en';
export const talentTypes={
 project:{pt:'Projecto',en:'Project'},
 research:{pt:'Investigação',en:'Research'},
 hobby:{pt:'Hobby / interesse',en:'Hobby / interest'},
 skill:{pt:'Competência',en:'Skill'},
} as const;
export const talentStages={
 idea:{pt:'Ideia',en:'Idea'},
 ongoing:{pt:'Em desenvolvimento',en:'In development'},
 completed:{pt:'Concluído (declarado pelo autor)',en:'Completed (author-declared)'},
} as const;
export const talentPath=(lang:TalentLanguage)=>lang==='pt'?'/pt/profissionais/projectos':'/en/professionals/projects';
export const talentId=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
export const talentType=(v:unknown):v is keyof typeof talentTypes=>typeof v==='string'&&Object.hasOwn(talentTypes,v);
export const talentStage=(v:unknown):v is keyof typeof talentStages=>typeof v==='string'&&Object.hasOwn(talentStages,v);

export const talentCollaborationFilters={open:{pt:'Abertos a colaboração',en:'Open to collaboration'},available:{pt:'Disponíveis para trabalhar',en:'Available for work'},employment:{pt:'Emprego',en:'Employment'},university:{pt:'Universidades',en:'Universities'},research:{pt:'Investigação',en:'Research'},general:{pt:'Colaboração geral',en:'General collaboration'}} as const;
export type TalentCollaborationFilter=keyof typeof talentCollaborationFilters;
export const talentCollaborationFilter=(value:unknown):value is TalentCollaborationFilter=>typeof value==='string'&&Object.hasOwn(talentCollaborationFilters,value);

export const talentWorkAvailabilityLabel={pt:'Disponível para trabalhar',en:'Available for work'} as const;
