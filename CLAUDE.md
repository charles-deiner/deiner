# deiner.info

Website of the gallery deiner. Plain HTML, no build step. GitHub Pages serves the `main` branch as it is, so a push to `main` goes live.

## Files
- `index.html`: home. Seven outlined numbers inside the drawn logo frame. Each links to a show and fills with that show's color on hover (always filled on phones and tablets).
- `info/index.html`: address and contact.
- `<show>/index.html`: one page per exhibition, holding the opening, essay and artist list as HTML, then a `show` block listing the slides and recordings.
- `exhibition.js`: slideshow, TEXT button and sound player, shared by all shows.
- `images/<show>/`: every photo twice, `name.jpg` (longest side 2400) and `name-1400.jpg` (1400, for phones).
- `sound/`: recordings as AAC .m4a.
- Links and paths are relative, so the site also works at a github.io address.

## Slides
`{"src", "alt", "caption": [lines], "sound"}`. Text between *asterisks* is italic. Neighbouring slides with the same `sound` share it without a break.
Captions:
- one artwork: `Artist, *title*`
- a wide shot, or several works, all by one artist: `Installation view`, then `Artist, *title* and *title*`
- more than one artist, or no artwork: `Installation view` only
- no years, dimensions or mediums. If a title is not known yet, the artist's name alone.

## Adding a show
1. Copy the newest show's folder. Change title, artists (regular weight), dates (bold), essay, artist links, slides, and the page's title, description and og:image.
2. Resize photos to both sizes, converted to sRGB. Compress recordings to about 192 kbps (spoken word can go lower) and keep each under 50 MB.
3. Link it: a "next exhibition" link on the previous show, and a new number on the home page.
4. Pick its color from one of its own photographs, distinct from the others but as muted. Use it for the home number and the essay quote.
5. The opening title is one outlined SVG path per line, TeX Gyre Heros Bold, stretched to the page width.

## House rules
- Black and white. The show colors appear only on the home numbers and the quotes. Opening titles, names and dates are always white.
- Essays are word for word. Point out typos and change them only once approved. Unusual capitalization is intentional.
- Spellings: Ena Kantardžić, Walker Walls Tarver (no hyphen), deiner (lower case).
- Nothing is for sale on the site.

## Still to come
Artwork titles for shows 3, 4, 5 and 7. Short bios, to go above each artist's link. The essay and quote for mix (quote in #a00413), replacing FORTHCOMING.
