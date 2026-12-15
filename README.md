# CV Editor

Editor in italiano per creare un curriculum da un modello, modificarlo nel browser e scaricarlo in PDF A4. Realizzato con Angular 19, Reactive Forms e NG-ZORRO.

## Come usarlo

1. Scegli **Crea un CV** e indica profilo, foto e numero di esperienze.
2. Apri l’anteprima di un modello e conferma con **Usa questo Template**.
3. In **Modifica CV** sostituisci i dati di esempio, inclusa la foto. **Salva** applica le modifiche alla sessione. Puoi cambiare modello conservando i dati.
4. Scarica il PDF per la candidatura e la **bozza JSON** per le modifiche future. Per riaprire la bozza, scegli **Apri bozza** nella schermata iniziale.

Le modifiche in memoria si perdono ricaricando la pagina. La bozza contiene dati personali in chiaro, inclusa l’eventuale foto anche se il modello la nasconde. Conservala in un luogo privato. Il limite è 5 MB e 500 elementi per sezione. Il PDF è generato da immagini con html2canvas e jsPDF, quindi il testo può risultare illeggibile ai sistemi di selezione automatica.

## Sviluppo locale

Usa Node.js 22 e npm.

```sh
git clone https://github.com/michelefiore0/Professional-CV-Editor-built-with-Angular-19-and-ng-zorro.git cv-editor
cd cv-editor
npm ci
npm start
```

Apri http://localhost:4200. Per eseguire i test serve Chrome o Chromium (imposta CHROME_BIN se necessario).

```sh
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
```

## Struttura

- `src/app/models/cv-file.ts` gestisce la versione del file, la validazione e i campi derivati.
- `src/app/components/cv-editor` contiene il form in cinque passaggi.
- `src/app/components/cv-templates` contiene i layout. Il catalogo e i dati di esempio sono in `src/app/services/cv-template.service.ts`.
- `src/app/services/pdf-export.service.ts` prepara il documento A4.
