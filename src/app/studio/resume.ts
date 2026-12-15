import { decodeCV, samplePhoto } from '../models/cv-file';

export const shapes = ['Nessuna','Dischi','Rombi','Barre','Arco'];
export const layouts = ['Editoriale','Centrale','Essenziale','Compatto'];
export const fonts = ['Arial','Georgia','Verdana','Trebuchet MS','Times New Roman'];
export const palette = ['#00665d','#284887','#893655','#583998','#995023','#232831'];
export const labels = ['Esperienze','Formazione','Competenze','Lingue','Progetti','Certificazioni','Volontariato','Pubblicazioni','Interessi'];
const english = ['Experience','Education','Skills','Languages','Projects','Certifications','Volunteering','Publications','Interests'];

export function entry(title = '', org = '', dates = '', description = '') {
  return {title, org, dates, description};
}
export function section(name: string, items = [entry()]) {
  return {name, items, hidden:false, compact:['Competenze','Lingue','Interessi'].includes(name)};
}
export type Section = ReturnType<typeof section>;

export function create(profile = 'Professionista') {
  const order = profile === 'Studente' ? [1,4,2,3,6] :
    profile === 'Freelance' ? [4,2,0,5,3] : profile === 'Cambio carriera' ? [2,5,4,0,1] : [0,1,2,3];
  return {
    version:2, name:'', role:'', email:'', phone:'', location:'', web:'', summary:'', photo:'',
    title:profile, layout:layouts[0], font:fonts[0], accent:palette[0], size:11, spacing:16,
    ats:false, shape:shapes[0], secondary:palette[1], ruled:false, round:true, showPhoto:true, showContacts:true, en:false,
    sections:order.map(index => section(labels[index]))
  };
}
export type Resume = ReturnType<typeof create>;

export function example(): Resume {
  return {...create(), title:'Esempio · Product designer', name:'Elena Riva', role:'Product designer',
    location:'Torino, Italia', email:'elena@example.com', web:'example.com/elena',
    summary:'Progetto servizi digitali accessibili. Lavoro con team di ricerca e sviluppo per semplificare le operazioni quotidiane di chi usa prodotti finanziari.',
    sections:[
      section(labels[0],[
        entry('Senior product designer','Studio Linea · Torino','2022 — oggi','Ho riprogettato l’apertura del conto insieme a 4 sviluppatori. Dopo due cicli di test con 18 clienti, il tempo medio di compilazione è sceso da 12 a 7 minuti.'),
        entry('UX designer','Forma · Milano','2019 — 2022','Ho creato una libreria di 36 componenti accessibili condivisa da tre team di prodotto.')
      ]),
      section(labels[1],[entry('Laurea in Design e comunicazione','Politecnico di Torino','2016 — 2019')]),
      section(labels[2],['Figma','Design system','Ricerca utente','Prototipazione','WCAG'].map(x=>entry(x))),
      section(labels[3],[entry('Italiano','Madrelingua'),entry('Inglese','C1')])
    ]};
}

export function heading(name:string,en:boolean) {
  return en ? english[labels.indexOf(name)] ?? name : name;
}
export function visible(cv:Resume) {
  return cv.sections.filter(s=>!s.hidden).map(s=>({...s, name:heading(s.name,cv.en),
    items:s.items.filter(i=>[i.title,i.org,i.dates,i.description].some(v=>v.trim()))})).filter(s=>s.items.length);
}
export function move<T>(list:T[], from:number, delta:number) {
  const to = from + delta;
  if (to>=0 && to<list.length) list.splice(to,0,...list.splice(from,1));
}
export function plain(cv:Resume) {
  return lines(cv).map(r=>r.text).join('\n');
}

function migrate(source:string):Resume {
  const {data} = decodeCV(source);
  const p=data.personalInfo;
  return {...create(),title:'CV importato',name:p.name,role:p.title,email:p.email,phone:p.phone,
    location:p.location,summary:p.summary,photo:p.photo===samplePhoto?'':p.photo||'',
    sections:[
      section(labels[0],data.experience.map(i=>entry(i.position,i.company,[i.startDate,i.endDate].filter(Boolean).join(' – '),i.description))),
      section(labels[1],data.education.map(i=>entry(i.degree,[i.institution,i.city].filter(Boolean).join(', '),[i.startDate,i.endDate||i.year].filter(Boolean).join(' – ')))),
      section(labels[2],data.skills.map(i=>entry(i))),
      section(labels[3],data.languages.map(i=>entry(i.language,i.level)))
    ]};
}

function shape(value:unknown, model:object):boolean {
  if(!value || typeof value!=='object' || Array.isArray(value)) return false;
  return Object.entries(model).every(([key,v])=>Array.isArray(v)
    ? Array.isArray(Reflect.get(value,key)) : typeof Reflect.get(value,key)===typeof v);
}
export function parse(source:string):Resume {
  const cv=JSON.parse(source);
  if(cv?.version===1) return migrate(source);
  if(cv?.version===2){
    cv.ats ??= false;
    cv.shape ??= shapes[0];
    cv.secondary ??= palette[1];
    cv.ruled ??= false;
  }
  if(!shape(cv,create()) || !shapes.includes(cv.shape) || !/^#[0-9a-f]{6}$/i.test(cv.secondary) || cv.version!==2 || !layouts.includes(cv.layout) || !fonts.includes(cv.font)
    || !/^#[0-9a-f]{6}$/i.test(cv.accent) || !(cv.size>=9 && cv.size<=15 && cv.spacing>=6 && cv.spacing<=28)
    || (cv.photo && !/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(cv.photo))
    || cv.sections.length>100 || !cv.sections.every((s:Section)=>shape(s,section('')) &&
      s.items.length<=500 && s.items.every(i=>shape(i,entry())))) throw Error('Bozza non valida');
  return cv;
}

// Compare only terms chosen by the author. Never infer qualifications from a job ad.
export function compare(cv: Resume, requirements: string) {
  const normalize = (s:string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim();
  const text = normalize(plain(cv));
  const terms = new Set(requirements.split(/[,;\n]/).map(normalize).filter(Boolean));
  return Array.from(terms, term => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    return {term, found:new RegExp('(^|[^\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','u').test(text)};
  });
}

export function contrast(hex:string) {
  const values=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  return 1.05/(.05+.2126*values[0]+.7152*values[1]+.0722*values[2]);
}

export function lines(cv:Resume) {
  const rows:{text:string;kind:string}[]=[];
  function add(text:string,kind='body'){
    if(text.trim()) rows.push({text,kind});
  }
  add(cv.name,'name');
  add(cv.role,'lead');
  if(cv.showContacts) add([cv.email,cv.phone,cv.location,cv.web].filter(Boolean).join(' | '));
  add(cv.summary);
  for(const s of visible(cv)){
    add(s.name,'heading');
    for(const i of s.items){
      add([i.title,i.org,i.dates].filter(Boolean).join(' | '),s.compact?'body':'lead');
      add(i.description);
    }
  }
  return rows;
}
