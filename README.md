# Ritratto · CV Editor

Editor Angular 19 in italiano. Puoi riordinare i contenuti per ogni candidatura e generare documenti grafici o a colonna singola. Funziona su GitHub Pages senza backend.

[Storie utente e verifiche](STORIES.md)

## Per iniziare

1. Scegli il profilo e premi **Nuovo CV** per partire senza dati dimostrativi. Ordina le esperienze dalla più recente e descrivi i risultati con esempi verificabili.
2. In **Design** personalizza il documento. In **Verifica** inserisci i requisiti dell’offerta per cercarli nel testo. Il confronto è letterale e non attribuisce punteggi.
3. Cambia il titolo in alto e premi **Salva**. Le versioni sono disponibili in **Archivio** nello stesso browser. Scarica periodicamente il JSON per una copia indipendente.
4. Per il PDF scegli **Stampa / PDF**, poi salva come PDF in A4, senza intestazioni o piè di pagina. Controlla le interruzioni nella finestra di stampa. Per Word o TXT usa **Archivio**.

## Candidature tramite portali

Rispetta il formato richiesto nell’annuncio. La modalità ATS dispone nome, ruolo, contatti e sezioni in un unico flusso. PDF lineare, DOCX e TXT condividono l’ordine del testo. Nessuna garanzia di riconoscimento o selezione da parte di uno specifico software. Verifica i dati dopo il caricamento.

Riferimenti consultati per le scelte di struttura e leggibilità

- [Greenhouse · problemi di acquisizione dei CV](https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse)
- [Europass · personalizzazione e cronologia inversa](https://europass.europa.eu/en/create-europass-cv)
- [Harvard · modello con risultati per punti](https://careerservices.fas.harvard.edu/resources/bullet-point-resume-template/)

## Privacy e compatibilità

Nessun account o sincronizzazione. Salvataggio locale esplicito, soggetto a quota e cancellazione dei dati del browser. Archivio e JSON includono anche foto e sezioni nascoste in chiaro. Evita il salvataggio locale su computer condivisi. Limite di importazione 5 MB, 100 sezioni e 500 voci ciascuna.

Le bozze v1 sono convertite nel nuovo formato, con un nuovo layout. Per i modelli originali apri **Archivio → Editor classico** oppure aggiungi `?classic` all’indirizzo. La versione classica usa anche risorse esterne e genera PDF rasterizzati.

## Sviluppo

Usa Node 22, npm e Chrome o Chromium per Karma.

```sh
npm ci
npm start
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
```

La nuova app si trova in `src/app/studio`. Il modello e la migrazione sono in `resume.ts`, la stampa in `paper.component.ts` e la generazione Open XML in `word.ts`. L’editor classico viene caricato separatamente da `src/classic.ts`. Il workflow su master configura il percorso base di GitHub Pages.

## Crea da LinkedIn

Scegli **Crea da LinkedIn** nella schermata mobile o in Contenuti. Puoi incollare le sezioni del profilo oppure usare l’esportazione ufficiale di LinkedIn, disponibile in Impostazioni e privacy → Privacy dei dati → Scarica i tuoi dati.

- Seleziona un archivio ZIP (massimo 64 MB) oppure i CSV insieme (massimo 5 MB di dati letti). Per gli archivi grandi estrai prima i CSV.
- Serve Profile.csv. I file facoltativi sono Positions.csv, Skills.csv, Education.csv, Projects.csv, Languages.csv e Certifications.csv. Il lettore riconosce le intestazioni inglesi. Gli altri file sono ignorati.
- Per il testo incollato separa gli incarichi con una riga vuota e usa righe distinte per titolo, organizzazione, periodo e descrizione.
- Controlla l’anteprima e le date, aggiungi il link pubblico se vuoi, scegli il formato ATS e conferma con **Crea CV**. Salva esplicitamente per conservare la copia.

L’importazione avviene nel browser senza collegamento OAuth. Ritratto non legge la sessione LinkedIn, non chiede credenziali e non invia l’archivio a un server. Il solo URL non consente di compilare il CV.
