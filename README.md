# Running:bit ovladač

Webová aplikace, která nahrazuje Yahboom aplikaci pro ovládání robotů ze stavebnice Running:bit (deska Super:bit + micro:bit) přes Bluetooth. Funguje v Chrome na Androidu (i na novém) a v Chrome nebo Edge na počítači. Na iPhonu nefunguje, Safari neumí Web Bluetooth.

## Použití

1. Do micro:bitu nahraj upravený hex pro svého robota ze složky `hex/` (odkazy ke stažení jsou i přímo v aplikaci).
   Po zapnutí ukáže micro:bit písmeno **S**. Původní hexy od Yahboomu fungují taky, jen v nich nepůjde servo.
2. Otevři aplikaci v Chrome, vyber robota a klikni na **Připojit**. Vyber svůj „BBC micro:bit“.
   Párování není potřeba. Po připojení se na micro:bitu ukáže úsměv.
3. Aplikaci si můžeš přidat na plochu (Chrome → ⋮ → Přidat na plochu / Nainstalovat).

## Příkazy

Aplikace posílá přes Bluetooth UART (`6E400001-B5A3-F393-E0A9-E50E24DCCA9E`, zápis do `6E400003…`) krátké texty ukončené `#`. Hex soubory je čtou přes `bluetooth.uartReadUntil("#")`.

| Příkaz | Co dělá |
|---|---|
| `A` `B` `C` `D` | dopředu, dozadu, doleva, doprava (motory M1 a M3 na plný výkon) |
| `0` | stop |
| `G` `H` `I` `J` `K` `L` | RGB světla: červená, zelená, modrá, žlutá, indigo, fialová |
| `M` | zhasnout světla |
| `N` `P` `Q` `R` `W` | efekty: běžící světlo, kolotoč barev, dýchání, náhodná barva, vypnout efekt |
| `S` `T` `U` `V` | obrázek na displeji: domeček, zlobivý, nota, úsměv |
| `Y` | zhasnout displej a zastavit blikání lebky (jen upravené hexy) |
| `E` + 5 znaků | vlastní obrázek 5×5: každý znak je jeden řádek v base32 (`0`–`9`, `A`–`V`), levý sloupec = 16, např. `E0A0HE` je úsměv (jen upravené hexy, v16+) |
| `Z` | lebka bliká na displeji, dokud nepřijde jiný obrázek nebo se telefon neodpojí (jen upravené hexy) |
| `1`–`8`, `B1`–`B5` | tóny C4–C5, C#5, D#5, F#5, G#5, A#5 |
| `X1`–`X4` | servo na S1 bez zvuku (jen upravené hexy), u každého robota jinak, viz níže |

V původních programech od Yahboomu hýbaly servem klávesy klavíru `1`–`4` a zároveň hrály tón.
Upravené programy v `hex/` mají pro servo tiché příkazy `X1`–`X4` a klavír už jen hraje:

| Robot | X1 | X2 | X3 | X4 |
|---|---|---|---|---|
| A Pretty car | 0° | 60° | – | – |
| B Robot with clip | 0° | 60° | – | – |
| C Proficient Carrier | +5° (max 265°) | −5° (min 135°, lopata na zemi) | na 135° (na zem) | na 265° (úplně nahoru) |
| D Skilled remover | −5° (min 60°) | +5° (max 240°) | až na 60° | až na 240° |
| E Mobile shooter | 135° | 105° | – | – |

Tón blokuje micro:bit asi půl sekundy, proto aplikace drženou klávesu klavíru opakuje nejvýš jednou za 550 ms.

## Upravené programy (`hex/`)

Každá složka `hex/A`–`hex/E` obsahuje zdrojový projekt MakeCode (`main.ts`, `pxt.json`) a sestavený `.hex`
pro micro:bit V1 i V2. Hex jde otevřít i v MakeCode (Importovat → soubor) a dál upravovat.
Projekty používají rozšíření [josef-pones/SuperBit](https://github.com/josef-pones/SuperBit) s českými bloky.

Jak se vyrobí:

1. `tools/make_projects.py` vezme programy vytažené z původních hexů a přesune servo na `X1`–`X4`.
2. `tools/build_hex.sh` je sestaví přes PXT CLI ve verzi MakeCode 3.0.63, stejné jako původní programy od Yahboomu
   (návod na přípravu je v hlavičce skriptu). Novější MakeCode (v9) na micro:bitu V2 spadne s chybou 070,
   když se při připojeném Bluetooth zahraje tón.

## Soubory

- `index.html`, `app.js`: celá aplikace (bez knihoven a bez buildu).
- `sw.js`, `manifest.webmanifest`: instalace na plochu a běh offline.
- `tools/make_icons.py`: vygeneruje `icon-192.png` a `icon-512.png`.
- `tools/make_projects.py`, `tools/build_hex.sh`: upravené programy pro micro:bit.
