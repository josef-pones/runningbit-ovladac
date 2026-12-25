# Running:bit ovladač

Webová aplikace, která nahrazuje Yahboom aplikaci pro ovládání robotů ze stavebnice Running:bit (deska Super:bit + micro:bit) přes Bluetooth. Funguje v Chrome na Androidu (i na novém) a v Chrome nebo Edge na počítači. Na iPhonu nefunguje, Safari neumí Web Bluetooth.

## Použití

1. Do micro:bitu nahraj původní hex „Bluetooth APP control“ pro svého robota z
   [YahboomTechnology/Running-bit](https://github.com/YahboomTechnology/Running-bit/tree/master/3.Robot%20course).
   Po zapnutí ukáže micro:bit písmeno **S**.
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
| `1`–`8`, `B1`–`B5` | tóny C4–C5, C#5, D#5, F#5, G#5, A#5 |

Klávesy `1`–`4` navíc hýbou servem na S1, u každého robota jinak:

| Robot | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| A Pretty car | 0° | 60° | – | – |
| B Robot with clip | 0° | 60° | – | – |
| C Proficient Carrier | 60° | 120° | 180° | – |
| D Skilled remover | −5° (min 60°) | +5° (max 240°) | až na 60° | až na 240° |
| E Mobile shooter | 135° | 105° | – | – |

Tón blokuje micro:bit asi půl sekundy, proto aplikace drženou klávesu opakuje nejvýš jednou za 550 ms.

## Soubory

- `index.html`, `app.js`: celá aplikace (bez knihoven a bez buildu).
- `sw.js`, `manifest.webmanifest`: instalace na plochu a běh offline.
- `tools/make_icons.py`: vygeneruje `icon-192.png` a `icon-512.png`.
