# Word Pets

A spelling game for the iPad. The child looks after a pet (rabbit, cat or giraffe) and earns coins by practising the week's spellings. Coins buy food, drinks and clothes for the pet.

Everything is stored on the device: no account, no server, no analytics. Words and recordings move between devices as a file sent by AirDrop.

## What's in it

- **Practise**: look, say, cover, write, check. Five words at a time, trickiest first.
- **Quiz**: hear the word, a sentence, then the word again; spell it. The target is last score plus one.
- **Writing**: tasks done on paper, approved by a grown-up.
- **Shop and dress up**: 117 items. Food and drinks fill the pet's meters; hats, glasses, neckwear and toys are kept.
- **Seasonal themes**: Spring, Easter, Summer, Autumn, Halloween (spooky), Winter and Christmas, chosen by date (UK calendar) or fixed in Settings. Each changes the scenery and opens a seasonal shop; seasonal items, once bought, are kept.
- **Birthday week**: the birthday is entered in Settings and stays on the device. For the six days before and on the day: party scenery, a birthday shop and a countdown. On the day: the birthday song, a crown, a cake and 25 coins.
- **Grown-ups** (times-table question to open): words and sentences, voice recording with automatic trim and levelling, writing tasks, progress and school test scores, send a week by AirDrop, full backup.

## Files

| Path | What it is |
|---|---|
| `index.html` | The page |
| `css/app.css` | All styles |
| `js/app.js` | Screens and game rules |
| `js/store.js` | Saving, recordings (IndexedDB), week files and backups |
| `js/sound.js` | Recording, playback, device voice, sound effects |
| `js/art.js` | The pets, drawn as SVG, and where items sit on each |
| `js/items.js` | Every item: name, price, slot, season and drawing |
| `js/seasons.js` | Themes, their dates and scenery |
| `sw.js` | Offline support. Change `VERSION` whenever you publish new files |
| `fonts/` | Andika (SIL Open Font Licence), letter shapes made for early readers |

## Run it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Microphone recording needs HTTPS, or `localhost`.

## The app for iPad and iPhone

The `ios` folder holds a small native app that runs this game with full
control of the iPad's audio (needed for Bluetooth headphones). Build steps
are in `ios/README.md`.

## Put it on the iPad as a web app

It has to be served over HTTPS for the microphone and offline support to work. Any static host works (GitHub Pages, Cloudflare Pages, Netlify). Then, on each device:

1. Open the address in Safari.
2. Share, Add to Home Screen.
3. Always open it from the Home Screen icon. The Home Screen app keeps its own storage, separate from Safari's.
