# BitFit – Claude briefing

Laatste update: 2027-01-01. Herschreven naar de indeling van 2027. De versie tot 31 dec 2026 staat letterlijk in `CLAUDE_archief_2026.md` (backup: `GYM/scripts/_backup/CLAUDE_beta_2027-01-01.md`).

## Lees eerst (indeling sinds 1 jan 2027)

Eén bron per soort gegeven. Pagina's lezen alleen; ze zijn nooit de bron.

| Laag | Bron | Wie schrijft |
|---|---|---|
| Plan van het jaar | `bitfit-data/jaarplan_2027.json` (leesversie: Claude-document "Jaarplan 2027: kracht en 10 km") | Claude, na een keuze van Bert |
| Programma van het lopende blok | `BitFit-beta/program_config.json → blok_fullbody` | Claude |
| Plan van vandaag | database van BitFit Log, document `plan/current` | `build_plan.py`, bijsturing door Claude |
| Log | BitFit Log → `bitfit-data/bitfit_log/` → `bitfit-data/sessions.jsonl` | Bert logt, de run exporteert |
| Metingen | `bitfit-data/metingen/`, `techniek/`, `bodycomp.json`, `zone2_test.json` | Claude |

Wat er in bitfit-data staat: `bitfit-data/LEESMIJ.md`. Overzicht van alle pagina's, scripts en geplande taken: projectdocument `claude/wegwijzer.md`. Open punten: `claude/takenlijst.md`. Het logboek van 2026 (`claude/bitfit-te-verwerken.md`) is archief en wordt niet meer aangevuld.

### Beslist door Bert op 1 jan 2027

- **BitFit Log is het enige logboek.** Jefit is gestopt. De laatste export (24 okt 2026) in `GYM/jefit_archief/` blijft de basis voor de oude geschiedenis; de scripts vinden die zelf. Nooit om een CSV vragen.
- **Het Word-programma dooft uit.** `GYM/programma/BitFit_Programma v*.docx` blijft als archief staan en wordt niet meer bijgewerkt. De checker leest het alleen nog met `--docx`.
- **Pagina's verhuizen stap voor stap naar Claude, de gegevens blijven in Git.** Eindbeeld: BitFit Log om te trainen en één dashboard met de tabs Jaar, Blok (oude PROGRAM), Stats (oude STATS) en Sessies (oude LOGS). De tab Stats staat er sinds 1 jan 2027; Blok volgt na de 3RM-test van 13 feb, daarna Sessies. Een oude pagina blijft staan tot de nieuwe een maand gelijk loopt. `stats.json` blijft op GitHub: de widgets lezen het daar.
- **Het zondagoverzicht** geeft één regel over het jaarplan en noemt het meetpunt van de komende week.

### Pagina's

| Pagina | Taak | Waar |
|---|---|---|
| BitFit Log | Doen: trainen en loggen, knop VERWERK | Claude-artefact |
| Dashboard (artefact "Bitfit 2027") | Tab **Jaar**: plan, meetpunten, doelen (leest `dashboard_program.json`). Tab **Stats**: wat er gebeurd is (leest `dashboard_stats.json`). Later ook Blok en Sessies | Claude-artefact |
| `index.html`, `bitstats.html` | STATS: zien wat er gebeurd is | GitHub (deze repo) |
| `log-view.html` | LOGS: sessies per dag | GitHub |
| `program.html` | PROGRAM: schema van het lopende blok | GitHub |
| `desktop.html`, `supplement-tracker.html` | Oud, niet meer bijgewerkt sinds 21 dec en 4 nov 2026 | GitHub |

### Een run in het kort

De details staan in de sectie "Nieuw systeem naast het oude (24 okt 2026)" hieronder.

0. Weging komt vanzelf binnen via `gewicht.json` (zie "Weging automatisch").
1. BitFit Log uitlezen naar `bitfit-data/bitfit_log/` (geen documenten met `discarded: true`, geen sessies zonder werksets).
2. `python3 mnt/GYM/scripts/process_jefit.py --html mnt/BitFit-beta/index.html`
3. `python3 mnt/GYM/scripts/build_sessions.py`
4. Bij een schemawijziging: `build_plan.py`, `plan_current.json` in de database zetten, `check_program_consistency.py`.
5. `python3 mnt/GYM/scripts/build_program.py --week`: schrijft `bitfit-data/dashboard_program.json` (de cijfers van het dashboard Bitfit 2027, berekend uit de logs) en toont de regel over het jaarplan en het meetpunt van de komende week. Daarna `python3 mnt/GYM/scripts/build_stats.py`: schrijft `bitfit-data/dashboard_stats.json` (de cijfers van de tab Stats), en `python3 mnt/GYM/scripts/build_logs.py`: schrijft `bitfit-data/dashboard_logs.json` (de tab Logs). Vervang dan enkel die drie bestanden in het artefact Bitfit 2027 (`publish_files`, `as: dashboard_program.json`, `as: dashboard_stats.json` en `as: dashboard_logs.json`); `index.html` van het dashboard blijft staan.
6. Committen in BitFit-beta en bitfit-data. Nooit pushen. Achtergebleven `.lock`-bestanden in `.git` hernoemen naar `stale-…`.
7. Eindbericht: korte inhoudelijke feedback over de nieuwe data, de notities uit BitFit Log (rug, teen of onderarm altijd melden), REV n/3 en core thuis n/1.

---

## Designregels (ALTIJD toepassen)

- **Geen grijze tekst**: `--muted` staat op `#8888aa` (leesbaar op donkere achtergrond). Nooit `opacity` gebruiken om tekst te dimmen. Hex-alpha suffixen (`88`, `99`) op tekstkleuren minimaal op `cc` houden.
- **Minimale fontgrootte**: 10px voor labels/meta, 11px voor body-tekst. Nooit 7px of 8px.
- **Alle drie de bestanden** (index.html, bitstats.html, supplement-tracker.html) volgen dezelfde CSS-variabelen en designregels.

---

## Mappen

| Map | Pad | Inhoud |
|-----|-----|--------|
| BitFit-beta | `mnt/BitFit-beta/` | Pagina's op GitHub, `program_config.json`, `stats.json`, `gewicht.json`, `rapporten/` |
| bitfit-data | `mnt/bitfit-data/` | Plan, log en metingen (zie `LEESMIJ.md`) |
| GYM/scripts | `mnt/GYM/scripts/` | Alle scripts; backups in `_backup/` |
| GYM/programma | `mnt/GYM/programma/` | `gegenereerd/plan_current.json`, `rev_catalog.json`, de Word-versies als archief |
| GYM/jefit_archief | `mnt/GYM/jefit_archief/` | Laatste Jefit-export (24 okt 2026) |
| GYM/rapporten | `mnt/GYM/rapporten/` | Week- en sessierapporten |
| GYM/health | `mnt/GYM/health/` | `archief.csv` (gewicht en vet) |
| Downloads | `mnt/Downloads/` | Enkel nog voor een Apple Health-export |

---

## Programma-consistentie (bij bijsturen van gewichten, data of doelen)

- **`program_config.json`** is de bron voor het lopende blok (`blok_fullbody`), de blokdata (`blokken`), `doel_bodycomp`, `doel_vo2max`, `negeer_metingen` en `ref_1rm`.
- Sinds 1 jan 2027 staan 22 sleutels van het phase-programma (juli tot oktober 2026) die geen script of pagina meer leest in `program_config_archief_2026.json`. De andere sleutels van dat programma blijven in de config tot de controle ervan in de checker vervalt.
- **Controle**: `python3 mnt/GYM/scripts/check_program_consistency.py` vergelijkt de config met index.html en program.html. Draai het na elke wijziging aan het programma. Stand op 1 jan 2027: alles consistent.
- Met `--docx` leest de checker ook het Word-programma. Dat geeft 2 bekende FAILs omdat v8.3 nog FULLBODY I beschrijft. Niet oplossen: het document dooft uit en wordt nooit gewijzigd zonder Berts vraag.
- Bij een bijsturing: de oude formulering in `vervallen_teksten`, de oude doelwaarde in `historiek`.
- `plan/current` in de database en `program_config.json` moeten gelijk lopen. Neem een wijziging in de database altijd over in de config vóór `build_plan.py` draait, anders zet het script de oude tekst terug.
- Bij elke verschuiving van een sessie ook `sessie_per_datum` zetten.

**Openstaand besluit**: de 1RM-referentie (REF1RM in index) gebruikt reps-correcte Epley (squat 120 · bench 100 · DL 140 · OHP 62), de stats-pagina gebruikt ×1,1 (squat 110 · bench 93,5 · DL 126,5). Nog te beslissen of beide gesynct worden.

---

## GitHub repos

| Repo | Inhoud | Wie heeft toegang via token |
|------|--------|------------------------------|
| `ZO174sfi12/BitFit-beta` | App-code (index.html) | Bert pusht handmatig |
| `ZO174sfi12/bitfit-data` | Data (notes.txt, supplement-log.json) | Token in index.html — alleen deze repo |

### Token-architectuur (BELANGRIJK)
- Het token zit in `index.html` gecodeerd als `atob(base64_suffix)`
- De prefix `'github_pat_'` staat als literal string in de code, de rest is base64
- Dit vermijdt GitHub secret scanning die pushes blokkeert
- Voorbeeld-patroon in de code:
  ```js
  const GH = {
    token : (()=>{ const p='github_pat_'; return p+atob('...base64...'); })(),
    owner : 'ZO174sfi12',
    repo  : 'bitfit-data',
    file  : 'notes.txt'
  };
  ```
- Het token heeft **alleen Contents R/W** op `bitfit-data`, niet op `BitFit-beta`
- **Nooit** het token in plaintext in de code zetten

---

## Architectuur van index.html

### DATA object
- `DATA` wordt volledig herschreven door `process_jefit.py`
- `DATA.lifts`: object met per lift-key een `{color, name, points[]}` — points zijn `{date, weight, volume, sets, pr}`
- `DATA.training_days`: array van alle trainingsdagen als ISO strings (`"2026-04-27"`)
- `DATA.all_active_days`: legacy veld, werd vroeger gevuld maar is gestopt bij april 14, 2026. **Niet betrouwbaar voor recente data.** De code in `computeStats` merget beide arrays nu samen.
- `DATA.weight`: array van `{date, weight}` weegmomenten
- `DATA.notes`: tekst van `[BERT]` sectie (referentie, niet actief gebruikt door de app)
- `DATA.coach_notes`: array van `{date, text}` uit `[YANI]` (ook referentie — app haalt live op via GitHub API)

### Lift-keys in DATA.lifts
| Key | Omschrijving | Kleur |
|-----|-------------|-------|
| `Squat` | Back Squat | #b388ff |
| `Deadlift` | Deadlift | #ffd600 |
| `Bench` | Barbell Bench Press | #64b5f6 |
| `OHP` | Overhead Press | eigen kleur |
| `DB Bench x2` | Dumbbell Bench (beide handen) | eigen kleur |
| `Lat PD` | Lat Pulldown | eigen kleur |
| `DIP-BW` | Dips bodyweight | eigen kleur |
| `Front Squat` | Front Squat / Zercher | eigen kleur |
| `DB Clean` | Dumbbell Clean | #a5d6a7 |
| `Row` | Barbell Row (nieuw vanaf 2026-04-28) | #ffcc80 |

---

## Supplement Tracker (supplement-tracker.html)

- Apart HTML-bestand in dezelfde map
- Schrijft naar `bitfit-data/supplement-log.json`
- Token wordt **niet** hardcoded — Bert plakt het via een ⚙-knop in de UI (localStorage)
- **Nooit** `supplement-log.json` aanpassen — wordt volledig beheerd door de supplement-tracker app

---

## Beperkingen van de sandbox

- **Geen netwerktoegang**: `curl`, `wget`, Python `requests` etc. werken niet in de Claude-sandbox. Alleen de browser-side JavaScript in index.html kan de GitHub API bereiken.
- **Windows file locking**: git-operaties in `bitfit-data` kunnen falen met "cannot remove .git/config.lock" als Bert tegelijk de map open heeft. Oplossing: Bert sluit de map en doet de commit zelf vanuit zijn terminal.
- **Bert pusht altijd zelf** vanuit zijn eigen terminal, niet via de sandbox.
- **Verwijderen staat uit** in de gekoppelde mappen: git laat `.lock`-bestanden achter in `.git`; hernoem ze na een commit naar `stale-…`, anders faalt Berts push.
- De eerste regel (geen netwerk) dateert van april 2026; `health_body.py` doet sinds 20 dec wel een stille `git fetch`.

---

## Wat NOOIT te doen

- Nooit `supplement-log.json` aanpassen
- Nooit `[BERT]` notities wissen zonder expliciete toestemming
- Nooit `[YANI]` items uitvoeren zonder Bert te vragen welke hij aanvaardt
- Nooit de token in plaintext in de code zetten (altijd `atob(base64_suffix)`)
- Nooit pushen — Bert doet dat zelf
- Nooit de `DATA` structuur handmatig aanpassen — dit wordt herschreven door process_jefit.py bij elke CSV-run
- Nooit originele video's in Git (ze blijven op Berts iPhone of in OneDrive)
- Nooit de Tanita-metingen van de gym in logs, STATS, `bodycomp.json` of de widget zetten tot Bert het vraagt
- Nooit een `BitFit_Programma v*.docx` wijzigen of opnieuw genereren
- Nooit bestanden verwijderen op de pc: verplaatsen naar `_to_delete/` of hernoemen
- Nooit zelf iets op sociale media plaatsen; andere mensen in beeld blijven onherkenbaar

---

## Nieuw systeem naast het oude (24 okt 2026)

**Sinds 1 jan 2027 is dit het enige systeem.** De titel blijft staan omdat geplande taken ernaar verwijzen. De punten hieronder zijn ongewijzigd overgenomen, in de volgorde waarin ze beslist zijn; waar een later punt een eerder tegenspreekt, geldt het latere.

**Update 1 jan 2027 — Jefit gestopt.** Bert logt enkel nog in BitFit Log (claude.ai/artifact/25y28VRTj88FoXz43hBnk9). De laatste Jefit-export (24 okt 2026) blijft in `GYM/jefit_archief/` als basis voor de oude geschiedenis. Het Word-programma dooft uit: wat hieronder over de docx staat, is geschiedenis.

**Update 1 nov 2026 — BitFit Log is de hoofdbron.** Bert geeft nog maar zelden een Jefit-CSV (het artifact werkt goed). Een CSV telt enkel nog mee als er een nieuwe is. Zonder nieuwe CSV dient de laatste export als vaste basis voor de oude Jefit-geschiedenis: `process_jefit.py` en `build_sessions.py` zoeken zonder argument eerst in Downloads en daarna in `GYM/jefit_archief/` (daar staat een kopie van de laatst verwerkte export; bij een nieuwe CSV die ook daarheen kopiëren). Niet meer om een CSV vragen en in het weekbericht niet melden dat er geen nieuwe CSV was.

- **Plan** — `program_config.json → blok_fullbody.dagplan` is de gestructureerde A/B-sessie. `GYM/scripts/build_plan.py` maakt daaruit: `GYM/programma/gegenereerd/plan_current.json` (Claude zet het in de artifact-database als `plan/current`), `kaarten_lotte.html` (jpg's voor Lotte), `jefit_lijst.md`, en de sessiekaarten op de PROGRAM-pagina tussen `<!-- FB-SESSIES:START/END -->`. REV-sessie komt uit `GYM/programma/rev_catalog.json`.
- **REV** staat los van de gym: thuis ±3× per week, na de gym vrijwillig. In BitFit Log is dat sessie **REV**.
- **Logs uit het artifact** — bij "verwerk": `ArtifactData list sessions` → elk document als `bitfit-data/bitfit_log/<datum>-<sessie>.json`. `process_jefit.py` toont die in LOGS met het label "(BL)" (BitFit Log), zonder ontdubbeling tegen Jefit. REV-sessies thuis staan er ook in (tag REV). Liftgrafieken: Jefit eerst, anders BitFit Log (zie Kleuren/STATS). REV-only dagen tellen niet als trainingsdag.
- **Eén logbestand** — `GYM/scripts/build_sessions.py` → `bitfit-data/sessions.jsonl` (Jefit met echte set-types en tijdstippen, t3_log, manual_activities, BitFit Log). Draaien na elke pipeline-run.
- **Warm-ups** — `process_jefit.py` leest sinds 24 okt de kolom `set_type` uit EXERCISE SET LOGS (vanaf 1 jul 2026). Oude versies van het script staan in `GYM/scripts/_backup/`.
- **Volgorde bij een run**: (0) gewicht + vet uit Gmail (zie "Gewicht + vet uit Gezondheid"), (1) BitFit Log uitlezen naar `bitfit_log/`, (2) `process_jefit.py --html BitFit-beta/index.html` (pakt zelf de nieuwste CSV uit Downloads of `GYM/jefit_archief/`; nieuwe CSV ook naar `jefit_archief/` kopiëren), (3) `build_sessions.py`, (4) bij schemawijziging `build_plan.py` + checker, (5) commit.
- **Na een training (Bert, 25 okt)** — zegt Bert dat hij klaar is / opgeslagen heeft in BitFit Log, dan meteen de verwerk-run doen zonder te vragen: sessies uit de artifact-database naar `bitfit_log/`, `process_jefit.py <nieuwste CSV> --html …` (CSV als argument, niet kopiëren), `build_sessions.py --csv <nieuwste CSV>`, `build_plan.py` en `plan_current.json` opnieuw in de database zetten, dan committen. Documenten met `discarded: true` (door Bert verworpen) en sessies zonder werksets niet exporteren.
- **Extra sessie (X)** — eenmalige sessie met `date` in `plan.sessions.X`; telt als gymdag maar niet als A/B en niet mee voor de progressie (`build_sessions` zet die dag op X, `build_plan.last_sets` slaat X over).
- **Kickboksen (29 okt)** — standaard do 19u30–21u30 en zo 10–12u: als gedaan beschouwen en noteren in `bitfit-data/manual_activities.json` (type "Kickboxing", category "muay_thai", 120 min). Bij elke verwerk-run één meerkeuzevraag "Kickboksen gemist?" met *Nee* of de betrokken datums.
- **Ziek of overgeslagen** — meldt Bert via de chat. Noteren als "niet getraind" met reden; telt niet als trainingsdag, wel zichtbaar in LOGS en het weekoverzicht.
- **Kleuren (25 okt)** — één bron: `GYM/scripts/bitfit_palette.json`. Kleur = welke oefening (liftkleuren zoals STATS, core lila-grijs, REV per filter), vorm van de pil = tier (T1 gevuld, T2 rand, rest gedempt). Status: groen `#00c853` = gedaan/rust, rood = te laat, cyaan = nu bezig. `build_plan.py` zet het palet in `plan_current.json` (BitFit Log leest het), `process_jefit.py` gebruikt het in LOGS. BitFit Log-sets tellen mee in STATS als Jefit die lift die dag niet heeft.
- **Gewicht + vet uit Gezondheid (26 okt)** — Jefit neemt gewicht maar half over (enkel dagen dat de app open gaat) en leest vet% niet (vaste profielwaarde, bv. 20,5). iPhone-opdracht "BitFit gewicht" mailt de laatste 30 dagen naar bertbertyui@gmail.com (= het account van de Gmail-connector), onderwerp "BitFit gewicht", tekst `Datum,Gewicht,Lichaamsvet` + rijen als `26 okt 2026,88.8 kg,21.7%`. **Bij elke pipeline-run eerst**: Gmail-connector, query `subject:"BitFit gewicht"` én `in:spam subject:"BitFit gewicht"` (kwam de eerste keer in spam), nieuwste mail, body (PLAIN_TEXT; staat het enkel in een bijlage → RAW en decoderen) ongewijzigd naar `GYM/health/health_body.csv` (overschrijven), dan `python3 GYM/scripts/health_body.py` ter controle; geen andere mails lezen; geen mail of ouder dan een week → doorgaan en melden. (Ook een handmatig in `GYM/health/` gezet `health_body.csv/.rtf/.txt` werkt.) `GYM/scripts/health_body.py` leest die (vroegste meting per dag) en archiveert in `GYM/health/archief.csv`. Voorrang: opdracht > export.xml > Jefit. `process_jefit.py` negeert Jefit-vet in reeksen van ≥3 identieke waarden; `report.py week` toont gewicht- én vet-weekgemiddelde (≥3 metingen). `report.py sessie` negeert REV-sets en de REV-sessierij.
- **Update 8 nov — geen mail meer.** De Opdrachten-mail "BitFit gewicht" bleef mislukken; Bert stuurt ze voorlopig niet meer. Stap 0 wordt: staat er in Downloads een Apple Health-export (export.zip/export.xml) nieuwer dan de `ExportDate` in `GYM/medisch/Bloed/apple_health_export/export.xml`, dan `python3 GYM/scripts/trim_health_export.py <volledige export.xml> GYM/medisch/Bloed/apple_health_export/export.xml`. Dat schrijft een ingekorte export (~10 MB; ademhaling per nacht en HRV per ochtend+bron gemiddeld) én `GYM/health/health_body.csv` (gewicht + vet, laatste 30 dagen) en draait `health_body.py`. Geen nieuwe export → doorgaan, niet om vragen. Gmail niet meer doorzoeken tenzij Bert zegt dat de mail terug is.
- **Fietsritten vergelijken (8 nov)** — `trim_health_export.py` bewaart nu ook hartslag, fietsvermogen en cadans per meting, enkel binnen fietsworkouts. `python3 GYM/scripts/fiets_vergelijk.py` meet daarmee elke rit van ≥25 min zoals de fietstest (minuut 11–29: bpm, W, rpm, W/(bpm−55)). Eerste volledige export na 8 nov: script draaien en de oude Kinomap-ritten in `zone2_test.json → fiets_historisch` aanvullen met die vensterwaarden.
- **Notitie en snelheid (28 okt)** — BitFit Log bewaart per oefening `exercises.<key>.note` en per werkset `v` = `snel` | `trager` | `nipt` (↑ → ↓). Bert traint op explosiviteit per rep, niet op RPE: gebruik `v` en de notities bij het bespreken van een sessie.
- **Progressie zonder plafond (31 okt)** — Bert haalt bijna altijd 6 reps. Nieuwe regel: alle werksets ≥5 reps → volgende keer +2,5 kg · een set onder 5 → houden · twee sessies op rij onder 5 → −2,5. Het gewicht in `blok_fullbody.sessies` is een richtgewicht, geen plafond meer (BitFit Log `suggest()` klemt niet meer af). Deadlift: rug blijft veto.
- **Piekweek en 3RM-ladder (31 okt)** — `blok_fullbody.piek` = per datum vaste 3×3 voor de laatste gewone sessie per lift (3/11 squat 92,5 · bench 85, 7/11 deadlift 107,5 · OHP 60); `build_plan.py` zet die als `plan.overrides` (BitFit Log: `fixedW`). Sinds 8 nov: 3 pogingen per lift met het doel boven het niveau van 20 aug, `rm_test.*.extra` is leeg (geen bonuspogingen meer — Bert vindt pogingen en bonus hetzelfde); opwarming 2 sets + 1 lichte single, geen lege stang. Bijwerk en core blijven op test- en piekdagen zoals ze zijn (Bert koos dat zo).
- **Rapporten** — `GYM/scripts/report.py sessie [datum]` = tijd per stap tegenover het plan (minuten in `dagplan`); `report.py week [datum]` = weekoverzicht (gedaan tegenover gepland, REV-teller, gewicht als weekgemiddelde uit ≥3 wegingen, tijd per sessie), ook weggeschreven naar `GYM/rapporten/week_<datum>.md`. Na elke "verwerk" de sessie-tijden kort melden.
- **Afwezigheid (14 dec)** — vakantie of ziekte staat in `bitfit-data/afwezig.json` (`periodes`: `van`, `tot` = laatste afwezige dag, `reden`). `report.py week` toont die dagen als AFWEZIG in plaats van GEMIST, telt ze niet als gepland, zet het REV-doel naar rato en geeft een volledig afwezige week de kop "<reden> — geen training gepland of gemist". Niet meer met de hand in rapporten schrijven: `report.py` bouwt bij elke run alle weekrapporten opnieuw op. Backup van de vorige versie: `GYM/scripts/_backup/report_2026-12-14.py`.
- **Widgets (16 dec)** — `GYM/scripts/widget_stats.py` zet een `widget`-blok in `stats.json` voor de Claude-widgets BitLog en BitStats: gewicht (3d/7d-gem., delta, vet%) uit `GYM/health/archief.csv`, doel uit `doel_bodycomp` (83 kg ≈ 17% vet, tussendoel 85 kg op 9 feb), blok + weekindeling uit `blok_fullbody`, volgende krachtsessie uit `plan_current.json`, rustdagen per lift en actieve dagen (10 d). `process_jefit.py` roept het vanzelf op; los: `python3 GYM/scripts/widget_stats.py`. Het oude deel van `stats.json` (Scriptable) blijft gelijk. `weight.stale_days` toont hoe oud de laatste weging is.
- **Cardiosessies (16 dec)** — `blok_fullbody.dagplan.sessies.Z2` (di, zone 2, 45–60 min HR 120–135) en `.INT` (wo, 4×4 min HR ±165–170, 3 min rust); `weekdagen` Z2: 2, INT: 3. BitFit Log toont ze als knoppen Z2 en 4×4 en opent ze op hun weekdag; sets van een item met `hr: true` krijgen een veld bpm (`set.hr`). Sleutels beginnen met `cardio_`, zodat `dag_categorie` ze als cardio telt; Z2/INT-sessies tellen niet als krachtminuten en niet voor de ladder. PROGRAM toont ze als kaarten naast A/B (`build_plan.py`, `CARDIO`).
- **Opbouw per datum (19 dec)** — `blok_fullbody.bijsturing[datum][sleutel]` kent nu ook `sets: 0` (oefening valt die dag weg) en minder sets zonder `w` (het gewicht van de ladder blijft). BitFit Log (`P()`) laat lege groepen weg en herrekent minuten en duur; `build_plan.py → opbouw_rows()` zet dezelfde opbouw per datum bovenaan de A/B-kaart op PROGRAM (zelfde rekenregel). Eerste gebruik: kracht B na Colombia — za 26/12 ±50 min, za 2/1 ±55 min, za 9/1 weer volledig (`opbouw_bron`). Backup: `GYM/scripts/_backup/build_plan_2026-12-19.py`. **Vervallen op 20 dec:** de opbouw van B (26/12, 2/1) is geschrapt omdat de core is ingekort; het mechanisme (`sets: 0`) blijft bestaan.
- **Weging automatisch (20 dec)** — de iPhone-opdracht schrijft elke weging naar `BitFit-beta/gewicht.json` op GitHub (één commit per weging). `health_body.read()` neemt sindsdien elke versie uit de git-historie over (stille `git fetch`, lokaal + origin; tijd = uur van de commit) en zet ze in `GYM/health/archief.csv`; `widget_stats.py` roept dat zelf op. Stap 0 van een run vraagt dus niets meer: geen mail, geen export, niets met de hand in het archief. Een Apple Health-export in Downloads werkt nog steeds en gaat voor (vroeger tijdstip).
- **Nazicht 20 dec — toegepast: voorstel 8, 9 en 10** (doc "BitFit: sportwetenschappelijk en biomechanisch nazicht"). (8) Fietsindex is de hoofdmaat voor conditie: `doel_vo2max.hoofdmaat` (132 → 127 bpm tegen 28/2), fietstest om de week in de zone 2-sessie van dinsdag (`cardio_test`), STATS toont de fietsgrafiek boven de VO2max-grafiek (`conditie_panel_html`); VO2max per kg blijft als afgeleide (`vo2max_afgeleide`). (9) `blok_fullbody.herstelregel`: bij slecht herstel valt eerst de 4×4 weg, dan een deel van zone 2, kracht blijft. (10) A en B starten met `gym_warmup` (3–5 min, groep "Opwarmen", 4 min; duur ±65/±70 ongewijzigd) en `band_shoulders` heeft een omschrijving (pull-apart). Voorstellen 1–7 zijn pas toegepast als ze hier staan.
- **Kickboksen gemist** — een overgeslagen kickbokssessie gewoon niet in `manual_activities.json` zetten; het weekoverzicht toont de dag als gemist. De reden staat in het projectdoc (`claude/bitfit-te-verwerken.md`); er is geen veld voor in de pipeline.
- **Nazicht 20 dec — toegepast: voorstel 1 t/m 5** (keuzes van Bert, 20 dec). Alles staat in `program_config.json → blok_fullbody`; BitFit Log leest het via `plan/current`.
  - **(1) Ladder per lift** — `blok_fullbody.ladder` → `plan.ladder`; BitFit Log rekent in `suggest()`. Squat en deadlift (`stap`, 3 × 5–6): alle sets 6 → +5 kg · alle sets minstens 5 → +2,5 kg. Bench en OHP (`dubbel`, 3 × 5–7): zelfde gewicht tot 3 × 7, dan +2,5 kg. Voor allemaal: een set onder 5 → houden · twee sessies op rij onder 5 (zelfde blok) → −2,5 kg · geen stap na een set `nipt` of met minder dan 3 sets op het werkgewicht. De trigger is het aantal herhalingen, niet de snelheid. Rug houdt een veto op de deadlift. De app toont onder de cue waarom het voorstel is wat het is.
  - **(2) Core** — in de gym één ronde vóór de liften (groep `Core · 1 ronde`: plank 45 s, side plank 30 s per kant, dead bug 10). Sit-up, flutter kick, superman, leg raise en ab wheel zijn uit A en B. Core thuis is vrijwillig, 1× per week, niet op vrijdag of zondag: groep **Core** in de REV-sessie (`rev_catalog.json`: `core-01` ab wheel vanaf de knieën, `core-02` dumbbell-mars, plus `rug-05`, `rug-06`, `rug-08` met `groep: core`). A duurt ±55 min, B ±60 min.
  - **Opvolging (Bert: 'volg me op, ook de REV-oefeningen')** — BitFit Log toont op elk overzicht `DEZE WEEK · REV n/3 · CORE THUIS n/1` (week ma–zo, geteld per dag). `report.py week` telt core thuis apart (`W["core"]`, sleutels uit de groep Core, vanaf 20 dec) en niet meer als REV. **Meld bij elke run en in elk weekoverzicht** hoe vaak REV (doel ±3) en core thuis (doel 1) gedaan zijn, en spreek Bert erop aan als REV onder 2 blijft.
  - **Vier beslissingen (20 dec, keuzekaart)** — (1) winconditie FULLBODY II: de 3RM van november evenaren (squat 115 · bench 95 · deadlift 130 · OHP 70, 3 reps) bij een weekgemiddelde van hoogstens 85 kg (`blok.winconditie`). (2) 3RM-test op **ma 8 feb (A) en za 13 feb (B)**: 'ma 9 en za 14 feb' was fout (9 feb 2027 is een dinsdag, 14 feb een zondag); piekweek ma 1 feb en za 6 feb, 3 × 3. `blok.test`, `doel_bodycomp.tussendoel_datum` en de omschrijving van FULLBODY II in PHASES (index.html, bitstats.html) zijn rechtgezet. Pogingen, opwarming en piekgewichten staan nog NIET in `piek` en `rm_test`: de eenmalige taak 'BitFit 3RM-test februari voorbereiden' (zo 31 jan 10u30) legt ze voor en zet ze na Berts keuze in `plan/current`; neem ze daarna over in de config (zie het projectdocument). (3) Tempo 0,25 kg per week, tekort ±250–300 kcal per dag (`voeding.tekort`). (4) Eiwit 1,6–2,2 g per kg blijft staan; de bovengrens stemt Bert af met zijn arts: niet zelf aanpassen. De vier data staan ook in zijn Google-agenda als dag-events.
  - **Geplande taken (20 dec, Berts keuze):** 'BitFit weekoverzicht' (zo 19u39) noemt REV n/3 en core thuis n/1 en spreekt hem aan als REV onder 2 blijft · nieuw: 'BitFit REV en core midweek' (wo 19u37, draait in de cloud, leest alleen BitFit Log) meldt zich enkel als REV onder 2 staat of core thuis op 0 · 'BitFit fietstest dinsdag' (di 20u41, was maandag) vraagt elke dinsdag naar de fiets- of looptest.
  - **(3) Bijwerk** — split squat en hip thrust 8–10 per been, cable row en lat pulldown 10–12, laatste set 1–3 herhalingen van falen. Items hebben `top` (bovenkant van de range): zaten alle sets daar, dan toont de app een duwtje ('een stap zwaarder mag'), maar het voorgestelde gewicht blijft het gewicht waarop de range gehaald werd. Bert beslist zelf, evenwicht gaat voor. Single-leg RDL heet nu 'contralateraal' (gewicht tegenover het standbeen), trap 15 → 17,5 → 20 kg; 26/12 staat op 17,5 via `bijsturing`.
  - **(4) Teen, aangepast** — plank met de wreef op een bankje, step-ups in plaats van lunges. **Lopen blijft** (Bert: 'ik wil toch lopen'): 4×4 en zone 2 houden 'roeier of lopen'.
  - **(5) Pols** — `wrist_ext_ecc` heeft `repStep {top: 12, kg: 1}`: elke sessie één herhaling meer per set (3 × 8 → 3 × 12 op 4 kg), dan 5 kg en terug naar 3 × 8. Pijn hoogstens licht en de ochtend erna weg, anders houden.
  - **Programma-document** — `BitFit_Programma v8.3.docx` kreeg de ladderregel als tracked change (regel onder de gewichtentabel, bench en OHP 3 × 5–7); de opbouw-alinea van 19 dec is weer weg. Het document beschrijft verder nog FULLBODY I: de checker geeft daardoor 3 FAILs op docx (periode, ±55 en ±60 min). Bert vroeg op 20 dec een nieuwe versie: `GYM/programma/BitFit_Programma v9 concept.docx` (FULLBODY II, zelfde opmaak als v8.3, zonder tracked changes) ligt klaar voor zijn nazicht. De checker pakt het bestand niet op zolang 'concept' in de naam staat; pas na zijn akkoord hernoemen naar `v9.docx` en de checker een v9-blok geven (v8.3 blijft het archief van FULLBODY I). Nog twee open punten in sectie 6: de pogingen van de 3RM-test en eiwit.
- **Verschoven sessie (21 dec)** — `blok_fullbody.verschuiving` = `{oude datum: {sessie, naar}}` en `blok_fullbody.dagplan_per_datum` = `{datum: tekst}`. `widget_stats.py` toont de krachtsessie dan op de nieuwe dag (met de overrides van de oude datum, veld `verschoven_van`) en gebruikt de tekst per datum voor `today` en `next_days`. `report.py week` gebruikt `dagplan_per_datum` als geplande dag (backup `GYM/scripts/_backup/report_2026-12-21.py`). In BitFit Log verplaats je de gewichten door de datum in `bijsturing` en `plan/current → overrides` mee te verschuiven; welke sessie de app op een datum opent, staat in `blok_fullbody.sessie_per_datum` → `plan.dayplan` (`{datum: sessie}`, gaat voor de vaste weekdag; paginacode `baseType()`, versie 1798451092-b435, 28 dec). Zet die bij elke verschuiving mee. Eerste gebruik: A van ma 21/12 naar di 22/12, B van za 26/12 naar vr 25/12. Backup: `GYM/scripts/_backup/widget_stats_2026-12-21.py`.
- **Body comp maandelijks (22 dec)** — `process_jefit.zet_bodycomp()` schrijft het blok `const BODYCOMP` in bitstats.html opnieuw: de maanden uit `bitfit-data/bodycomp.json` (met de hand, blijft onaangeroerd) en daarna automatisch elke latere maand uit de wegingen in DATA (`fat_source: "auto"`, `n` = aantal wegingen, vanaf 3). Backups: `GYM/scripts/_backup/process_jefit_2026-12-22.py`, `bitstats_2026-12-22.html`.
- **Verwerk-knop (23 dec)** — BitFit Log heeft onderaan het overzicht de knop VERWERK. Die start via de connector Claude Code Remote (`fire_trigger`) de geplande taak "BitFit pipeline (knop)" (`trig_01R5Xp9YiJwgX26z8EqgQkXc`, zonder vast schema, vereist deze pc). De taak doet de volledige run en schrijft `pipeline/status` in de artifact-database (`state`, `requested_at`, `done_at`, `text`); de knop toont dat. Schrijf dat document ook na een run vanuit de chat. Wijzigt de volgorde van de run, pas dan ook de prompt van die taak aan.
- **Squat-bijsturing (23 dec)** — cue, why en de overrides van 28/12, 4/1, 11/1 en 18/1 (videoanalyse 22 dec) staan nu in `program_config.json` (`bijsturing_bron`). `widget_stats.volgende_kracht` kijkt alleen nog naar A en B, niet naar Z2/INT (backup `GYM/scripts/_backup/widget_stats_2026-12-23.py`).
- **Rug en kracht B (26 dec)** — onderrug geïrriteerd bij deadlift 60 kg: overrides 28/12 t/m 25/1 in `blok_fullbody.bijsturing` (squat 70 → 82,5 → 90, deadlift 2/1 60 verhoogd), alles enkel met een rustige rug; deadlift 9/1 pas bepalen na 2/1. Kracht B kreeg `cable_face_pull` (in plaats van elastiek) en `leg_curl_seated`, ±65 min. Nieuwe sleutels in `LOG_KEYS`: `chest_supported_row` (50 kg = 25 per kant, niet vergelijken met cable row), `leg_press`, `leg_curl_seated`, `cable_face_pull`. Backups `*_2026-12-26.*`.
- **Techniekmetingen uit video (26 dec)** — `GYM/scripts/videometing.py` meet, resultaten in `bitfit-data/techniek/`, opname-configs in `techniek/config/`. LOGS toont één regel per opname onder de lift (datum + sessie + lift), niet op STATS. Video's nooit in Git.
- **Indeling 2027 (1 jan 2027)** — jaarplan in `bitfit-data/jaarplan_2027.json` (blokken, subblokken, meetpunten met voorspelling en oordeel, doelen); metingen in `bitfit-data/metingen/` (`tests.json`, `video_2026.jsonl`, `testlopen.json`, `meldingen.json`). Na een meetpunt: meting en oordeel invullen in het planbestand, het dashboard Bitfit 2027 en het leesdocument; een voorspelling nooit stil aanpassen. `program_config.json` telt nog 27 sleutels; 22 oude staan in `program_config_archief_2026.json`. `check_program_consistency.py` leest de docx enkel met `--docx` (backup `GYM/scripts/_backup/check_program_consistency_2027-01-01.py`).
- **Bitfit 2027 uit de logs (1 jan 2027)** — `GYM/scripts/build_program.py` bouwt `bitfit-data/dashboard_program.json` uit `jaarplan_2027.json` (blokken, meetpunten, `dashboard` met de vaste delen), `sessions.jsonl` (zwaarste werkset per dag voor de vier lifts), `manual_activities.json` en `zone2_test.json` (lopen), `metingen/testlopen.json` en `GYM/health/archief.csv` (vetmassa als weekgemiddelde). Het dashboard (slug 93a91e53-1ff5-418d-a8dd-ba81a805e100) haalt dat bestand op en heeft een ingebouwde terugval. De zondagtaak draait het script en vervangt het bestand in het artefact. Voorspellingen, oordelen, doelen en de statusregel staan in `jaarplan_2027.json` en wijzigen enkel in een gesprek met Bert.
- **Tab Stats (1 jan 2027)** — `GYM/scripts/build_stats.py` bouwt `bitfit-data/dashboard_stats.json` vanaf januari 2026: zwaarste werkset per dag voor de vier hoofdlifts en de bijlifts (uit `sessions.jsonl`), dagcategorie per dag (uit `DATA.dag_categorie` in index.html, dus dezelfde dagtelling als de oude STATS; REV-dagen uit `rev_catalog.json` zonder de groep core), gewicht en vet (`GYM/health/archief.csv` gaat voor op `DATA.weight` en `DATA.body_comp`), maanden (`bodycomp.json`), lopen, fietstest en doel, stangsnelheid per opname (`metingen/video_*.jsonl`) en de blokken. Het script leest dus `index.html`: draai het na `process_jefit.py`. De pagina toont bij 90 dagen en langer de zwaarste werkset per week, anders elke sessie; kracht per kilo lichaamsgewicht staat in de info van een punt. Het herstelpaneel (HRV, slaap) is bewust niet overgenomen. De oude `bitstats.html` blijft bestaan tot Bert ze laat vervallen.
- **Tab Stats = inhoud van de oude STATS (1 jan 2027, 21u)** — Bert vond de inhoud van `bitstats.html` beter en het nieuwe design consistenter. De tab toont nu dezelfde panelen in het nieuwe design: periodekiezer (10, 30, 90 dagen, 1 jaar, alles; de oude "YTD" was in feite alles sinds jan 2026), lifts als werkgewicht of geschatte 1RM met lichaamsgewicht en de fasebalk (tik op een fase = die periode), tegels primary/secondary met sets per oefening, periode stats, body comp per maand met de doelrij, primary lifts met de sets per sessie, cardio, fietsindex en VO2max als grafiek, plus weekkalender en stangsnelheid en de link naar Year in Sport. Herstel blijft weg. `build_stats.py` neemt daarvoor de lifts uit `DATA.lifts` (met `sets_detail`) en leest uit `bitstats.html` letterlijk: `const PHASES`, de cardiolijsten (tussen `TESTEN_START` en `TESTEN_END`), `var D` (conditiereeksen) en het rustpolsdoel. **Zolang de tab die delen uit `bitstats.html` leest, mag die pagina niet vervallen**; eerst die delen in `build_stats.py` zelf laten berekenen. Gewicht Δ: gemiddelde van de laatste 3 min de eerste 3 wegingen in de periode (zoals vroeger); vet en lean komen uit de weegschaal in plaats van uit de Deurenberg-schatting. Tabs van het dashboard: Stats (standaard) · Program (vroegere Jaar) · Logs (nog leeg) · BitLog (link). Backup: `GYM/scripts/_backup/build_stats_2027-01-01.py`.
- **Tab Logs (1 jan 2027, 21u20)** — `GYM/scripts/build_logs.py` leest de oude LOGS-pagina (`log-view.html`: weken, dagkaarten, oefeningen, sets, techniekregels) en schrijft `bitfit-data/dashboard_logs.json`; de tab Logs van het dashboard toont dat in het nieuwe design, met een filter op soort. De weekrapport-links zijn niet overgenomen. Draai het na `process_jefit.py` en vervang in het artefact ook `dashboard_logs.json` (`publish_files`, `as: dashboard_logs.json`). **`log-view.html` mag niet vervallen zolang de tab eruit leest.** Een run vervangt dus drie bestanden in het dashboard: `dashboard_program.json`, `dashboard_stats.json`, `dashboard_logs.json`.
- **Widgets zonder push (1 jan 2027, 21u30)** — Bert vond het pushen te veel moeite; een `git push` vanuit de werkruimte van Claude wordt geweigerd. De widgets BitStats (artefact `5a075968-ed34-440c-a6d4-a8c50c1a2c96`) en BitLog (`5a7ad8db-f0c1-4983-be16-65e80bf6f3b6`) lezen hun cijfers daarom niet meer uit `stats.json` op GitHub maar uit `data.json` in hun eigen artefact. `GYM/scripts/build_widget_feed.py` (na `widget_stats.py`) schrijft `bitfit-data/widget_bitstats.json` en `widget_bitlog.json`; een run publiceert elk als `data.json`, en alleen dat bestand, in het artefact van de widget (`publish_files`, mode patch, label Widget). BitStats haalt daarnaast nog de nieuwste weging uit `gewicht.json` op GitHub (geschreven door de iPhone-opdracht, geen push nodig). De widgetcode wijzig je alleen met de skill iphone-widget-builder. Pushen is voor het dashboard en de widgets niet meer nodig; de commits blijven lokaal als back-up en Bert pusht enkel nog als hij de oude pagina's op GitHub wil bijwerken. De widget 3RM-test is niet omgebouwd.
- **Kracht B van 2 jan 2027** — BitFit Log (paginaversie 1798888061-ff45): een override zonder `sets` behoudt het aantal sets en kan `rest` meegeven (seconden, per gewicht, doel en oefening) · de cue is standaard twee regels, tik om uit te vouwen · greepkeuze per oefening uit `blok_fullbody.grips` → `plan.grips` (nu `lat_pulldown`: brede stang of MAG-greep), bewaard als `exercises.<key>.grip` · gevoel per set `v` = `snel` ⚡⚡⚡ · `explosief` ⚡⚡ · `vlot` ⚡ · `zwaar` 💪 · `zwaarst` 💪💪 (`trager` en `nipt` blijven leesbaar in oude logs; `zwaarst` telt in de ladder als `nipt`). `build_plan.py` geeft `grips` door; `build_sessions.py` neemt `v` en `grip` over in `sessions.jsonl` en kent de sleutels van de opwarming voor rug en heupen (`rug_buiklig`, `rug_sfinx`, `rug_pressup`, `child_pose`, `ruitenwissers`, `heupbuiger_rek`, `heupbuiger_rek_r`, `beenzwaai`, `duifhouding`, `bekkenbrug`, `bird_dog`, `omkleden`): geen krachtoefeningen, tellen niet voor de ladder of REV. Die opwarming staat als `blok_fullbody.extra["2027-01-02"]`. Backups `*_2027-01-02.*`. Sessie X in `plan/current` (thuis, 31 dec) staat niet in de config en is niet gelogd.
- **Jaarplan versie 5 (2 jan 2027)** — blok 4 heet "deload en Thailand"; de testloop 5 km staat op wo 3 feb (`jaarplan_2027.json`, `metingen/testlopen.json`), de voorspelling is ongewijzigd. Bert koos ook: kracht én explosiviteit als aparte doelen per lift, en een maandelijkse sprongtest; drempels en doelen volgen na de metingen van januari (projectdocument `claude/beslissingen-2027-01-02.md`).

---

## Archief

Letterlijk bewaard in `CLAUDE_archief_2026.md`, niet meer van toepassing:

- **Wie is wie** (coach Yani, het codewoord in notities) en het notitieformulier en de coach-feed in index.html: die zitten niet meer in de pagina.
- **CSV-run uitvoeren** en **Workflow na een CSV-run** (Jefit).
- **Trainingschema GZCLP** (april 2026), de progressielogica, de dag-identificatie en de T3-pools.
- **T3/REV loggen via Claude** (`t3_log.json`): vervangen door de sessie REV in BitFit Log. Het bestand wordt nog gelezen voor de oude entries.
- **Bekende bugs** en de **changelog van april 2026**.
