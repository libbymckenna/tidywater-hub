# tidywater hub

A one-page home for **tidywater**: links to the code, the BC:OpenWTP dashboard, the sidestreams blog,
talks, games and contacts. Plain HTML/CSS/JS, no build step, so it runs on GitHub Pages as-is.

## Edit content

Almost everything you'd update lives in **`data.js`**:

| To change… | Edit |
|---|---|
| A talk | `TALKS` (newest first; `who` = `sierra`, `libby`, `both` or `team`) |
| A model | `MODELS` (`group` must match a key in `GROUPS`) |
| A game | `GAMES` |
| A link (dashboard, docs…) | `LINKS` |

Page text (the "What is tidywater?" copy, contact cards) is in `index.html`. Styles are in `styles.css`.

## Preview locally

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Publish on GitHub Pages

1. Create a public repo (for example `tidywater-hub`) and push this folder to `main`.
2. Repo **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`.
3. The site appears at `https://<account>.github.io/<repo>/` in a minute or two.

## Business cards

Print the URL with `?card` on the end (for example `https://<account>.github.io/<repo>/?card`). Visitors who
come from the card see a small "Hi! You found us from a business card" welcome. It also lets you tell
card traffic apart if you ever add analytics. Use the same URL for the QR code.
