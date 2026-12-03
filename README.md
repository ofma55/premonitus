# Personal website: setup and editing

A static website (no database, no cookies, no tracking) hosted free on GitHub Pages,
with content you edit in the browser through Pages CMS.

## What is where

| File | What it holds |
|---|---|
| `content/site.json` | Name, bio, photo, about text, CV, activities, links, contact |
| `content/news.json` | News items |
| `content/legal.json` | Impressum details (also used in the privacy policy) |
| `media/` | Photos and the CV PDF |
| `index.html`, `impressum.html`, `privacy.html` | Page layouts |
| `assets/style.css`, `assets/site.js` | Design and the script that fills the pages from the content files |
| `.pages.yml` | Editor setup for Pages CMS |

## One-time setup (about 30 minutes)

1. **GitHub account**: sign up at https://github.com (free).
2. **Repository**: click *New repository*, name it e.g. `website`, set it to **Public**, create it.
3. **Upload the files**: *Add file → Upload files*, drag in everything from this folder
   (including the hidden file `.pages.yml`; on a Mac press Cmd+Shift+. in Finder to show it), then *Commit changes*.
4. **Turn on Pages**: *Settings → Pages → Build and deployment*: Source *Deploy from a branch*,
   branch `main`, folder `/ (root)`, *Save*. After a minute the site is live at `https://USERNAME.github.io/website/`.
5. **Your domain (premonitus.com at GoDaddy)**: the file `CNAME` already contains `premonitus.com`;
   check *Settings → Pages → Custom domain* shows it (enter it and save if not).
   Then in GoDaddy: *My Products → premonitus.com → DNS*:
   - delete the existing **A** record for `@` (usually "Parked") and any **Forwarding** set up for the domain
   - add four **A** records, name `@`, values `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - change the **CNAME** record `www` so it points to `USERNAME.github.io` (your GitHub user name)
   - **Do not touch the MX and TXT records**: they deliver your Google email.
   DNS can take up to 24 hours. When GitHub shows the domain as verified, tick **Enforce HTTPS**.
6. **Editor**: go to https://app.pagescms.org, sign in with GitHub, allow access to the `website` repository, open it.

## Editing later

In Pages CMS you see three sections: *Profile and homepage*, *News*, *Impressum and privacy details*.
Change text, upload photos or a new CV, and click **Save**. The live site updates within 1–2 minutes
(press reload; browsers sometimes cache for a few minutes).

Text formatting in the larger text boxes:
- blank line = new paragraph
- line starting with `- ` = bullet point
- `**bold**`
- `[link text](https://example.com)`

Photo tips: portrait in 4:5 format, about 1200 px wide, JPG under 500 KB.

## Legal notes

- The Impressum is set up for a self-employed person without trade licence, Chamber membership or Firmenbuch entry (§ 5 ECG, § 25 MedienG). Empty optional fields (UID, Firmenbuch, phone, Gewerbe, Kammer) are hidden automatically; fill them in if your status changes. Have the final text checked, e.g. via the WKO Impressum service.
- The privacy policy assumes: no cookies, no analytics, no contact form, no embedded content, email via Google Workspace.
  If you later add any of those (e.g. Google Analytics, a YouTube video, a booking widget), the privacy policy must be updated first.
- Do not load Google Fonts or other external resources; all fonts are system fonts on purpose.
