import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { answers, projectEntry } from './interview';

@Component({
  selector:'cv-interview',
  standalone:true,
  imports:[FormsModule],
  templateUrl:'./interview.html',
  styles:[`
    dialog{margin:auto;padding:22px;border:none;border-radius:18px;width:min(94vw,560px);
      max-height:90dvh;overflow:auto;color:#172e30;overscroll-behavior:contain}
    dialog::backdrop{background:#10292acc}
    header,footer{display:flex;align-items:center;justify-content:space-between;gap:8px}
    label{display:block;font-weight:600;margin:12px 0}
    input,textarea,select,button{font:inherit;font-weight:400;border:1px solid #b8cdc7;
      border-radius:9px;padding:10px;background:white;color:inherit;min-height:44px}
    input,textarea,select{display:block;margin-top:5px;width:100%;font-size:16px}
    textarea{resize:vertical}
    button{font-weight:600}
    button:disabled{opacity:.5}
    .primary{background:#00665d;color:white;border:0}
    .launch{width:100%;background:#172e30;color:white;margin-top:6px}
    h2{font:bold 24px Georgia;color:inherit;margin:12px 0}
    p{color:#536863}
    progress{width:100%;accent-color:#00665d}
    footer{margin-top:20px}
  `]
})
export class InterviewComponent {
  @Output() apply = new EventEmitter<HTMLDialogElement>();
  input=answers();
  draft=projectEntry(this.input);
  destination='Progetti';
  step=0;
  headings=['Il progetto','Il tuo contributo','Il risultato','Rivedi la voce'];
  lastGenerated='';
  get pending(){return Object.values(this.input).some(x=>x.trim());}
  next(dialog:HTMLDialogElement){
    if(this.step===2){
      const generated=projectEntry(this.input);
      const key=JSON.stringify(generated);
      if(key!==this.lastGenerated){
        if(this.lastGenerated && JSON.stringify(this.draft)!==this.lastGenerated &&
          !confirm('Rigenerare la voce sostituendo le modifiche della revisione?')) return;
        this.draft=generated;
        this.lastGenerated=key;
      }
    }
    this.step++;
    dialog.scrollTop=0;
  }
  reset(){
    this.input=answers();
    this.step=0;
    this.lastGenerated='';
    this.draft=projectEntry(this.input);
  }
  discard(dialog:HTMLDialogElement){
    if(this.pending && !confirm('Cancellare le risposte di questo progetto?')) return;
    this.reset();
    dialog.close();
  }
}
