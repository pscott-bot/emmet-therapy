# Emmet Jordan-Kelly — Counselling & Psychotherapy, Skerries

A single-page static site in plain HTML, CSS and vanilla JS, with no build step. The nav links scroll to sections on `index.html`: `#home`, `#help`, `#about`, `#fees`, `#faq`, `#contact`.

## Preview locally

```bash
python3 -m http.server 8124 --directory emmet-therapy
```

## Deploy (Blacknight)

Every push to `main` uploads the site to Blacknight (Plesk hosting) by FTPS with `lftp`, using the GitHub Action in `.github/workflows/deploy-blacknight.yml`. Files are uploaded and overwritten, never deleted from the server. The README and repo files are skipped.

One-time setup, in GitHub under **Settings → Secrets and variables → Actions**:

| Name | Type | Value |
|---|---|---|
| `FTP_SERVER` | Secret | `plesk011.blacknighthosting.com`, the name on the server's TLS certificate (`ftp.seaviewtherapy.com` points to the same server but fails the certificate check) |
| `FTP_USERNAME` | Secret | Plesk FTP username, a plain name with no `@domain` (Hosting Settings in Plesk) |
| `FTP_PASSWORD` | Secret | FTP password |
| `FTP_SERVER_DIR` | Variable (optional) | Web folder on the server. Defaults to `httpdocs/` (Plesk). Must end with `/` |

Until `FTP_SERVER` is set, the workflow skips the upload. To redeploy without a code change, open **Actions → Deploy to Blacknight → Run workflow**.

When you change `styles.css` or `script.js`, bump the `?v=` number on their links in `index.html` so browsers fetch the new version.

## Placeholders to replace (all in index.html)

Search for `[` and `yourdomain` and `8X`:

- `hello@yourdomain.ie`: email address (contact section, footer, schema)
- `+353 8X XXX XXXX` / `tel:+3538XXXXXXXX` / `wa.me/3538XXXXXXXX`: phone and WhatsApp number (wa.me uses international format without `+` or the leading 0)
- `https://www.yourdomain.ie/` in the schema
- About: bio and training
- Fees: concession rate, availability, payment and cancellation policy
- FAQ: the insurance rebate answer
- Contact: reply time and availability

## Search engines

The site is hidden from search engines for now, in two places:

- `<meta name="robots" content="noindex, nofollow, noarchive">` in `index.html` (also covers the GitHub Pages copy)
- `.htaccess` sends an `X-Robots-Tag: noindex` header for every file on Blacknight, including images

To let search engines find it, delete both. Don't block crawlers with a `robots.txt` `Disallow` instead: crawlers would then never see the noindex, and the address could still appear in results.

## Christmas message (temporary)

A four-step Christmas card with falling snow, in `christmas/`. It only appears at **https://seaviewtherapy.com/?christmas**. Normal visitors never see it or download it.

To remove it:

1. Delete the `christmas/` folder.
2. In `index.html`, delete the `<script src="christmas/christmas.js?v=13"></script>` line and the comment above it.
3. Commit and push. The deploy uploads but never deletes, so also delete `httpdocs/christmas/` on Blacknight with Plesk's File Manager. Once the script line is gone, those files are never loaded anyway.
