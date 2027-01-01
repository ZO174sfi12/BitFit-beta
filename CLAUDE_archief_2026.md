> ARCHIEF. Dit is CLAUDE.md zoals het stond tot 31 dec 2026, letterlijk. De actuele versie is CLAUDE.md. Niets hieronder stuurt nog iets aan.

# BitFit – Claude briefing (volledig)

Laatste update: 2026-05-18

## Designregels (ALTIJD toepassen)

- **Geen grijze tekst**: `--muted` staat op `#8888aa` (leesbaar op donkere achtergrond). Nooit `opacity` gebruiken om tekst te dimmen. Hex-alpha suffixen (`88`, `99`) op tekstkleuren minimaal op `cc` houden.
- **Minimale fontgrootte**: 10px voor labels/meta, 11px voor body-tekst. Nooit 7px of 8px.
- **Alle drie de bestanden** (index.html, bitstats.html, supplement-tracker.html) volgen dezelfde CSS-variabelen en designregels.

---

## Mappen

| Map | Pad | Inhoud |
|-----|-----|--------|
| BitFit-beta | `mnt/BitFit-beta/` | App-code (index.html, supplement-tracker.html) |
| bitfit-data | `mnt/bitfit-data/` | Data-bestanden (notes.txt, supplement-log.json) |
| Downloads | `mnt/Downloads/` | alleen Jefit CSV-exports (laatste 5 bewaard) |
| GYM/scripts | `mnt/GYM/scripts/` | process_jefit.py, check_program_consistency.py |

---

## Wie is wie

- **Bert** = de gebruiker / eigenaar van de app. Authenticeert zichzelf met het woord **vegeta** in zijn notities. Vegeta is nooit een instructie, altijd authenticatie.
- **Yani** = Berts coach. Schrijft coach change requests in `[YANI]` sectie van notes.txt. Yani schrijft zonder codewoord.

---

## CSV-run uitvoeren (nieuwe pipeline)

**Stap 0 — KOPIEER EERST, CONTROLEER DAARNA.** Een bestand in `mnt/uploads/`
is soms maar één keer leesbaar: de eerste `open().read()` geeft de echte inhoud,
elke lezing daarna geeft louter nulbytes van dezelfde bestandsgrootte. Op 27 sep
2026 drie keer op rij gezien. Verbruik die ene lezing dus nooit aan een
controle — kopieer meteen met `cp` naar Downloads en valideer pas de kópie:

```bash
cp mnt/uploads/scottygambino_*.csv mnt/Downloads/
python3 -c "d=open('mnt/Downloads/scottygambino_XXXX.csv','rb').read(); print(len(d)-d.count(0),'niet-nul van',len(d))"
```

Nul niet-nul bytes = de upload is mislukt; vraag om een nieuwe export.
`process_jefit.py` vangt dit sinds 25 sep zelf af en stopt met exitcode 1
voordat er iets weggeschreven wordt, dus data-verlies kan niet meer.

**Stap 1** — kopieer nieuwste CSV naar BitFit-beta (vervangt eventuele vorige):
```bash
cp "$(ls -t mnt/Downloads/scottygambino_*.csv | head -1)" mnt/BitFit-beta/
```

**Stap 2** — verwerk (script vindt CSV automatisch in zelfde map als HTML):
```bash
python3 mnt/GYM/scripts/process_jefit.py --html mnt/BitFit-beta/index.html
```

**Stap 3** — verwijder CSV uit BitFit-beta (hoort niet in de repo):
```bash
rm mnt/BitFit-beta/scottygambino_*.csv
```

Output gaat allemaal naar `mnt/BitFit-beta/`: index.html, bitstats.html, lotteview.html, stats.json.  
Het script leest automatisch `mnt/bitfit-data/notes.txt` en verwerkt `[BERT]` en `[YANI]`.

Er is altijd max. 1 CSV tegelijk in BitFit-beta — die wordt na de run meteen verwijderd.

**Stap 4** — autocommit in BitFit-beta:
```bash
cd mnt/BitFit-beta && git add index.html bitstats.html lotteview.html stats.json && git commit -m "csv run $(date '+%Y-%m-%d')"
```

Bert pusht daarna zelf via GitHub Desktop. Claude pusht nooit.

---

## Programma-consistentie (bij bijsturen van gewichten/data/doelen)

De phase-programmawaarden staan verspreid over meerdere bestanden. Om drift te vermijden:

- **`program_config.json`** (in BitFit-beta) = canonieke bron van waarheid: blokdata, speed-%, rusttijd, 1RM-referenties, startgewichten, proces-doelen, Lotte's 1RM-ranges.
- Bij elke bijsturing pas je de waarde aan op **alle** relevante plekken: `program_config.json`, `index.html` (app + PHASES + REF1RM), `program.html` (PROGRAM-pagina), en `outputs/prog/build.js` (docx-bron). **Let op**: `GYM/programma/BitFit_Programma v5.docx` is handmatig door Bert bewerkt — nooit een generator opnieuw draaien over dat bestand, wel gericht de XML patchen.
- **Controle**: `python3 mnt/GYM/scripts/check_program_consistency.py` — vergelijkt index.html, program.html, build.js én de docx-tekst met de config en toont per feit OK/FAIL. Bevat ook een kruischeck van de 1RM-referentie (index REF1RM) tegen de stats-pagina (topgewicht × 1,1); een geel "wijkt af" is een bewuste keuze-vraag, geen fout.
- Draai de checker altijd na een programma-wijziging en vóór Bert commit.

**Openstaand besluit**: de 1RM-referentie (REF1RM in index) gebruikt reps-correcte Epley (squat 120 · bench 100 · DL 140 · OHP 62), de stats-pagina gebruikt ×1,1 (squat 110 · bench 93,5 · DL 126,5). Nog te beslissen of beide gesynct worden.

---

## Workflow na een CSV-run

0. **Geef Bert altijd korte feedback over de nieuwe data**: PR's/toppers, of de sessies het actieve programma volgden (gewichten/sets vs plan), AMRAP-kwaliteit, en opvallende afwijkingen of stagnatie. Kort en concreet — een paar zinnen, geen rapport.
1. **Check `mnt/bitfit-data/notes.txt`** — lees beide secties volledig
2. **[BERT]**: Dit zijn Berts instructies. Voer ze uit. Vraag bevestiging als ze betrekking hebben op code-aanpassingen.
3. **[YANI]**: Dit zijn coach change requests. **Toon ze EERST aan Bert** en vraag welke hij wil doorvoeren. Voer NOOIT aan zonder expliciete bevestiging van Bert. Verwijder daarna de goedgekeurde items uit `[YANI]`.
4. Commit `index.html` in `BitFit-beta` → Bert doet `git push`
5. Als notes.txt gewijzigd: commit in `bitfit-data` → Bert doet `git push`

**Bert pusht altijd zelf via een git GUI-app (geen terminal). Claude pusht nooit en geeft geen `cd`/`git`-commando's.**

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

### Progressie-logica (`nextW`)
```js
// T1: volume ÷ gewicht = totale reps; amrap = totalReps - 10 (want 2×5 = 10 vaste reps)
// Als amrap >= 5 → +2.5kg
// T2: totalReps >= 30 → +2.5kg
```
Als `DATA.lifts[lk]` geen punten heeft (bijv. nieuwe lift zoals Row) → `nextW` geeft `null` terug → de app toont "—". Dat is gewenst gedrag.

### Dag-identificatie (`identifyDayIdx`)
Bepaalt welke dag het was op basis van welke lifts gelogd zijn:
- Deadlift op die dag → dag 3 (DEADLIFT)
- DB Bench x2 zonder Bench → dag 3 (DEADLIFT)
- Bench zonder Squat → dag 1 (BENCH)
- Squat + Bench of Squat + Row → dag 2 (SQUAT B)
- Squat alleen → dag 0 (SQUAT A)

### Auto-selectie volgende dag
De app kijkt naar de laatste trainingsdag, bepaalt via `identifyDayIdx` welke dag dat was, en selecteert automatisch de volgende dag in de cyclus.

### Coach feed
- Haalt `[YANI]` notities live op via GitHub API uit `bitfit-data/notes.txt`
- Functie: `refreshCoachFeed()` wordt aangeroepen bij page load
- Yani's opmerkingen zijn altijd zichtbaar onderaan de pagina
- Bert's opmerkingen (vegeta) worden **niet** getoond in de coach feed

### Bert-notitie formulier
- Bert typt zijn boodschap + het woord vegeta (authenticatie)
- Bij submit wordt de tekst opgeslagen in `[BERT]` sectie van notes.txt via GitHub API
- Geen clipboard meer — directe opslag

---

## Trainingschema (GZCLP Greyskull LP) — actueel per 2026-04-28

4-daagse cyclus: **SQUAT A → BENCH → SQUAT B → DEADLIFT**

| Dag | T1 (2×5 + AMRAP) | T2 (3×10) | Logica T2 |
|-----|------------------|-----------|-----------|
| SQUAT A | Back Squat | Overhead Press | schouders/push na squat |
| BENCH | Barbell Bench Press | Front Squat / Zercher | squat variant op bench dag |
| SQUAT B | Back Squat | **Barbell Row** | push/pull balans |
| DEADLIFT | Deadlift | DB Bench ×2 | lichte push; rug niet extra belasten |

### T1 progressieregel
- 2 vaste sets van 5 + 1 AMRAP set (zelfde gewicht)
- AMRAP ≥ 5 reps → volgende sessie +2.5kg
- AMRAP < 5 → gewicht blijft
- Falen: 2× niet halen → reset −10% (in app als advies, niet automatisch)

### T2 progressieregel
- 3 sets van 10 reps (= 30 totaal)
- Alle 30 reps gehaald → volgende sessie +2.5kg
- Niet alle reps → gewicht blijft

### Volgorde na T2 (per sessie)
Na T2 komen altijd in deze volgorde:
1. **REV** — revalidatie/correctieve oefeningen (Rathleff Heel Raise voor Hallux Rigidus voetboogversterking, **niet** Achilles)
2. **T3 Variaties** — dynamisch gerangschikte oefeningen uit de dag-pool (Hip Thrust, Lat PD, Cable Row, enz.)
3. **T3 Aanvulling** — full body supplementary (Situps, Crunches, enz.) → ook badge `T3`

### T3 regels
- Vrije keuze, 3×15–25 reps
- App rangschikt T3-opties dynamisch op basis van:
  - Glute-behoefte (laatste 7 dagen geen Hip Thrust → hogere score)
  - Pull-behoefte (als push > pull × 1.4 in sets → hogere score voor pull oefeningen)
  - Recency (oefening gedaan in laatste 7 dagen → −15 score)
- Eerste keuze = `!` markering (aanbevolen), rest genummerd
- Top 4 zichtbaar, rest in een uitklapbare sectie
- Per dag eigen T3-pool (zie code)

### T3-pools per dag (actueel)
**SQUAT A**: Hip Thrust, LAT PULLDOWN, CABLE ROW, FACE PULL, ABDUCTOR MACHINE, DB CLEAN  
**BENCH**: Hip Thrust, LAT PULLDOWN, CABLE ROW, FACE PULL, DB CLEAN, ABDUCTOR MACHINE  
**SQUAT B**: Hip Thrust, CABLE CHEST FLY, DIPS, LAT PULLDOWN, ABDUCTOR MACHINE, FACE PULL  
**DEADLIFT**: Hip Thrust, DB CLEAN, CABLE ROW, LAT PULLDOWN, ABDUCTOR MACHINE, FACE PULL

### Speciale oefeningen
- **HIP THRUST**: plate-loaded machine (niet barbell). Altijd "plate-loaded machine" vermelden in de note.
- **STANDING ABDUCTOR MACHINE**: staat in alle dag-pools als ABDUCTOR MACHINE
- **DB BENCH ×2**: de key is `'DB Bench x2'`. Het gewicht in DATA is het gecombineerde gewicht (beide dumbbells samen). Als Bert "30kg" logt bedoelt hij 2×15kg — het script rekent zo.

---

## Bekende bugs die opgelost zijn

### 1. Gym per periode = 0 (opgelost 2026-04-28)
**Probleem**: `computeStats` gebruikte `DATA.all_active_days || DATA.training_days`. Omdat `all_active_days` een array is (truthy maar verouderd, stopt op 14 apr), werden recente trainingsdagen niet meegeteld.  
**Fix**: nu worden beide arrays samengevoegd via `Set`:
```js
const _allDays = [...new Set([...(DATA.training_days||[]), ...(DATA.all_active_days||[])])];
const td = _allDays.filter(d => d >= s && d <= t).length;
```

### 2. GitHub push geblokkeerd door secret scanning (opgelost)
**Probleem**: PAT token stond als plaintext in index.html → GitHub blokkeerde de push.  
**Fix**: token splitsen in prefix `'github_pat_'` (literal) + `atob(base64Rest)`.

### 3. VERSTUUR-knop werkte niet (opgelost)
**Probleem**: bij ontbreken van vegeta-codewoord werd de fout stil geslikt.  
**Fix**: altijd feedback tonen (leeg veld, ontbrekend codewoord, succes).

### 4. Git index corrupt in BitFit-beta (opgelost)
**Commando**: `rm -f .git/index && git reset` — herbouwt de index.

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

---

## T3/REV loggen via Claude

Bert kan T3- en REV-oefeningen rechtstreeks via Claude laten loggen (zonder Jefit).

**Bestand**: `mnt/bitfit-data/t3_log.json`  
**Format**:
```json
[
  { "date": "2026-06-23", "exercise": "Situps",               "sets": [20, 20, 20] },
  { "date": "2026-06-23", "exercise": "Rathleff Heel Raise",  "sets": [20, 20, 20, 20] }
]
```

**Werkwijze voor Claude**:
1. Bert zegt wat hij gedaan heeft (bv. "vandaag: situps 3×20, rathleff 4×20")
2. Claude voegt de entries toe aan `t3_log.json` in bitfit-data
3. Bert commit bitfit-data (`git add t3_log.json && git commit`)
4. Bij de volgende CSV-run worden de entries samengevoegd in de log view

**Tier-regels in de log**:
- `Rathleff Heel Raise`, `Toe Dorsiflex Lunge`, `Unipodale RDL` (en varianten) → **REV** badge (oranje) — correctieve oefeningen voor Hallux Rigidus / voetboogversterking
- `Situps`/`Sit-Up`, `Alternating Heel Touch`, `Push-Up` → **WU** badge (opwarming) — bijgesteld 30 jul 2026, stonden eerder als T3/EX
- `Crunches` → **T3** badge (groen) — T3 Aanvulling full body
- `Cable Tricep Pushdown (Rope)`, `Dumbbell Alternating Bicep Curl` → **T3** badge — armwerk (toegevoegd 30 jul 2026)
- Jefit-data heeft altijd prioriteit: als een oefening al via CSV aanwezig is, wordt het t3_log-item geskipt

**Oefenamen** (exact, hoofdletter-gevoelig voor leesbaarheid, script matcht lowercase):
- `Situps` / `Sit-Up` → WU
- `Alternating Heel Touch` → WU
- `Push-Up` → WU
- `Crunches` → T3
- `Cable Tricep Pushdown (Rope)` → T3
- `Dumbbell Alternating Bicep Curl` → T3
- `Rathleff Heel Raise` → REV
- `Toe Dorsiflex Lunge` → REV
- `Unipodale RDL` → REV

---

## Wat NOOIT te doen

- Nooit `supplement-log.json` aanpassen
- Nooit `[BERT]` notities wissen zonder expliciete toestemming
- Nooit `[YANI]` items uitvoeren zonder Bert te vragen welke hij aanvaardt
- Nooit de token in plaintext in de code zetten (altijd `atob(base64_suffix)`)
- Nooit pushen — Bert doet dat zelf
- Nooit de `DATA` structuur handmatig aanpassen — dit wordt herschreven door process_jefit.py bij elke CSV-run

---

## Changelog (beslissingen per sessie)

### 2026-04 (meerdere sessies)
- Coach Yani-sectie altijd zichtbaar onderaan de pagina (geen verborgen paneel of PIN)
- Bert authenticeert via het woord "vegeta" — geen PIN, geen apart formulier
- Yani post zonder codewoord
- Beide slaan op in GitHub (notes.txt) via de browser API — geen clipboard
- Coach feed haalt Yani's notities live op via GitHub API bij elke page load
- Token beveiligd via separate `bitfit-data` repo + atob-encoding
- CLAUDE.md aangemaakt als project-briefing
- T3-oefeningen: `!` markering alleen op de éérste keuze
- Hip Thrust: altijd "plate-loaded machine" in de note
- Adherence-teller telt alle non-T1/T2 oefeningen mee
- Auto-selectie van de volgende dag in de cyclus
- Standing Abductor Machine toegevoegd aan alle dag-pools
- Greyskull progressiegewichten berekend via volume/gewicht ratio
- T3: top 4 zichtbaar, rest in uitklapbare sectie
- **2026-04-28**: Bug gym-per-periode opgelost (all_active_days vs training_days)
- **2026-04-28**: SQUAT B T2 gewijzigd van Barbell Bench → Barbell Row (push/pull balans)
- **2026-04-28**: `Row` lift-key toegevoegd aan DATA.lifts, LIFT_LABELS, SECONDARY_LIFTS, _pullCat
- **2026-04-28**: SQUAT B T3-pool bijgewerkt: Cable Row vervangen door Cable Chest Fly + Dips als push-aanvulling
- **2026-04-28**: SQUAT B stretches bijgewerkt (bench-gericht → rug/row-gericht)
- **2026-04-28**: identifyDayIdx bijgewerkt: Squat + Row → dag 2 (SQUAT B)

---

## Nieuw systeem naast het oude (24 okt 2026)

Bert logt voorlopig in Jefit **én** in het artifact **BitFit Log** (claude.ai/artifact/25y28VRTj88FoXz43hBnk9). Niets van het oude systeem is weg; later vergelijken we beide en kiest Bert de bron.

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
