import { answers, projectEntry, insertProject } from './interview';
import { create, plain, parse, section } from './resume';

describe('Project interview', () => {
  const item = projectEntry({...answers(), project:'Portale', tasks:'Ho scritto test\n- Ho corretto i filtri.'});
  it('formats tasks without inventing results', () => {
    expect(item.description).toBe('• Ho scritto test.\n• Ho corretto i filtri.');
  });
  it('preserves reported evidence and tools', () => {
    const row = projectEntry({...answers(), tools:'Python', evidence:'Test automatici'});
    expect(row.description).toContain('Python');
    expect(row.description).toContain('Test automatici');
  });
  it('adds visible content without exposing hidden projects', () => {
    const cv=create();
    cv.sections.push({...section('Progetti'),hidden:true});
    expect(insertProject(cv,item,'Progetti')).toBeTrue();
    expect(plain(parse(JSON.stringify(cv)))).toContain('Portale');
    expect(cv.sections.at(-1)?.hidden).toBeTrue();
  });
  it('keeps the approved text separate from subsequent edits', () => {
    const cv=create();
    const editable={...item};
    insertProject(cv,editable,'Esperienze');
    editable.title='Altro';
    expect(cv.sections[0].items[0].title).toBe('Portale');
  });
});
