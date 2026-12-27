import { Component, EventEmitter, Output, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaperComponent } from './paper.component';
import { Resume, visible } from './resume';

@Component({
  selector:'cv-linkedin', standalone:true, imports:[FormsModule,PaperComponent],
  templateUrl:'./linkedin.html',styleUrl:'./linkedin.scss'
})
export class LinkedInComponent {
  @Output() apply=new EventEmitter<Resume>();
  @ViewChild('panel') panel!:ElementRef<HTMLDialogElement>;
  draft?:Resume;
  busy=false;
  paste=false;
  error='';
  url='';
  fields=['Nome e cognome','Titolo professionale','Informazioni','Esperienze','Formazione','Competenze'];
  values=this.fields.map(()=>'');
  get sections(){return this.draft ? visible(this.draft) : [];}
  show(){this.panel.nativeElement.showModal();}
  close(){this.panel.nativeElement.close();}
  reset(){
    this.draft=undefined;
    this.error=this.url='';
    this.values=this.fields.map(()=>'');
    this.paste=false;
  }
  async review(input?:HTMLInputElement){
    const files=Array.from(input?.files||[]);
    if(input && !files.length) return;
    if(input) input.value='';
    this.busy=true;
    this.error='';
    try{
      const {readLinkedIn,fromText}=await import('./linkedin');
      const [name,role,summary,work,education,skills]=this.values;
      this.draft=input ? await readLinkedIn(files) : fromText(name,role,summary,work,education,skills);
      this.panel.nativeElement.scrollTop=0;
    }catch{
      this.error=input?'Controlla il formato e includi Profile.csv con nome e cognome. Se lo ZIP supera 64 MB, seleziona i singoli CSV.':'Controlla nome, sezioni e dimensione del testo.';
    }finally{this.busy=false;}
  }
  confirm(){
    if(!this.draft) return;
    const url=this.url.trim();
    if(url && !/^https:\/\/(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[^/?#\s]+\/?(?:[?#].*)?$/i.test(url)){
      this.error='Usa un indirizzo completo https://www.linkedin.com/in/…';
      return;
    }
    this.error='';
    this.apply.emit({...this.draft,web:url.split(/[?#]/)[0]});
  }
}
