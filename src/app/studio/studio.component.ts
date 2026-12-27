import { LinkedInComponent } from './linkedin.component';
import { InterviewComponent } from "./interview.component";
import { insertProject } from "./interview";
import { developerSample } from './developer';
import { Component, HostListener, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { contrast, shapes, compare, create, entry, example, fonts, labels, layouts, move, palette, parse, plain, Resume, section, Section, visible } from './resume';
import { PaperComponent } from './paper.component';
import { maxBytes } from '../models/cv-file';

@Component({
  selector:'app-root', standalone:true, imports:[FormsModule,PaperComponent,InterviewComponent,LinkedInComponent],
  templateUrl:'./studio.html',styleUrl:'./studio.scss'
})
export class StudioComponent {
  welcome=window.matchMedia('(max-width: 800px)').matches;
  selected=0;
  developer = developerSample();
  demoLayouts = [...layouts, "ATS"];
  demoIndex = 0;
  chooseDeveloper(index: number) {
    this.demoIndex = index;
    this.developer = developerSample(index);
  }
  showDeveloper(dialog: HTMLDialogElement) {
    this.chooseDeveloper(this.welcome ? this.selected : this.cv.ats ? layouts.length : layouts.indexOf(this.cv.layout));
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  useDeveloper(dialog: HTMLDialogElement) {
    if (this.open(this.developer)) dialog.close();
  }
  samples=layouts.map((layout,index)=>({...example(),layout,accent:palette[index],font:fonts[index]}));
  cv=example();
  begin(){
    const {layout,accent,font}=this.samples[this.selected];
    this.open({...create(this.profile),layout,accent,font});
  }
  drafts(){
    this.welcome=false;
    this.tab=2;
    window.scrollTo(0,0);
  }
  tabs=['Contenuti','Design','Archivio','Verifica'];
  terms='';
  get matches(){return compare(this.cv,this.terms);}
  tab=0;
  preview=false;
  profiles=['Professionista','Studente','Freelance','Cambio carriera'];
  fields=[
    ['name','Nome e cognome'],['role','Ruolo desiderato'],['email','Email'],['phone','Telefono'],
    ['location','Località'],['web','Sito o profilo LinkedIn']
  ] as const;
  shapes=shapes;
  layouts=layouts;
  get lowContrast(){return contrast(this.cv.accent)<4.5;}
  async word(){
    try{
      const {documentFile}=await import('./word');
      this.transfer(documentFile(this.cv),'.docx');
    }catch{this.notify('Esportazione Word non riuscita. Riprova o usa il testo semplice.');}
  }
  bullets(item:ReturnType<typeof entry>){
    item.description=item.description.split('\n').map(line=>line.trim()?'• '+line.trim().replace(/^[-•]\s*/,''):'').join('\n');
    this.changed();
  }
  fonts=fonts;
  palette=palette;
  labels=labels;
  kind=labels[4];
  profile=this.profiles[0];
  message='';
  archive:Resume[]=[];
  previous:string[]=[];
  next:string[]=[];
  private snapshot=JSON.stringify(this.cv);
  private saved=this.snapshot;
  private storageKey='cv-studio:2';
  private timer?:number;

  constructor(){
    try {
      const data=localStorage.getItem(this.storageKey);
      if(data) this.archive=JSON.parse(data).map((item:unknown)=>parse(JSON.stringify(item)));
    } catch {this.message='Archivio locale non disponibile. Usa le bozze JSON.';}
  }
  get dirty(){return this.saved!==this.snapshot;}
  @HostListener('window:beforeunload',['$event'])
  protect(event:BeforeUnloadEvent){
    if(this.dirty || this.interview?.pending){event.preventDefault();event.returnValue=true;}
  }
  notify(text:string){
    this.message=text;
    clearTimeout(this.timer);
    this.timer=window.setTimeout(()=>this.message='',4800);
  }
  edited(){queueMicrotask(()=>this.changed());}
  changed(){
    const value=JSON.stringify(this.cv);
    if(value===this.snapshot) return;
    this.previous.push(this.snapshot);
    if(this.previous.length>40) this.previous.shift();
    this.snapshot=value;
    this.next=[];
  }
  restore(from:string[],to:string[]){
    const value=from.pop();
    if(value){to.push(this.snapshot);this.snapshot=value;this.cv=parse(value);}
  }
  @ViewChild(InterviewComponent) interview?:InterviewComponent;
  acceptProject(panel:HTMLDialogElement){
    const form=this.interview;
    if(!form) return;
    if(!insertProject(this.cv,form.draft,form.destination)){
      alert("Limite raggiunto. Riduci il numero di sezioni o voci.");
      return;
    }
    this.changed();
    form.reset();
    panel.close();
    this.notify("Voce aggiunta. Salva il CV per conservarla.");
  }
  open(cv:Resume,imported=false){
    if((this.dirty || this.interview?.pending) && !confirm('Sostituire il documento? Le modifiche non salvate andranno perse.')) return false;
    this.welcome=false;
    this.interview?.reset();
    this.terms='';
    this.cv=structuredClone(cv);
    this.snapshot=JSON.stringify(this.cv);
    this.saved=imported?'':this.snapshot;
    this.previous=[];this.next=[];
    this.preview=false;this.tab=0;
    window.scrollTo(0,0);
    return true;
  }
  togglePreview(){this.preview=!this.preview;window.scrollTo(0,0);}
  start(){this.open(create(this.profile));}
  demo(){this.open(example());}
  persist(values:Resume[]){
    try {
      localStorage.setItem(this.storageKey,JSON.stringify(values));
      this.archive=values;
      return true;
    } catch {this.notify('Spazio locale insufficiente o bloccato. Scarica una bozza JSON.');return false;}
  }
  save(){
    if(!this.cv.title.trim()) return this.notify('Inserisci un titolo per la bozza.');
    const index=this.archive.findIndex(x=>x.title===this.cv.title);
    if(index>=0 && !confirm('Aggiornare la copia locale con questo titolo?')) return;
    if(this.persist([structuredClone(this.cv),...this.archive.filter((_,i)=>i!==index)])){
      this.saved=this.snapshot;
      this.notify('Copia salvata in questo browser.');
    }
  }
  duplicate(){
    const title=this.cv.title;
    let n=1;
    do {this.cv.title=title+' · copia '+n++;} while(this.archive.some(d=>d.title===this.cv.title));
    this.changed();
    this.save();
  }
  forget(i:number){
    if(confirm('Eliminare questa copia dal browser?') && this.persist(this.archive.filter((_,n)=>n!==i))){
      if(this.saved===this.snapshot && !this.archive.some(x=>JSON.stringify(x)===this.snapshot)) this.saved='';
    }
  }
  add(){
    if(this.cv.sections.length>=100) return this.notify('Limite di 100 sezioni.');
    this.cv.sections.push(section(this.kind));this.changed();
  }
  append(s:Section){
    if(s.items.length>=500) return this.notify('Limite di 500 voci.');
    s.items.push(entry());this.changed();
  }
  shift<T>(list:T[],i:number,delta:number){move(list,i,delta);this.changed();}
  remove(list:unknown[],i:number){list.splice(i,1);this.changed();}
  get tips(){
    const c=this.cv;
    return [
      !c.name.trim() && 'Inserisci il nome.',
      !c.role.trim() && 'Specifica il ruolo per questa candidatura.',
      (!c.showContacts || !(c.email||c.phone||c.web)) && 'Aggiungi almeno un recapito visibile.',
      c.showContacts && c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) && 'Verifica l’indirizzo email.',
      !visible(c).length && 'Compila almeno una sezione.',
      c.summary.length>600 && 'Prova a sintetizzare il profilo in meno di 600 caratteri.',
      c.email==='elena@example.com' && 'Sostituisci i dati di esempio prima di inviare il CV.'
    ].filter(Boolean);
  }
  print(){
    const old=document.title;
    document.title=this.cv.title||'CV';
    try{window.print();}finally{document.title=old;}
  }
  download(json:boolean){
    const blob=new Blob([json?this.snapshot:plain(this.cv)],{type:json?'application/json':'text/plain;charset=utf-8'});
    if(json && blob.size>maxBytes) return this.notify('Bozza oltre 5 MB. Riduci il contenuto.');
    this.transfer(blob,json?'.json':'.txt');
    if(json) this.saved=this.snapshot;
  }
  private transfer(blob:Blob,extension:string){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=(this.cv.title||'CV')+extension;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  async load(input:HTMLInputElement,photo=false){
    const file=input.files?.[0];input.value='';
    if(!file) return;
    if(file.size>maxBytes) return this.notify('File troppo grande. Massimo 5 MB.');
    try{
      if(!photo) return this.open(parse(await file.text()),true);
      if(!['image/jpeg','image/webp','image/png'].includes(file.type)) throw Error();
      const target=this.cv;
      const image=await createImageBitmap(file);
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=480;
      const side=Math.min(image.width,image.height);
      canvas.getContext('2d')!.drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,480,480);
      image.close();
      if(target!==this.cv) return;
      this.cv.photo=canvas.toDataURL('image/jpeg',.9);
      this.cv.showPhoto=true;this.changed();
    }catch{this.notify(photo?'Scegli una foto JPEG, PNG o WebP valida.':'Bozza JSON non valida o incompatibile.');}
  }
}
