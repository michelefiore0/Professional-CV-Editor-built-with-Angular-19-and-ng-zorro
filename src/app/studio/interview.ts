import { entry, Resume, section } from './resume';

export function answers() {
  return { project:'', role:'', dates:'', context:'', tasks:'', tools:'', outcome:'', evidence:'' };
}
export type Answers = ReturnType<typeof answers>;

function sentence(value:string) {
  const clean=value.trim();
  return clean && !/[.!?…]$/.test(clean) ? clean+'.' : clean;
}

export function projectEntry(input:Answers) {
  const tasks=input.tasks.split('\n').map(line=>sentence(line.replace(/^\s*[-•]\s*/,'')))
    .filter(Boolean).map(task=>'• '+task);
  const description=[
    sentence(input.context), ...tasks,
    [sentence(input.outcome),sentence(input.evidence)].filter(Boolean).join(' '),
    input.tools.trim() && 'Tecnologie: '+input.tools.trim()
  ].filter(Boolean).join('\n');
  return entry(input.project.trim(),input.role.trim(),input.dates.trim(),description);
}

export function insertProject(cv:Resume, item:ReturnType<typeof entry>, destination:string) {
  const target=cv.sections.find(s=>s.name===destination && !s.hidden);
  if(target) {
    if(target.items.length>=500) return false;
    target.items.unshift({...item});
  } else {
    if(cv.sections.length>=100) return false;
    cv.sections.unshift(section(destination,[{...item}]));
  }
  return true;
}
