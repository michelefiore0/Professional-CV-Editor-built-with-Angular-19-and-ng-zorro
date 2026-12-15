import { compare, create, entry, example, heading, move, parse, plain, section, visible } from './resume';
import { CVTemplateService } from '../services/cv-template.service';
import { encodeCV } from '../models/cv-file';

describe('Studio',()=>{
  it('starts without personal or example content',()=>expect(plain(create())).toBe(''));
  for(const [profile,first] of Object.entries({Studente:'Formazione',Freelance:'Progetti','Cambio carriera':'Competenze',Professionista:'Esperienze'})){
    it('prioritizes '+profile,()=>expect(create(profile).sections[0].name).toBe(first));
  }
  it('keeps content and layout across export',()=>{
    const cv=example();
    cv.sections.push(section('Premi',[entry('Premio')]));
    expect(parse(JSON.stringify(cv))).toEqual(cv);
  });
  it('imports classic drafts',()=>{
    new CVTemplateService().getSampleData().subscribe(data=>{
      const cv=parse(encodeCV('modern-1',data));
      expect(cv.name).toBe(data.personalInfo.name);
      expect(cv.sections[0].items.length).toBe(data.experience.length);
      expect(cv.photo).toBe('');
    });
  });
  it('excludes hidden fields without destroying them',()=>{
    const cv=example();cv.showContacts=false;cv.sections[0].hidden=true;
    expect(plain(cv)).not.toContain(cv.email);
    expect(plain(cv)).not.toContain('Studio Linea');
    expect(cv.sections[0].items.length).toBe(2);
  });
  it('retains user headings',()=>{
    expect(heading('Lingue',true)).toBe('Languages');
    expect(heading('Mentoring',true)).toBe('Mentoring');
  });
  it('skips blank entries',()=>expect(visible(create())).toEqual([]));
  it('moves a section without wrapping',()=>{
    const list=[1,2,3];move(list,0,-1);move(list,2,1);move(list,0,1);
    expect(list).toEqual([2,1,3]);
  });
  it('rejects invalid files and remote photos',()=>{
    for(const patch of [{version:9},{photo:'https://example.com'},{sections:[null]},{size:99},{accent:'url(x)'}]){
      expect(()=>parse(JSON.stringify({...example(),...patch}))).toThrow();
    }
  });
  it('compares literal terms, ignores duplicates and respects word boundaries',()=>{
    const cv=example();cv.summary='C++, accessibilità';
    expect(compare(cv,'C++, ACCESSIBILITA, Figma, fig, figma, [').map(m=>m.found)).toEqual([true,true,true,false,false]);
  });
});

import { contrast, lines } from './resume';
import { documentFile } from './word';
import { unzipSync, strFromU8 } from 'fflate';

describe('ATS',()=>{
  it('uses the same order for text and linear preview',()=>{
    const cv=example();
    expect(lines(cv).map(r=>r.text).join('\n')).toBe(plain(cv));
    expect(lines(cv)[0].text).toBe(cv.name);
  });
  it('measures contrast on white',()=>{
    expect(contrast('#ffffff')).toBe(1);
    expect(contrast('#000000')).toBe(21);
  });
  it('preserves XML characters and omits hidden content in Word',async()=>{
    const cv=example();
    cv.name='Zoë & <Gio>';cv.showContacts=false;
    const files=unzipSync(new Uint8Array(await documentFile(cv).arrayBuffer()));
    const xml=new DOMParser().parseFromString(strFromU8(files['word/document.xml']),'application/xml');
    expect(xml.querySelector('parsererror')).toBeNull();
    expect(xml.documentElement.textContent).toContain(cv.name);
    expect(xml.documentElement.textContent).not.toContain(cv.email);
  });
});

import { developerSample } from './developer';
import { layouts } from './resume';

describe('Developer demo', () => {
  it('keeps the same content across layouts and ATS', () => {
    const source = plain(developerSample());
    [...layouts,'ATS'].forEach((name,index) => {
      const cv = parse(JSON.stringify(developerSample(index)));
      expect(cv.ats ? 'ATS' : cv.layout).toBe(name);
      expect(plain(cv)).toBe(source);
    });
  });
  it('keeps edits separate from the next copy', () => {
    developerSample().sections[0].items.pop();
    expect(developerSample().sections[0].items.length).toBe(2);
  });
});
