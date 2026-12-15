import { Component, Input } from '@angular/core';
import { Resume, visible, lines } from './resume';

@Component({
  selector:'cv-paper',standalone:true,styleUrl:'./paper.scss',
  template:`
    <article [attr.lang]="cv.en?'en':'it'" [attr.data-layout]="cv.ats?'ATS':cv.layout" [class.ruled]="cv.ruled && !cv.ats"
      [style.--secondary]="cv.secondary"
      [style.--ink]="cv.accent" [style.--gap]="cv.spacing" [style.font-family]="cv.ats?'Arial':cv.font"
      [style.--size]="cv.size">
      @if(cv.ats){
        @for(row of rows;track $index){
          <p [class]="row.kind">{{row.text}}</p>
        }
      } @else {
      <header>
        @if(cv.shape!=='Nessuna'){<span aria-hidden="true" [attr.data-shape]="cv.shape"></span>}
        @if(cv.photo && cv.showPhoto){<img [class.round]="cv.round" [src]="cv.photo" alt="">}
        <h1>{{cv.name}}</h1><strong>{{cv.role}}</strong>
        @if(cv.showContacts){<address>
          @if(cv.email){<a [href]="'mailto:'+cv.email">{{cv.email}}</a>}
          @if(cv.phone){<a [href]="'tel:'+cv.phone">{{cv.phone}}</a>}
          <span>{{cv.location}}</span><span>{{cv.web}}</span>
        </address>}
      </header>
      @if(cv.summary){<p>{{cv.summary}}</p>}
      @for(s of sections;track $index){
        <section [class.compact]="s.compact">
          @if(s.name){<h2>{{s.name}}</h2>}
          @for(i of s.items;track $index){
            <div>
              @if(i.dates){<time>{{i.dates}}</time>}
              <b>{{i.title}}</b>
              @if(i.org){<em>{{i.org}}</em>}
              @if(i.description){<p>{{i.description}}</p>}
            </div>
          }
        </section>
      }
      }
    </article>`
})
export class PaperComponent {
  @Input({required:true}) cv!:Resume;
  get rows(){return lines(this.cv);}
  get sections(){return visible(this.cv);}
}
