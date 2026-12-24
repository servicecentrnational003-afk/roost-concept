# Roost

A concept site for a made-up drone show company in Nashville. One sky and 600 drones run through all four pages: the camera tilts up and comes down over another place, and the same drones fly along.

- **First page:** type two messages. The lawn reads one, the water reads the other, and it is the same 280 or so drones seen from two sides. Drag the sky to walk round it.
- **Shows:** a guitar over the river whose strings you can play, two birds that follow the pointer, a snowflake you draw yourself.
- **The night:** scroll through one evening from the van at four to the start in the dark, then turn up the wind until the drones land.
- **Book:** every light is a night of the coming year, hung at the hour when it gets dark. Drag along them; the moon is where it will really be.

Live: https://servicecentrnational003-afk.github.io/roost-concept/ and a one-minute film of it at work: [promo/roost-film.mp4](promo/roost-film.mp4).

Plain HTML, CSS and JavaScript with WebGL2, no build step. Run it with any static server, for example `python -m http.server`.

| File | What it does |
| --- | --- |
| `js/stage.js` | the 600 drones, the camera, the trips between places |
| `js/sky.js` | WebGL: photos, light on the ground, reflections, snow, moon |
| `js/formation.js` | one cloud of drones that reads as two words |
| `js/letters.js` | the single-line alphabet, Latin and Cyrillic |
| `js/almanac.js` | sun and moon over Nashville |
| `js/pages/` | what each page does |
| `tools/` | lines up the photo pairs and cuts the water masks |

The company, the prices, the booked nights and the wind limit are invented. The photos were made with AI. The request form sends nothing. The font is Atkinson Hyperlegible Next by the Braille Institute (SIL Open Font License).
