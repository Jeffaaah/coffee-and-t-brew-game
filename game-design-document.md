# Coffee & Tea Brew Game - Game Design Document

## High Concept
Een chaotische 2-speler lokale co-op game in de stijl van Overcooked, waar spelers samenwerken om koffie en thee drankjes te maken in verschillende thematische locaties. Focus op snelheid, samenwerking en tijdmanagement met 16-bit pixel art esthetiek.

---

## Core Features

### 🎮 Gameplay Type
- **Genre**: Co-op time management / Party game
- **Players**: 2 spelers (lokale co-op)
- **Perspective**: Top-down/isometric view
- **Art Style**: 16-bit pixel art

### 🎯 Core Loop
1. **Order verschijnt** op scherm (bijv. "Chai Latte")
2. **Spelers verzamelen ingrediënten** en gebruiken stations
3. **Drankje bereiden** in meerdere stappen (medium complexiteit)
4. **Serveren** binnen tijdslimiet
5. **Score** gebaseerd op snelheid + correct drankje

---

## Drankjes Systeem

### Complexiteit: Medium (5-7 stappen)

#### Basis Stappen per Drankje Type:
1. **Water koken/verhitten** (koffiezetapparaat of waterkoker)
2. **Juiste base kiezen** (koffiebonen, thee blend, espresso)
3. **Brouwen/trekken** (timer bewaken - te lang = verbrand/bitter)
4. **Melk kiezen** (regulier, haver, soja, amandel)
5. **Melk opschuimen** (optioneel, voor cappuccino's/latte's)
6. **Toevoegingen** (suiker, siroop, toppings)
7. **Serveren** in juiste beker/glas

### Launch Drankjes (Start met ~8-10 varianten)

#### Koffie Drankjes:
- **Espresso** (simpel: water + bonen + serveren)
- **Cappuccino** (medium: espresso + melk opschuimen + serveren)
- **Havermelk Cappuccino** (variatie op cappuccino)
- **Frappuccino** (complex: koffie + ijs + blenden + slagroom)
- **Latte** (espresso + warme melk + serveren)

#### Thee Drankjes:
- **Zwarte Thee** (simpel: water + thee + trekken)
- **Groene Thee** (simpel, andere temperatuur)
- **Chai Latte** (medium: chai thee + gekruide melk + opschuimen)
- **Ijsthee** (thee + ijs + citroen/mint)
- **Bubble Tea** (thee + melk + tapioca parels)

### Foutmarges:
- ❌ **Verkeerde ingrediënten** = klant weigert
- ⏰ **Te lang gebrouwen** = verbrand (moet weggooien)
- 🥶 **Verkeerde temperatuur** = ontevreden klant (halve punten)
- ⚡ **Perfect & snel** = bonus punten + combo multiplier

---

## Level Design & Progression

### Progressie: Lineair
Spelers doorlopen levels één voor één. Elk level introduceert nieuwe elementen.

### Thematische Locaties (8-12 levels voor launch)

#### World 1: "De Stad" (Tutorial + Basis)
1. **Urban Coffee Shop** - Klein, overzichtelijk (tutorial level)
2. **Modern Specialty Bar** - Meer stations, beide spelers nodig
3. **Kantoor Koffiebar** - Rush hours, veel orders tegelijk

#### World 2: "Op Reis"
4. **Treinstation Kiosk** - Langwerpige layout, veel lopen
5. **Luchthaven Lounge** - Meerdere serveerpunten
6. **Food Truck Festival** - Beperkte ruimte, slim organiseren

#### World 3: "Vakantie Vibes"
7. **Strand Beach Bar** - Ijsdrankjes focus
8. **Berg Chalet** - Warme drankjes, winter thema
9. **Camping Koffiekar** - Compact, outdoor setting

#### World 4: "Specialty Shops"
10. **Vintage Theehuisje** - Thee focus, elegante drankjes
11. **Hipster Roastery** - Complexe koffies, artisanaal
12. **Final Boss Café** - Alle drankjes, maximale chaos

### Level Elements (Stabiel voor nu)
- **Vaste layouts** - Geen bewegende platforms (nog niet)
- **Verschillende station plaatsingen** - Spelers moeten slim verdelen
- **Obstakels** - Tafels, decoraties die beweging beperken
- **Meerdere serveerpunten** - In latere levels

---

## Score & Fail System

### Tijdslimiet per Bestelling
- Elke order heeft een **timer** (bijv. 60-90 seconden)
- Timer loopt af = **order mislukt**, klant vertrekt boos
- 💔 **3 gemiste orders** = level failed

### Snelheidsbonus
- ⚡ **< 30 sec**: +100 bonus punten
- ⚡ **30-45 sec**: +50 bonus punten  
- ⚡ **45-60 sec**: Standaard punten
- ⚡ **> 60 sec**: Minimale punten (maar nog steeds gelukt)

### Combo System
- Opeenvolgende orders **zonder fouten** = combo multiplier
- 3 orders = 1.5x punten
- 5 orders = 2x punten
- 10 orders = 3x punten
- **Gemiste order** = combo reset

### Ster Systeem (Optioneel)
- ⭐ **1 Ster**: Level gehaald (basis score)
- ⭐⭐ **2 Sterren**: Goede score (weinig fouten)
- ⭐⭐⭐ **3 Sterren**: Perfecte run (hoge combo + snelheid)

---

## Controls (2 Spelers, Controllers)

### Speler 1 & 2:
- **Left Stick**: Bewegen
- **A Button**: Interactie (pak ingrediënt, gebruik station, serveer)
- **B Button**: Item neerzetten/droppen
- **X Button**: (Toekomstig: gooien zoals Overcooked)
- **Y Button**: (Optioneel: snel swappen tussen items)

### UI Elementen:
- **Bovenkant scherm**: Actieve orders met timers
- **Hoeken**: Speler scores & combo meter
- **Boven stations**: Interactie prompts ("Press A")

---

## Stations & Kitchen Layout

### Basis Stations (Elk level):
1. **Ingrediënten Racks** - Koffiebonen, thee, melk types
2. **Espresso Machine** - Voor espresso based drinks
3. **Waterkoker** - Voor thee
4. **Melkschuimer** - Voor cappuccino's/latte's
5. **Blender** - Voor frappuccino's/smoothies
6. **Afwasbak** - Vuile bekers schoonmaken
7. **Serveer Counter** - Orders afgeven

### Optionele Stations (Later levels):
- **Ijsmachine** - Voor ijsdrankjes
- **Tapioca Maker** - Voor bubble tea
- **Slagroom Dispenser** - Voor toppings
- **Siroop Station** - Voor smaken

---

## Art & Audio Direction

### Visual Style: 16-bit Pixel Art
- **Character Design**: Cute barista characters (customizable?)
- **Animations**: 
  - Idle, walk, carry item
  - Brewing/pouring animations
  - Happy/stressed expressions
- **Color Palette**: Warm, inviting (browns, creams, pastels)
- **Thematic Variation**: Elk level unieke color scheme

### Audio:
- **Upbeat Background Music** - Per thema verschillend
- **SFX**: 
  - Espresso machine hiss
  - Pouring sounds
  - Timer ticking (urgency)
  - Happy/sad customer sounds
- **Tension Music**: Wanneer meerdere timers bijna aflopen

---

## Technical Considerations

### Platform Target (Start)
- **PC** (Steam)
- **Nintendo Switch** (ideaal voor couch co-op)
- **Controller support**: Essentieel

### Engine Options:
- **Unity** - Veel 2D pixel art support
- **Godot** - Gratis, open source, goede 2D tools
- **GameMaker** - Gespecialiseerd in 2D

---

## Future Expansion Ideas
*(Niet voor MVP, maar wel vermelden)*

### Phase 2: Dynamische Elementen
- Bewegende platforms
- Splitsende keukens
- Rush hour mechanics (meer orders tegelijk)
- Random events (ingredient shortage, power outage)

### Phase 3: Extra Content
- **Meer drankjes** (matcha latte, nitro cold brew, etc.)
- **Character customization** (skins, outfits)
- **Daily challenges** (leaderboards)
- **New worlds** (fantasy settings, space café)

### Phase 4: Multiplayer Expansion
- **Online co-op** (vrienden op afstand)
- **Versus mode** (2v2 café battle)
- **Endless mode** (survival, steeds sneller)

---

## Success Metrics

### MVP Goals:
- ✅ **Core loop is fun** - Samenwerking voelt bevredigend
- ✅ **8-10 drankjes** werken goed
- ✅ **10-12 levels** met goede variatie
- ✅ **Replayability** door score chase
- ✅ **"One more round"** factor

### Target Audience:
- **Couch co-op fans** (Overcooked, Moving Out spelers)
- **Casual gamers** die van party games houden
- **Koffie/thee liefhebbers** (thematische appeal)
- **Leeftijd**: 10+ (family friendly)

---

## Development Priorities

### Phase 1: Prototype (Week 1-2)
1. Engine setup (Unity/Godot/GameMaker) + project structure
2. Basis movement & controls (2 spelers)
3. 1 drankje volledig werkend (bijv. espresso: water → bonen → serveer)
4. Order systeem + timer mechaniek
5. 1 test level met basis stations
6. Score systeem basis (punten + timer)

**Met AI**: Code generatie, rapid prototyping, debugging hulp → **2 weken**

### Phase 2: Core Content (Week 3-6)
1. 8-10 drankjes implementeren (alle mechanics)
2. 6-8 levels bouwen (verschillende layouts testen)
3. Pixel art assets - character sprites, stations, items
   - *AI tools: pixel art generatie, sprite sheets, animations*
4. Basic SFX en achtergrondmuziek (loops per thema)
5. UI/UX implementatie (order display, timers, scores)
6. Station interactie polish

**Met AI**: Asset generatie, code templates, balancing scripts → **4 weken**

### Phase 3: Polish & Testing (Week 7-8)
1. Balancing (timers, scores, difficulty curve per level)
2. Finaliseer alle 10-12 levels
3. Bug fixes & optimalisatie
4. Playtesting met vrienden/familie
5. Controller support optimaliseren
6. Menu's, pause, level select

**Met AI**: Testing automation, bug fixing, polish → **2 weken**

---

## Realistische Timeline: **8-10 weken tot MVP**
*(Met AI-assistentie voor code, assets, debugging)*

**Wat versnelt AI:**
- ✅ Code generatie (movement, state machines, UI)
- ✅ Pixel art prototyping & sprite sheets
- ✅ Sound effects generatie
- ✅ Debugging & optimalisatie
- ✅ Balancing scripts & analytics

**Wat nog handmatig werk is:**
- 🎨 Finesse in pixel art (character charm)
- 🎮 Gameplay feel tuning (juice, timing)
- 🎵 Muziek compositie (kan AI helpen, maar menselijke touch)
- 🧪 Playtesting & feedback verwerken

---

## Next Steps

1. **Maak een prototype** - Test de core loop met 1 drankje
2. **Art style test** - Maak een mockup van een level in pixel art
3. **Playtest early** - Vind je samenwerking fun?
4. **Iterate op feedback** - Pas timers/moeilijkheid aan

---

*Document Version 1.0 - Gebaseerd op brainstorm sessie*