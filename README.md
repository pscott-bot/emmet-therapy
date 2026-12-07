# Emmet Jordan-Kelly — Counselling & Psychotherapy, Skerries

A single-page static site in plain HTML, CSS and vanilla JS, with no build step. The nav links scroll to sections on `index.html`: `#home`, `#help`, `#about`, `#fees`, `#faq`, `#contact`.

## Preview locally

```bash
python3 -m http.server 8124 --directory emmet-therapy
```

## Deploy (Blacknight)

Upload `index.html`, `styles.css`, `script.js`, `favicon.svg` and `assets/` into `public_html` with FTP or the cPanel File Manager.

## Placeholders to replace (all in index.html)

Search for `[` and `yourdomain` and `8X`:

- `hello@yourdomain.ie`: email address (contact section, footer, schema)
- `+353 8X XXX XXXX` / `tel:+3538XXXXXXXX` / `wa.me/3538XXXXXXXX`: phone and WhatsApp number (wa.me uses international format without `+` or the leading 0)
- `https://www.yourdomain.ie/` in the schema
- Headshot: save as `assets/emmet.jpg` and swap the `.photo` placeholder (see the comment in the hero)
- About: bio and training
- Fees: concession rate, availability, payment and cancellation policy
- FAQ: the insurance rebate answer
- Contact: reply time and availability
