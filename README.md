# Jimmy & Denise · wedding website

A static, single-page wedding website. There is nothing to install or build.

## Viewing the site

Open `index.html` in a browser. For the most accurate preview, serve the folder
instead so it behaves as it will once hosted:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All of the wording and page structure |
| `css/styles.css` | Colours, fonts, layout and animation |
| `js/main.js` | Countdown, menu, scroll effects, "Add to calendar" |
| `README.md` | This guide |

## What to replace

Anything in **[square brackets]** is a placeholder. Search `index.html` for `[`
to find them all:

- Ceremony and reception venue names and addresses, plus the two map links
- Station name, journey times and return coach times
- Hotel names, rates, booking references, booking links and the booking deadline
- Contact email address in the footer

Times in the order of the day, and the answers in the questions section, are
sensible examples. Change them to match your final plans.

The three "Our story" paragraphs are sample text. Replace them with your own.

## Changing the date or ceremony time

Open `js/main.js` and edit the `WEDDING` values at the top:

```js
ceremonyStart: '2028-03-23T13:00:00+00:00',
ceremonyDurationMinutes: 60,
```

The countdown, the weekday shown in the hero and the "Add to calendar" file all
follow these values. The `+00:00` is the venue's time zone offset from UTC.
County Donegal is on UTC at the end of March (Irish summer time begins on
Sunday 26 March 2028), so this value is correct as it is. If you move the
wedding to a date after that, change it to `+01:00`.

The written date also appears in `index.html` in the page title, the
description, the hero, "The day" section header and the footer. Update those to
match.

## Adding or changing a photo

1. Save the photo in the `images` folder (for example `images/couple_5.jpg`).
2. In `index.html`, find the `<div class="gallery">` block in "Our story".
   Copy one of the `<figure class="photo">` blocks inside it and change the
   image path. Also set the `width` and `height` to the photo's real pixel
   size, and update the "photo n of 4" count in each `aria-label`.

Photos are shown small on the page, side by side (two per row on phones).
Selecting one opens it larger in a lightbox; the lightbox is the
`<dialog class="lightbox">` at the foot of `index.html` and needs no editing.
Their size on the page is set by `.gallery` in `css/styles.css`; the row is
`54rem` wide at most, shared between the photos, so the more photos you add
the smaller each one becomes.

Keep photos to about 100 KB or less so the page loads quickly on phones.

## Changing the look

Colours, fonts and spacing are set at the top of `css/styles.css`. The main
ones:

| Variable | Used for |
| --- | --- |
| `--cream`, `--sand`, `--paper` | Page backgrounds |
| `--ink`, `--ink-soft` | Text |
| `--gold`, `--gold-deep` | Ornaments, accents and small headings |
| `--font-display`, `--font-body` | Headings and body text |

## Publishing on the server

The site is live at <https://jennings-2028.samm.ie>, served by Nginx in the
same way as the other sites on the server.

- The editable copy is this folder, `/root/sites/jennings-2028`.
- Nginx cannot read inside `/root`, so it serves a copy from
  `/var/www/jennings-2028`.
- The Nginx settings are in `/etc/nginx/sites-available/jennings-2028.samm.ie`.
- The HTTPS certificate renews automatically.

After editing the site, update the live copy and check the result:

```bash
cp -r /root/sites/jennings-2028/index.html /root/sites/jennings-2028/css /root/sites/jennings-2028/js /root/sites/jennings-2028/images /var/www/jennings-2028/
```

No reload is needed for changes to the site's files. Styles and scripts are
cached by browsers for up to one hour, so a hard refresh may be needed to see
a change straight away.

## Publishing elsewhere

Upload the whole folder to any static host, such as Netlify, Cloudflare Pages,
GitHub Pages or the web space that comes with a domain. No server code is
needed.

The fonts load from Google Fonts. If a guest is offline they will see a
standard serif and sans-serif instead.
