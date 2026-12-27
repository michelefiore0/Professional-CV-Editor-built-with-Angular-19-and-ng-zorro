import { unzipSync } from 'fflate';
import { create, entry, parse, Resume, section } from './resume';

type Row = Record<string,string>;
const names = ['profile','positions','education','skills','languages','certifications','projects'];
const key = (path:string) => path.split('/').pop()!.toLowerCase().replace(/\.csv$/,'');
const supported = (path:string) => /\.csv$/i.test(path) && names.includes(key(path));
const limit = 5 * 1024 * 1024;

// LinkedIn descriptions may contain commas, double quotes and several paragraphs.
function csv(source:string):Row[] {
  const rows:string[][]=[];
  let row:string[]=[], value='', quoted=false;
  const text=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){
      if(quoted && text[i+1]==='"'){value+='"';i++;}
      else quoted=!quoted;
    } else if(!quoted && (c===',' || c==='\n')){
      row.push(value.trim());
      value='';
      if(row.length>120 || rows.length>501) throw Error();
      if(c==='\n'){
        if(row.some(Boolean)) rows.push(row);
        row=[];
      }
    } else value+=c;
  }
  if(quoted) throw Error();
  const header=rows.shift() || [];
  return rows.map(fields=>Object.fromEntries(header.map((h,i)=>[h,fields[i]||''])));
}

export async function readLinkedIn(files:File[]):Promise<Resume> {
  const sources=new Map<string,string>();
  let total=0;
  function reserve(bytes:number){
    total+=bytes;
    if(total>limit) throw Error();
  }
  function collect(path:string,bytes:Uint8Array){
    if(sources.has(key(path))) throw Error();
    sources.set(key(path),new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  }
  if(files.length===1 && /\.zip$/i.test(files[0].name)){
    if(files[0].size>64*1024*1024) throw Error();
    const archive=unzipSync(new Uint8Array(await files[0].arrayBuffer()),{
      filter(file){
        if(!supported(file.name)) return false;
        reserve(file.originalSize);
        return true;
      }
    });
    for(const [path,data] of Object.entries(archive)) collect(path,data);
  } else {
    for(const file of files.filter(f=>supported(f.name))){
      reserve(file.size);
      collect(file.name,new Uint8Array(await file.arrayBuffer()));
    }
  }
  const rows=(name:string)=>csv(sources.get(name)||'');
  const profile=rows('profile')[0];
  const name=[profile?.['First Name'],profile?.['Last Name']].filter(Boolean).join(' ');
  if(!name) throw Error('Profile.csv');
  const cv=create();
  const period=(r:Row)=>[r['Started On']||r['Start Date'],r['Finished On']||r['End Date']].filter(Boolean).join(' – ');
  const jobs=rows('positions').map(r=>entry(r['Title'],r['Company Name'],period(r),r['Description']));
  Object.assign(cv,{name, title:name+' · LinkedIn',role:profile['Headline']||jobs[0]?.title||'',
    location:profile['Geo Location']||profile['Location']||'',summary:profile['Summary']||''});
  cv.sections=[
    section('Esperienze',jobs),
    section('Formazione',rows('education').map(r=>entry(r['Degree Name'],r['School Name'],period(r),r['Notes']))),
    section('Competenze',rows('skills').map(r=>entry(r['Name']))),
    section('Progetti',rows('projects').map(r=>entry(r['Title']||r['Name'],'',period(r),r['Description']))),
    section('Certificazioni',rows('certifications').map(r=>entry(r['Name'],r['Authority']||r['Issuing Organization'],period(r)))),
    section('Lingue',rows('languages').map(r=>entry(r['Name'],r['Proficiency'])))
  ];
  return finish(cv);
}

function finish(cv:Resume){
  cv.sections=cv.sections.filter(s=>s.items.length);
  if(!cv.name.trim() || cv.sections.some(s=>s.items.some(i=>!(i.title||i.org)))) throw Error();
  if(!cv.sections.length) cv.sections=create().sections;
  else if(cv.sections[0].name==='Formazione') cv.layout='Essenziale';
  const data=JSON.stringify(cv);
  if(new Blob([data]).size>limit) throw Error();
  return parse(data);
}

// Pasted sections use a blank line between roles. Keep all extra lines verbatim.
export function fromText(name:string,role:string,summary:string,work:string,education:string,skills:string){
  const cv=create();
  cv.name=name.trim();
  cv.role=role.trim();
  cv.summary=summary.trim();
  cv.title=cv.name+' · LinkedIn';
  function blocks(value:string){
    return value.trim().split(/\n\s*\n/).filter(Boolean).map(block=>{
      const [title,org,dates,...detail]=block.split('\n').map(line=>line.trim());
      return entry(title,org,dates,detail.join('\n'));
    });
  }
  cv.sections=[section('Esperienze',blocks(work)),section('Formazione',blocks(education)),
    section('Competenze',[...new Set(skills.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean))].map(s=>entry(s)))];
  return finish(cv);
}
