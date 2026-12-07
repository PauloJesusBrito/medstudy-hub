/** MedStudy Hub: contracts and dependency-free repository. No patient data. */
namespace MSHCore {
  export type Difficulty = 'Fácil' | 'Médio' | 'Difícil' | 'Avançado';
  export interface Reference { title: string; url: string }
  export interface Editorial { level: Difficulty; stem: string; options: string[]; answer: number; why: string[]; key: string; ref: string; url: string; checkedOn?: string; format?: 'clinical-vignette' }
  export interface Question { id: string; stem: string; options: string[]; answer: number; explanation: string; difficulty: Difficulty; review: 'legacy' | 'editorial'; editorial: Editorial | null }
  export interface ClinicalCase {
    title: string;
    presentation: string;
    question: string;
    options: string[];
    answer: number;
    explanation: string;
    reference?: Reference;
  }
  export interface Topic { schemaVersion: 1; id: string; legacyIndex: number | null; area: string; specialty: string; title: string; subtitle: string; summary: string[][] | null; sections: { title: string; html: string }[]; drugs: string[][]; notes: string; references: Reference[]; case: ClinicalCase | null; additionalCases?: ClinicalCase[]; flashcards: {id:string;question:string;answer:string}[]; questions: Question[]; provenance: Record<string, unknown> }
  export interface Bundle { topics: Topic[]; areas: string[][]; evidenceUpdates: string[][] }
  export function editorialCounts(records: readonly Pick<Topic, 'provenance'>[]) {
    let consulted = 0;
    let pending = 0;
    let reviewed = 0;
    for (const { provenance } of records) {
      if (provenance.acervoConsultado === true) consulted++;
      if (provenance.reviewStatus === 'independent-review-pending') pending++;
      if (provenance.reviewStatus === 'independently-reviewed') reviewed++;
    }
    return { total: records.length, consulted, withoutConsultation: records.length - consulted, pending, reviewed };
  }
  export const difficulties: Difficulty[] = ['Fácil','Médio','Difícil','Avançado'];
  export function toLegacy(bundle: Bundle) {
    const records=bundle.topics;
    const editorial31: Record<string,Editorial>={};
    records.forEach((t,i)=>t.questions.forEach((q,j)=>{if(q.editorial) editorial31[`${i}_${j}`]=q.editorial}));
    return { topicRecords: records, topics: records.map(t=>[t.title,t.subtitle,t.summary,t.questions.map(q=>[q.stem,q.options[q.answer],q.options,q.explanation])]), chapters: records.map(t=>({sections:t.sections.map(s=>[s.title,s.html]),drugs:t.drugs,notes:t.notes})), refs: records.map(t=>t.references.map(r=>[r.title,r.url])), caseLibrary: records.map(t=>t.case), flashcardDecks: records.map(t=>t.flashcards.map(f=>[f.question,f.answer])), evidenceUpdates:bundle.evidenceUpdates,areaCatalog:bundle.areas,editorial31,levelsByIndex:records.map(t=>t.questions.map(q=>q.difficulty)),metadataByIndex:records.map(t=>({area:t.area,spec:t.specialty}))};
  }
  type RotationState = { seen: string[]; recent: string[] };
  type RotationStorage = Pick<Storage, 'getItem' | 'setItem'>;
  const rotationKey = 'msh_general_rotation_v1';
  const rotationLimit = 40;
  const memoryRotations = new Map<string, RotationState>();

  // An abandoned block still counts as drawn. Rotations track only stable IDs,
  // separate from actual responses, in-course bookmarks and v4 backups.
  export function drawQuestionRotation<T extends { id: string }>(
    pool: readonly T[], size: number, state?: RotationState, random: () => number = Math.random,
  ): { items: T[]; next: RotationState } {
    const byId = new Map(pool.map(item => [item.id, item]));
    const cap = Number.isFinite(size) ? Math.max(0, Math.min(Math.floor(size), byId.size)) : 0;
    const seen = new Set((state?.seen ?? []).filter(id => byId.has(id)));
    const recent = new Set(state?.recent ?? []);
    if (!cap) return { items: [], next: { seen: [...seen], recent: [...recent].filter(id => byId.has(id)) } };

    function shuffled(ids: string[]) {
      for (let i=ids.length-1; i>0; i--) {
        const j = Math.floor(random() * (i+1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      return ids;
    }

    const unseen = [...byId.keys()].filter(id => !seen.has(id));
    const prioritize = (ids: string[]) => [
      ...shuffled(ids.filter(id => !recent.has(id))),
      ...shuffled(ids.filter(id => recent.has(id))),
    ];
    const picked = prioritize(unseen).slice(0, cap);
    const take = cap - picked.length;
    let nextSeen: Set<string>;
    if (!take) nextSeen = new Set([...seen, ...picked]);
    else {
      // Exhaust the old cycle before drawing repeats. Never repeat a question
      // within a block, and prefer questions from earlier blocks on wrap.
      const used = new Set(picked);
      const eligible = [...byId.keys()].filter(id => !used.has(id));
      const nextCycle = prioritize(eligible).slice(0, take);
      picked.push(...nextCycle);
      nextSeen = new Set(nextCycle);
    }
    return { items: picked.map(id => byId.get(id)!), next: { seen: [...nextSeen], recent: picked } };
  }

  export function drawGeneralPractice<T extends { id: string }>(
    pool: readonly T[], size: number, scope: string, storage: RotationStorage, random: () => number = Math.random,
  ) {
    const rotations = new Map(memoryRotations);
    try {
      const packed = JSON.parse(storage.getItem(rotationKey) ?? 'null');
      if (Array.isArray(packed)) for (const entry of packed) {
        const [key, value] = Array.isArray(entry) ? entry : [];
        if (typeof key === 'string' && value && Array.isArray(value.seen) && Array.isArray(value.recent) &&
            value.seen.every((id: unknown) => typeof id === 'string') &&
            value.recent.every((id: unknown) => typeof id === 'string') && !rotations.has(key)) rotations.set(key, value);
      }
      // With blocked writes, the in-memory record for a scope takes priority
      // over its stale on-disk copy until storage becomes available again.
    } catch { /* In this tab the in-memory queue is still available. */ }
    const result = drawQuestionRotation(pool, size, rotations.get(scope), random);
    if (!result.items.length) return result.items;
    rotations.delete(scope);
    rotations.set(scope, result.next);
    const bounded = Array.from(rotations).slice(-rotationLimit);
    try {
      storage.setItem(rotationKey, JSON.stringify(bounded));
      memoryRotations.clear();
    } catch {
      memoryRotations.clear();
      for (const [key, value] of bounded) memoryRotations.set(key, value);
    }
    return result.items;
  }

  export interface StudyRun { source: 'web' | 'caderno'; ids: string[]; choices: { choice: number; correct: boolean }[] }
  export interface StudyAttempt { key: string; choice: number; correct: boolean; date?: string; mode?: string }
  export function recentPractice(attempts: StudyAttempt[]) {
    const history = attempts.filter(a => a.mode !== 'exam');
    const latest = history.reduce<StudyAttempt | undefined>((current, a) =>
      current && (current.date ?? '') > (a.date ?? '') ? current : a, undefined);
    if (!latest) return null;
    const [topic] = latest.key.split('_').map(Number);
    if (!Number.isInteger(topic)) return null;
    const lastChoices = new Map<string, boolean>();
    history.filter(a => a.key.startsWith(topic+'_')).sort((a,b)=>(a.date??'').localeCompare(b.date??''))
      .forEach(a=>lastChoices.set(a.key,a.correct));
    return { topic, latest, total: lastChoices.size, correct: [...lastChoices.values()].filter(Boolean).length };
  }
  const properties: Record<string, string> = {'cmA_quiz_v2':'quizState','cmA_read_v2':'readState','cmA_fav_v1':'favoriteState','cmA_notes_v1':'noteState','cmA_card_progress_v1':'cardProgress','cmA_exam_history_v1':'examHistory','cmA_topic_requests_v1':'topicRequests','msh_attempts_3':'attempts3','msh_flags_3':'flags3','msh_doubts':'doubts','msh_guesses':'guesses','msh_last_chapter':'lastChapter','msh_study_run':'studyRun'};
  const kinds: Record<string,string> = {'cmA_quiz_v2':'question','msh_flags_3':'question','msh_doubts':'question','msh_guesses':'question','cmA_read_v2':'topic','cmA_fav_v1':'topic','cmA_notes_v1':'topic','cmA_card_progress_v1':'card','msh_attempts_3':'attempts','msh_last_chapter':'last'};
  const oldOrder=[1,2,3,6,7,8,9,10,11];
  type Dict=Record<string,any>;
  const object=(x:any):x is Dict=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const clone=(x:any)=>JSON.parse(JSON.stringify(x));
  export type StudyIdentity = Pick<Topic, 'id' | 'legacyIndex'> & {
    questions: { id: string }[];
    flashcards: { id: string }[];
  };
  export function createStorage(storage: Pick<Storage,'getItem'|'setItem'>, records:StudyIdentity[]){
    const KEY='msh_v4_stable_state'; let state:Dict={}; let storageFailed=false;
    const read=(k:string)=>{try{return JSON.parse(storage.getItem(k)||'null')}catch{return null}};
    const persist=()=>{try{storage.setItem(KEY,JSON.stringify(state));storageFailed=false}catch{storageFailed=true}};
    const byLegacy=new Map(records.filter(r=>r.legacyIndex!==null).map(t=>[t.legacyIndex,t]));
    const stableMaps: Record<string,Map<string,string>>={topic:new Map(),question:new Map(),card:new Map()};
    records.forEach((t,i)=>{stableMaps.topic.set(t.id,`${i}`);t.questions.forEach((q,j)=>stableMaps.question.set(q.id,`${i}_${j}`));t.flashcards.forEach((f,j)=>stableMaps.card.set(f.id,`${i}_${j}`))});
    function toId(index:string,kind:string,legacy=false,pre12=false):string|undefined{
      const parts=String(index).split('_'); if(!/^\d+$/.test(parts[0]))return undefined;let i=Number(parts[0]);if(pre12)i=oldOrder[i]??-1;
      const t=legacy?byLegacy.get(i):records[i];if(!t)return undefined;
      if(kind==='topic'||kind==='last')return t.id;
      if(parts.length!==2||!/^\d+$/.test(parts[1]))return undefined;
      return kind==='card'?t.flashcards[Number(parts[1])]?.id:t.questions[Number(parts[1])]?.id;
    }
    const transform=(key:string,value:any,direction:'in'|'out',legacy=false,pre12=false):any=>{
      const kind=kinds[key];if(!kind)return clone(value??null);
      const convert=(v:string,k:string)=>direction==='in'?toId(v,k,legacy,pre12):stableMaps[k==='last'?'topic':k]?.get(v);
      if(kind==='last'){const v=convert(String(value),'last');return direction==='out'?(v===undefined?null:Number(v)):v??null}
      if(kind==='attempts'){return Array.isArray(value)?value.flatMap(a=>{if(!object(a))return [];const id=convert(String(a.key),'question');return id===undefined?[]:[{...a,key:id}]}):[]}
      if(!object(value))return {};
      const out:Dict=Object.create(null);for(const [k,v] of Object.entries(value)){const id=convert(k,kind);if(id!==undefined)out[id]=v}return out;
    };
    function validateStored(key:string,v:any){
      const response=(a:any)=>object(a)&&Number.isInteger(a.choice)&&a.choice>=0&&a.choice<4&&typeof a.correct==='boolean';
      const date=(d:any)=>typeof d==='string'&&!Number.isNaN(Date.parse(d));
      const finite=(n:any)=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
      if(key==='msh_study_run')return v===null || (object(v) && ['web','caderno'].includes(v.source) &&
        Array.isArray(v.ids) && v.ids.length>0 && v.ids.length<=1000 && new Set(v.ids).size===v.ids.length &&
        v.ids.every((id:any)=>typeof id==='string'&&stableMaps.question.has(id)) &&
        Array.isArray(v.choices) && v.choices.length<=v.ids.length && v.choices.every(response));
      if(key==='msh_attempts_3')return Array.isArray(v)&&v.every(a=>response(a)&&typeof a.key==='string'&&date(a.date)&&(a.seconds===null||finite(a.seconds))&&typeof a.mode==='string');
      if(key==='cmA_exam_history_v1')return Array.isArray(v)&&v.every(a=>object(a)&&date(a.date)&&finite(a.score)&&finite(a.total)&&a.score<=a.total);
      if(key==='cmA_topic_requests_v1')return Array.isArray(v)&&v.every(a=>object(a)&&typeof a.title==='string'&&typeof a.scope==='string'&&date(a.date));
      if(key==='msh_last_chapter')return typeof v==='string'||v===null;
      if(!object(v))return false;
      return Object.values(v).every(a=>key==='cmA_quiz_v2'?response(a):key==='cmA_notes_v1'?typeof a==='string':key==='cmA_card_progress_v1'?object(a)&&date(a.next)&&finite(a.interval):typeof a==='boolean');
    }
    function importLegacy(b:Dict,pre12=false){
      const next:Dict={};for(const [key,prop] of Object.entries(properties))if(b[prop]!==undefined){const value=transform(key,b[prop],'in',true,pre12);if(validateStored(key,value))next[key]=value}return next;
    }
    const saved=read(KEY);
    if(object(saved)) {for(const key of Object.keys(properties))if(key in saved&&validateStored(key,saved[key]))state[key]=saved[key];}
    else {
      const legacy:Dict={};for(const [key,prop] of Object.entries(properties)){const val=read(key);if(val!==null)legacy[prop]=val}
      // If there is legacy data but no marker, the v2 nine-topic mapping is the best documented mapping.
      // v3 backups carry their own version; automatic migration only uses the persisted marker.
      if(Object.keys(legacy).length){state=importLegacy(legacy,!read('cmA_12topic_order_migrated_v1')&&!legacy.attempts3);persist()}
    }
    return {
      get(key:string,fallback:any){if(!(key in state))return fallback;return transform(key,state[key],'out')??fallback},
      set(key:string,value:any){state[key]=transform(key,value,'in');persist()},
      recordAttempt(attempt:{key:string;choice:number;correct:boolean;date:string;seconds:number|null;mode:string}){
        const id=toId(attempt.key,'question');
        if(!id||!validateStored('msh_attempts_3',[attempt]))throw new Error('Tentativa inválida.');
        const attempts=state.msh_attempts_3??[];
        const answers=state.cmA_quiz_v2??{};
        state={...state,msh_attempts_3:[...attempts,{...attempt,key:id}],
          cmA_quiz_v2:{...answers,[id]:{choice:attempt.choice,correct:attempt.correct}}};
        persist();
      },
      failed:()=>storageFailed,
      exportBackup(){return {version:4,createdAt:new Date().toISOString(),format:'medstudy-stable-ids',state:clone(state)}},
      importBackup(b:any){
        if(!object(b))throw new Error('Arquivo de backup inválido.');let next:Dict;
        if(b.version===4&&b.format==='medstudy-stable-ids'&&object(b.state)){
          next={};for(const key of Object.keys(properties))if(key in b.state){const v=b.state[key];if(!validateStored(key,v))throw new Error('Estado inválido: '+key);next[key]=clone(v)}
        }else if(b.version===1&&b.mshVersion===3){if(Array.isArray(b.customModules)&&b.customModules.length)throw new Error('Backup contém módulos adicionais. Preserve o arquivo original e migre os módulos separadamente.');next=importLegacy(b,false)}
        else throw new Error('Formato não reconhecido. Use backup v3 ou v4; backups anteriores exigem migração explícita.');
        const previous=state;state=next;persist();if(storageFailed){state=previous;throw new Error('Armazenamento do navegador indisponível. Preserve o backup original.');}
      }
    }
  }
  export function topicTemplate():Topic{return {schemaVersion:1,id:'novo-tema',legacyIndex:null,area:'Clínica Médica',specialty:'Especialidade',title:'Novo tema',subtitle:'Escopo',summary:[],sections:[{title:'Fisiopatologia',html:'<p>Conteúdo original fundamentado.</p>'}],drugs:[],notes:'Uso educacional; revisão clínica pendente.',references:[],case:null,flashcards:[],questions:[],provenance:{origin:'rascunho',reviewStatus:'draft',acervoConsultado:false}}}
}
