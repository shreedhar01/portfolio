# Shreedhar Kala Magar — Portfolio

[shreedhar.dev](https://shreedhar.dev) presents Shreedhar’s mobile development work, on-device AI projects, and open-source contributions. The introduction borrows its title, abstract, and interactive figure layout from [Attention Is All You Need](https://arxiv.org/abs/1706.03762). An animated neural network stays in the background as you scroll.

Open `index.html` in a browser. All fonts, images, and scripts are local. The site needs no build step. GitHub Pages serves the repository root, and `CNAME` configures the custom domain.

## Site files

- `index.html` contains the portfolio, attention diagram, contact links, and social metadata.
- `src/css/style.css` defines the responsive layout, animated background, and dark and light themes. The dark theme is the default.
- `src/css/intro.css` styles the introduction and its attention diagram.
- `src/js/theme.js` restores the saved theme before the first paint.
- `src/js/app.js` controls the menu, section navigation, Nepal clock, theme switcher, background animation, and interactive figure.
- `assets/fonts/` contains STIX Two Text, Geist, and Geist Mono with their SIL Open Font Licenses.
- `assets/images/` includes the neural network artwork, site mark, portrait, ShroudChat screenshots, and social sharing image.

## Background motion

Use the pause or play button in the header to control the animation from any section. The animation starts paused when the device requests reduced motion.

## Interactive figure

Hover over or focus a word to preview its connections. Select a word to keep its connections highlighted. Select it again or press Escape in the figure to reset. The curves are hand-drawn illustrations. Their colors and thicknesses do not represent measurements from a trained model.

The SVG and the word buttons share a horizontal scale of 880 units. When editing a word’s position, match its `--x` value to the endpoints of its curves.

## Printable portfolio

The PDF link serves [a one-page A4 edition](assets/shreedhar-kala-magar.pdf). After changing portfolio content, use the browser’s Save as PDF option with A4 paper, 100% scale, and browser headers and footers disabled. The print layout comes from `src/css/print.css`. Check that the output fits one page and that internal links point to the published site before replacing the download.
