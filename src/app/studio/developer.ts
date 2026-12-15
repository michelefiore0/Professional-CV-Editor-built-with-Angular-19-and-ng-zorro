import { create, entry, fonts, layouts, palette, Resume, section } from './resume';

export function developerSample(index = 0): Resume {
  const ats = index === layouts.length;
  return {
    ...create(),
    title: 'Michele Fiore · Sviluppatore software',
    name: 'Michele Fiore',
    role: 'Sviluppatore software · Angular e Python',
    web: 'github.com/michelefiore0',
    summary: 'Sviluppo interfacce web e mobile con Angular e Ionic e strumenti da riga di comando in Python. Mi occupo del passaggio dai dati alle azioni disponibili per l’utente, dalla validazione degli input alla gestione degli errori. Verifico i flussi con test automatici e prove su schermi di diverse dimensioni.',
    spacing: 12,
    layout: layouts[index] ?? layouts[0],
    font: ats ? fonts[0] : fonts[index],
    accent: ats ? palette[0] : palette[index],
    ats,
    sections: [
      section('Progetti', [
        entry('Ritratto · Editor di curriculum', 'Angular 19, TypeScript, SCSS', '',
          'Ho separato i dati del CV dai modelli grafici per consentire il cambio di layout senza perdere le modifiche. Ho introdotto la migrazione delle bozze JSON e una vista lineare per PDF, DOCX e testo semplice. Caricando le librerie PDF solo al bisogno, la build iniziale è scesa da 2,26 a 1,66 MB.'),
        entry('Las Vegas · Tavolo di gioco interattivo', 'Angular, Ionic, SCSS', '',
          'Ho suddiviso il tavolo in componenti per carte e postazioni. Per impedire puntate non valide, l’interfaccia accetta solo i valori consentiti dal server. Ho adattato la disposizione delle carte agli schermi piccoli e curato la navigazione da tastiera e la riduzione delle animazioni.'),
        entry('Auto File Organizer', 'Python, JSON, SHA-256', '',
          'Ho automatizzato la classificazione dei file tramite regole configurabili in JSON. Il confronto degli hash SHA-256 permette di isolare i duplicati senza sovrascrivere gli originali. Ho previsto una simulazione degli spostamenti, esecuzioni periodiche e un registro delle operazioni.')
      ]),
      section('Competenze', [
        'Angular', 'Ionic', 'TypeScript', 'Python', 'SCSS', 'pandas', 'scikit-learn', 'GitHub Actions', 'Jasmine', 'Karma'
      ].map(skill => entry(skill))),
      section('Formazione', [
        entry('Ingegneria della Conoscenza', 'Progetto universitario di gruppo', '2022 – 2023',
          'In un team di tre persone ho collaborato a un progetto di analisi dati in Python. Abbiamo preparato i dati con pandas, separato i campioni di addestramento e test per la classificazione con KNN e usato K-means per individuare gruppi di osservazioni simili.')
      ])
    ]
  };
}
