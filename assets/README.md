# Assets and theming

Everything here is optional. If a file is missing, the drawn artwork shows instead
(the browser console will log a 404 for it, which is harmless).

| File | Used for | Suggested size |
|---|---|---|
| `moment-1.jpg` to `moment-4.jpg` | Gallery (cropped to the frame, keep faces central) | 900 x 1140 |
| `hero.png` | Picture over the courtyard (transparent background) | 960 x 1000 |
| `event-haldi.png`, `-mehndi`, `-sangeet`, `-wedding`, `-reception` | Replaces that event's drawing | 600 x 450 |
| `music.mp3` | Background music. Use music you have the right to share. | under 4 MB |

Images can be `.jpg`, `.jpeg`, `.png` or `.webp`: write the exact file name in
`config.js`. iPhone `.heic` files must be converted to JPG first. Aim for under
300 KB each.

## Run it

The site uses ES modules, so opening `index.html` by double-click will **not** work.

    python3 -m http.server 8000     # then open http://localhost:8000

## Publish on GitHub Pages

1. Create a repository and upload the **contents** of this folder (include `.nojekyll`).
2. Settings, then Pages, then "Deploy from a branch", choose `main` and `/ (root)`.
3. Your link appears on the same page after a minute or two.

A free GitHub Pages site is public: anyone with the link can see names, venue and
photos. The page asks search engines not to index it, but that is not privacy.

## Swap themes without breaking contrast

Quick way: set `theme` in `config.js` to `"sage"`, `"rani"` or `"peacock"`.

Your own theme: copy one `:root[data-theme="..."]` block in `styles.css`, rename it,
change only the colours, and use that name in `config.js`.

| Token | Job | Rule |
|---|---|---|
| `--bg-paper` | page background | very light (near ivory) |
| `--ink-primary` | all text | at least 7:1 against `--bg-paper` |
| `--accent-secondary` | filled buttons, scratch foil | at least 4.5:1 against `--bg-paper` |
| `--accent-gold` | hairlines and ornament | never use for small text |
| `--motif-tint` | arch inner line, washes | pale to mid; decoration only |
| `--leaf`, `--blush`, `--door`, `--silk` | illustration colours | keep `--silk` light |

Check pairs at https://webaim.org/resources/contrastchecker/.
Each event's tint is one line in `styles.css` (`[data-motif="haldi"]` and so on).
Fonts: change `--font-display`, `--font-body` and `--font-script`. To self-host a new
font, add a `.woff2` to `assets/fonts/` and an `@font-face` rule. Script fonts vary a
lot in width, so check long names on a 320px screen afterwards.

Don't change padding, the arch SVG paths or the frame shapes when re-theming.

## Replies

`rsvpMode: "whatsapp"` opens WhatsApp with the reply typed in (the guest presses
send) and, if `rsvpWebhookUrl` is set, also saves it to your Google Sheet. Setup:
`google-sheet/SETUP.md`. Blessings work the same way.

Suggested blessings live in `blessings.js`. Add or change lines there.

## Fonts

Allura, Cormorant Garamond and EB Garamond, under the SIL Open Font License
(`fonts/OFL.txt`).
