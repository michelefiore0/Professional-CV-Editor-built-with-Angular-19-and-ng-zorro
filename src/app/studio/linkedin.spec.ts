import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LinkedInComponent } from './linkedin.component';
import { strToU8, zipSync } from 'fflate';
import { fromText, readLinkedIn } from './linkedin';
import { StudioComponent } from './studio.component';
import { plain } from './resume';

const profile='\uFEFFFirst Name,Last Name,Headline,Summary,Geo Location\r\nAnna,Test,Developer,"Sviluppo, test e ""review""",Bari';
const jobs='Company Name,Title,Description,Started On,Finished On\nAcme,Dev,"Prima riga\nSeconda riga",2021,2024';
const file=(name:string,text:string)=>new File([text],name);

describe('LinkedIn import',()=>{
  it('imports multiple CSV files and preserves multiline fields',async()=>{
    const cv=await readLinkedIn([file('Profile.csv',profile),file('Positions.csv',jobs)]);
    expect(cv.name).toBe('Anna Test');
    expect(cv.summary).toBe('Sviluppo, test e "review"');
    expect(cv.sections[0].items[0].dates).toBe('2021 – 2024');
    expect(plain(cv)).toContain('Prima riga\nSeconda riga');
  });
  it('reads nested exports without contacts or messages',async()=>{
    const zip=zipSync({'account/Profile.csv':strToU8(profile),'Skills.csv':strToU8('Name\nAngular'),
      'Connections.csv':strToU8('Private contacts'),'messages.csv':strToU8('Private conversations')});
    const cv=await readLinkedIn([new File([new Uint8Array(zip)],'account.zip')]);
    expect(plain(cv)).toContain('Angular');
    expect(JSON.stringify(cv)).not.toContain('Private');
  });
  it('rejects missing profiles, ambiguous sources and broken quoting',async()=>{
    await expectAsync(readLinkedIn([file('Positions.csv',jobs)])).toBeRejected();
    await expectAsync(readLinkedIn([file('Profile.csv',profile),file('profile.csv',profile)])).toBeRejected();
    await expectAsync(readLinkedIn([file('Profile.csv',profile+'"')])).toBeRejected();
  });
  it('keeps experience blocks separate and removes duplicate skills',()=>{
    const cv=fromText('Anna Test','Dev','','Dev\nAcme\n2024\nTest\n\nQA\nBeta\n2021','','Angular, Python, Angular');
    expect(cv.sections[0].items.length).toBe(2);
    expect(cv.sections[1].items.length).toBe(2);
  });
  it('reviews a separate draft and preserves unsaved work on cancellation',async()=>{
    const fixture=TestBed.createComponent(StudioComponent);
    const host=fixture.componentInstance;
    host.welcome=false;
    host.cv.name='In corso';
    host.changed();
    fixture.detectChanges();
    const root:HTMLElement=fixture.nativeElement;
    root.querySelector<HTMLButtonElement>('.linkedin')!.click();
    const dialog=root.querySelector<HTMLDialogElement>('cv-linkedin dialog')!;
    const input=dialog.querySelector<HTMLInputElement>('input[type=file]')!;
    const data=new DataTransfer();
    data.items.add(file('Profile.csv',profile));
    input.files=data.files;
    const importer:LinkedInComponent=fixture.debugElement.query(By.directive(LinkedInComponent)).componentInstance;
    const review=spyOn(importer,'review').and.callThrough();
    input.dispatchEvent(new Event('change'));
    await review.calls.mostRecent().returnValue;
    fixture.detectChanges();
    expect(host.cv.name).toBe('In corso');
    expect(dialog.textContent).toContain('Anna Test');
    const confirm=spyOn(window,'confirm').and.returnValue(false);
    const apply=dialog.querySelector<HTMLButtonElement>('.primary')!;
    apply.click();
    expect(host.cv.name).toBe('In corso');
    expect(dialog.open).toBeTrue();
    confirm.and.returnValue(true);
    apply.click();
    expect(host.cv.name).toBe('Anna Test');
    expect(dialog.open).toBeFalse();
    expect(host.dirty).toBeTrue();
  });
});
