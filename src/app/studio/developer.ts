import { create, entry, fonts, layouts, palette, Resume, section } from './resume';

export function developerSample(index = 0): Resume {
  const ats = index === layouts.length;
  return {
    ...create(),
    title: 'Michele Fiore · Sviluppatore software',
    name: 'Michele Fiore',
    role: 'Sviluppatore software · Angular e Python',
    web: 'github.com/michelefiore0',
    summary: 'Sviluppo applicazioni web in TypeScript e strumenti di automazione in Python. Nei miei progetti do priorità al controllo sui dati: chi usa Ritratto può conservare il CV in locale e chi organizza i propri file può verificare ogni spostamento prima di eseguirlo.',
    layout: layouts[index] ?? layouts[0],
    font: ats ? fonts[0] : fonts[index],
    accent: ats ? palette[0] : palette[index],
    ats,
    sections: [
      section('Progetti', [
        entry('Ritratto · Editor di curriculum', 'Angular 19, TypeScript, SCSS', '',
          'Ho sviluppato un editor con anteprima in tempo reale, sezioni riordinabili e bozze locali. Ho separato i layout grafici dalla vista lineare per esportare lo stesso CV in PDF, Word e testo semplice.'),
        entry('Auto File Organizer', 'Python, JSON, SHA-256', '',
          'Ho realizzato uno strumento da riga di comando che classifica i file per estensione e riconosce i duplicati confrontando gli hash SHA-256. Una simulazione mostra le operazioni previste senza modificare i file.')
      ]),
      section('Competenze', [
        'Angular', 'TypeScript', 'Python', 'HTML', 'CSS e SCSS', 'GitHub Actions', 'Jasmine', 'Karma'
      ].map(skill => entry(skill))),
      section('Formazione', [
        entry('Ingegneria della Conoscenza', 'Progetto universitario di gruppo', '2022 – 2023',
          'In un gruppo di tre persone ho lavorato alla preparazione dei dati e a un progetto Python con un sistema esperto e modelli di apprendimento supervisionato e non supervisionato.')
      ])
    ]
  };
}
