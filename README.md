# shreedhar.dev

The website of Shreedhar Kala Magar, a full-stack developer in Nepal. It helps small businesses see his work and message him on WhatsApp about a website or app.

It is a static page with no build step, hosted on GitHub Pages. To preview it, run this in the project folder and open http://localhost:8000:

```sh
python3 -m http.server 8000
```

## Files

- `index.html` is the home page.
- `website-developer-nepal/` and `mobile-app-developer-nepal/` explain each service. `work/` has a page for each project. They use the same stylesheet and no JavaScript.
- `robots.txt`, `sitemap.xml` and `llms.txt` help search engines and AI assistants. `404.html` is the page for wrong addresses.
- `src/css/style.css` contains the styles. Colours and fonts are set at the top.
- `src/js/app.js` runs the changing headline, the work slider, the sunrise, the ShroudChat demo, the crossed-out words in the introduction, the floating button and the business name boxes.
- `assets/fonts/` contains Figtree and Newsreader with their SIL Open Font Licenses.
- `assets/images/` contains the project pictures, icons and social sharing image.

## Good to know

- **Mountains:** the page starts at night and ends at sunrise over the same mountains. They are drawn once at the top of `index.html` and coloured in `src/css/style.css` with `--lit`, `--shade`, `--haze`, `--hill` and `--ground`.
- **Work slider:** each `<article class="slide">` in `index.html` is a project. It needs at least four to loop smoothly. When you add one, set its `--pos` and update the total beside the arrows. The website pictures are full-page screenshots, one for computers and one ending in `-phone`.
- **Pricing cards:** the three cards show one mountain drawing (`#range` in `index.html`), and `--slice` picks the third each card shows. If a price changes, also update "Save NPR 29,999" on the Both card and in the "Website, app or both?" answer.
- **Prices, times and page limits:** they also appear on the service pages, in `llms.txt`, and in the `application/ld+json` block at the top of each page. Change them everywhere together.
- **Common questions:** each page repeats its questions in its `application/ld+json` block. Keep the two the same.
- **After changing the CSS or JavaScript:** change the `?v=` value after `style.css` or `app.js` in every page, including `404.html`. Browsers keep the old file for hours, and an old stylesheet on a new page looks broken. Any new value works.
- **New pages:** add the address to `sitemap.xml`.
- **Icons and mountains on the other pages:** they come from `assets/images/symbols.svg`, a copy of the drawings at the top of `index.html`.
- **Pause button:** the button in the hero stops the headline, the chat and the flags.
- **ShroudChat demo:** its timing follows a recording of the real app, so don't speed up the replies.
- **Business name boxes:** there is one in the last slide and one at the end of the page, and they share the same name. The web address in the slide is only for show. Sending either one opens the visitor's WhatsApp with the message filled in. Nothing is sent to or stored on a server. The phone number appears on every page and in `src/js/app.js`.
- **Reduced motion:** when a device asks for less motion, the headline, screens, flags and sun stay still and the chat shows finished.
