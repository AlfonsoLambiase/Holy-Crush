# A Game to Discover, Experience, and Share Faith

An app that combines religion, gaming, and learning in an engaging experience designed for people of all ages.

The goal is to make discovering faith and its values engaging, fun, and accessible, without turning religion into a simple list of facts to memorize.

Users can explore religious content through challenges, missions, questions, puzzles, and interactive journeys, earning points and unlocking new levels as they learn.

## Obiettivo

Gioco in stile Candy Crush. La struttura va tenuta modulare: in futuro si aggiungono stage, opening e livelli. Non aggiungere funzionalità che non sono state chieste.

Flusso:

Home (pulsante START) → Opening dello stage corrente → Stage (mappa / stage road) → Livello.

Ogni opening corrisponde a uno stage diverso:

- Opening 1 → Stage 1
- Opening 2 → Stage 2
- Opening 3 → Stage 3
- e così via

## Opening

Sequenza di immagini numerate, sempre in ordine. Su ogni immagine una scritta si scrive da sola e racconta l'evento dell'immagine. Finita l'opening si passa allo stage.

## Stage

Ogni stage ha:

- un background dedicato, uno per stage (`backgroundStage_0`, `_1`, `_2`…): sono ancora in completamento, ma alla fine ci sono tutti. È anche lo sfondo della partita e del finale di quel livello
- il contenuto grafico dello stage
- eventuali elementi in sovraimpressione
- una stage road, il percorso sulla mappa
- i pulsanti dei livelli lungo quel percorso

Ogni stage ha la sua road, con lo stesso indice del background: `backgroundStage_1` va con `road_1`. Sulla mappa la stessa road si ripete **3 volte in verticale**; su ogni blocco ci sono **7** livelli (ingresso, cinque curve, uscita), sull’ultimo blocco in alto **6**, per **20** livelli totali.

Ogni stage ha da 4 a 5 livelli. Completati tutti, si passa allo stage successivo (opening successivo, poi la sua mappa).

## Livelli

Due stati:

1. Bloccato: pulsante Play Block, non si gioca.
2. Sbloccato: pulsante Play, apre il livello.

Il primo livello dello stage è aperto. Gli altri si sbloccano vincendo il precedente. I successivi restano bloccati finché non tocca a loro.

## Progressione

Salvataggio solo locale sul dispositivo. Niente Firebase per ora, ma il salvataggio va tenuto isolato così dopo si può sostituire senza toccare opening, stage e livelli.

Va ricordato almeno lo stage e il livello raggiunto.

Esempio: il giocatore è al livello 3 dello Stage 2, chiude l'app, riapre e ritrova quello stesso punto.

Al riavvio:

- parte di nuovo l'opening dello stage in cui si trova
- finita l'opening, si mostra la stage road di quello stage
- il livello raggiunto è disponibile, i successivi restano bloccati

Esempio: Stage 2, livello 3 → riapre → Opening 2 → stage road dello Stage 2 → livello 3 aperto, i dopo ancora bloccati.

## Dove sta nel codice

- Home: `src/components/HomeScreen.tsx`
- Opening: `phaser/scenes/opening.ts` — testi in `src/language/opening_text/`
- Mappa stage / stage road: `phaser/scenes/stage-map.ts`
- Livello (versetto + partita): `phaser/scenes/verse.ts`, `phaser/scenes/game.ts`
- Progressione locale: `src/settings/progress.ts`
- Immagini: `public/images/mode_0/stage_opening/op_N.png`, `public/images/mode_0/stage_background/bg_*.png`, `public/images/mode_0/stage_road/road_*.png`
- Pulsanti: `public/images/ui_game/btnPlay.png`, `btnPlayBlock.png`, `btnRead.png`, `btnExitGame.png`

I file degli stage partono da 0 (`op_0` è l'Opening 1).

## Annunci rewarded interstitial (Android)

Configurazione in `src/settings/rewarded-interstitials.ts`. Due posizionamenti, formato rewarded interstitial: vita extra per l'energia (negozio e mappa stage) e oggetti bonus per le armi (negozio e barra in partita). Le mosse finite non usano questi annunci. Gli ID di produzione restano spenti con `USE_PRODUCTION_REWARDED_INTERSTITIALS`. Finché è `false` si usa solo il demo ufficiale Google per Android. Su Android il premio è considerato valido solo quando si risolve la Promise di `showRewardInterstitialAd` (conferma nativa al premio) oppure quando chiude senza premio (`Dismissed` vince la race). Sul web il tap assegna ancora il premio senza chiamate native.

### AdMob iOS (TestFlight / App Store)

Il plugin `@capacitor-community/admob` è linkato anche su iOS (`CapApp-SPM/Package.swift`). Senza **`GADApplicationIdentifier`** in `ios/App/App/Info.plist` l’app crasha all’avvio con `GADInvalidInitializationException`.

- App ID centralizzati in `src/settings/admob-app-ids.ts` (Android già in `AndroidManifest.xml`).
- In **Info.plist** devono combaciare con `ADMOB_IOS_APP_ID` (oggi ID demo Google per evitare il crash; sostituire con l’App ID iOS da [AdMob](https://admob.google.com) → app iOS `com.orbitagames.holycrush`, **non** riusare l’ID Android).
- Aggiungi anche gli [SKAdNetwork](https://developers.google.com/admob/ios/quick-start#update_your_infoplist) completi prima della release con annunci reali.

Il flusso UMP / rewarded in JS oggi è attivo solo su **Android** (`admob-consent.ts`).

### UMP e AdMob (implementato in codice)

- Messaggi pubblicati in AdMob (configurazione lato console): **Holy Crush Android GDPR v1** (area europea) e **Holy Crush Android USA Privacy v1** (stati USA regolamentati).
- Flusso centralizzato in `src/settings/admob-consent.ts`:
  - Alla **prima apertura** della sessione WebView su Android: `requestConsentInfo()` e, se richiesto, `showConsentForm()`.
  - Ogni volta che l'app torna in **foreground** (plugin `@capacitor/app`, evento `appStateChange`): nuovo `requestConsentInfo()` così cambi di messaggio o di scelte lato AdMob restano aggiornati senza dover killare il processo.
- Dopo ogni aggiornamento del consenso, se `canRequestAds` diventa `false`, lo stato di `AdMob.initialize` viene azzerato così le nuove richieste non usano uno stato SDK obsoleto.
- Le richieste annunci passano solo se `canRequestAds` è `true` sull'ultimo `AdmobConsentInfo` restituito dall'SDK (nessun aggiramento).
- `src/settings/rewarded-interstitials.ts` attende quel flusso e inizializza `AdMob.initialize()` solo quando `canRequestAds` è consentito.
- Nelle **Impostazioni** della Home (`src/components/HomeScreen.tsx`): **Opzioni privacy** quando `privacyOptionsRequirementStatus === REQUIRED` (vale per messaggi EU e USA: il pulsante può restare necessario anche se `status` non è `REQUIRED`); il tap chiama `showPrivacyOptionsForm()`, poi `requestConsentInfo()`. Link a Privacy Policy e Termini da `src/settings/legal-urls.ts`.

Variabili opzionali (solo debug UMP su build con env; in produzione lasciare disattivate):

- `NEXT_PUBLIC_HOLY_CRUSH_UMP_DEBUG=true` — abilita opzioni di richiesta con `debugGeography` + eventuali `NEXT_PUBLIC_HOLY_CRUSH_UMP_TEST_DEVICE_IDS` (ID separati da virgola; dispositivo deve essere registrato come test in AdMob).
- `NEXT_PUBLIC_HOLY_CRUSH_UMP_DEBUG_GEOGRAPHY` — con debug attivo: `EEA` (default, messaggi tipo GDPR), `US` → enum plugin `AdmobConsentDebugGeography.US` (UMP: *regulated US state*), `OTHER`, oppure `DISABLED` / `OFF` per non forzare geografia.
- `NEXT_PUBLIC_HOLY_CRUSH_UMP_LOG_CONSENT=true` — log in console WebView con prefisso `[HolyCrush UMP]` (`canRequestAds`, `status`, `isConsentFormAvailable`, `privacyOptionsRequirementStatus`). In Logcat filtra per `HolyCrush UMP`. Solo build di laboratorio.
- `NEXT_PUBLIC_HOLY_CRUSH_UMP_ENABLE_RESET=true` — mostra il pulsante di test che chiama `resetConsentInfo()` (mai in produzione).

### Prove su dispositivo (da fare manualmente)

Verificare su APK/device: primo avvio e form consenso, rifiuto (nessun annuncio se `canRequestAds` false), riapertura app, Opzioni privacy dalle Impostazioni, assenza di rete, chiusura anticipata annuncio, premio una sola volta.

Ancora da fare (prodotto):

1. Compilare gli URL in `src/settings/legal-urls.ts` e verificare i link.
2. Preparare la schermata introduttiva del rewarded interstitial con premio chiaramente indicato e possibilità di rinunciare.
3. Completare test su dispositivo reale come sopra.
4. Attivare gli ID reali solo al completamento delle verifiche. Rimettendo gli ID di produzione, oggi vuoti, in `REWARDED_INTERSTITIAL_PLACEMENTS`.
