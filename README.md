# Om Jawale — Personal Portfolio

A static personal portfolio website for Om Jawale showcasing AI/ML, data analytics, and full-stack engineering projects, internships, and verified certificates.

**Live Site**: [jawaleom.github.io/om-jawale-portfolio](https://jawaleom.github.io/om-jawale-portfolio/)

## Tech Stack

- **HTML5** (semantic landmarks, native `<dialog>` modals, JSON-LD `Person` schema)
- **CSS3** (custom properties in `css/tokens.css`, responsive CSS Grid/Flexbox, `prefers-reduced-motion` support)
- **Vanilla JavaScript (ES Modules)** — zero frameworks, no build step, no npm runtime dependencies

## Features

- **Hero**: Portrait card with 3D pointer tilt, `MCA - IMED` identity pill, magnetic CTAs, and direct resume/project links.
- **About**: Academic background (`MCA` at Bharati Vidyapeeth Deemed University IMED, `BCA` at City Premier College RTMNU) and `BEYOND THE CODE` profile card.
- **Skills with Project Filter**: 7 categorized skill groups where clicking any skill chip highlights matching projects and dims non-matching cards (`Clear` or `Esc` to reset).
- **Mindset**: 4 numbered engineering principles with quote accent bars and desktop connector line.
- **Experience**: Vertical timeline of internships and teaching roles with direct links to verified certificates.
- **Projects**: Asymmetric grid led by the flagship **Smart Campus Complaint System** (2nd Place — The Sandbox Hackathon 2026), **People's Priorities**, **WebVault**, **Sales Forecasting Using Machine Learning**, and **Customer Churn Prediction**, each with a `<dialog>` details modal.
- **Certificates Lightbox**: 7 upright certificate previews with zoom (`+`/`-`, wheel, double-click, pinch), drag-to-pan, keyboard/swipe navigation, and original file downloads.
- **Resume Viewer**: Desktop embedded PDF viewer, mobile `resume-preview.webp` fallback, fullscreen modal, and direct download (`Om_Jawale_Resume.pdf`).
- **GitHub Activity Heatmap**: Live data fetched client-side from `api.github.com` and `github-contributions-api.jogruber.de` with 1-hour `localStorage` caching and an honest unavailable fallback.
- **Contact Form**: Client-side validation, honeypot spam trap, Web3Forms/Formspree support, and a `mailto:` fallback when unconfigured.
- **Animated Background & Logo**: Full-page `<canvas>` node-network with parallax glyphs (`visibilitychange`-aware) and an original `OJ` SVG monogram with load stroke-draw and `"oj"` / 5-click pulse Easter egg.

## Folder Structure

```text
om-jawale-portfolio/
├── index.html
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── LICENSE
├── .nojekyll
├── .gitignore
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   ├── sections.css
│   └── animations.css
├── js/
│   ├── main.js
│   ├── data/
│   │   ├── site.js
│   │   ├── skills.js
│   │   ├── mindset.js
│   │   ├── experience.js
│   │   ├── projects.js
│   │   ├── certificates.js
│   │   └── education.js
│   └── modules/
│       ├── nav.js
│       ├── reveal.js
│       ├── background.js
│       ├── cursor.js
│       ├── tilt.js
│       ├── magnetic.js
│       ├── spotlight.js
│       ├── lightbox.js
│       ├── resume.js
│       ├── skillFilter.js
│       ├── githubActivity.js
│       ├── contactForm.js
│       ├── logoEgg.js
│       └── icons.js
├── assets/
│   ├── photo/
│   ├── resume/
│   ├── certificates/
│   │   ├── original/
│   │   ├── preview/
│   │   └── thumb/
│   ├── icons/
│   └── og/
└── scripts/
    └── make_previews.py
```

## Run Locally

Because the site uses ES modules (`<script type="module">`) and `fetch()`, opening `index.html` directly via `file://` may be blocked by browser security rules. Serve the folder through any static HTTP server:

```bash
python3 -m http.server 8080
# or on Windows:
python -m http.server 8080
# or with Node:
npx serve .
```

Then open `http://localhost:8080`.

## Editing Content

All portfolio copy, links, and metadata live in `js/data/*.js` (`site.js`, `skills.js`, `mindset.js`, `experience.js`, `projects.js`, `certificates.js`, `education.js`) and can be updated without touching HTML or CSS.

## Configuring the Contact Form

Edit `contactForm` in `js/data/site.js`:

1. **Web3Forms (default)**: Get a public access key from https://web3forms.com/ and paste it into `contactForm.accessKey` with `provider: 'web3forms'`.
2. **Formspree (alternative)**: Set `provider: 'formspree'` and put your form endpoint URL into `contactForm.formspreeEndpoint`.

Until a key or endpoint is set, the form displays a `"Form not configured yet"` notice with a direct `mailto:` fallback button.

## Regenerating Certificate Previews

Certificate WebP previews, thumbnails, the mobile resume fallback, `apple-touch-icon.png`, and `og.png` are pre-generated and committed in `assets/`. To regenerate them from raw documents:

```bash
pip install pymupdf pillow
python3 scripts/make_previews.py --source /path/to/source-assets
```

## Deployment

Deploy the repository root as-is (no build command, output directory `.`):

- **GitHub Pages**: Settings -> Pages -> Deploy from branch `main` / `/ (root)` (`.nojekyll` is included).
- **Netlify**: Drag and drop the folder or connect the repository with an empty build command and publish directory `.`.
- **Vercel**: Import the repository with Framework Preset `Other` and no build step.

Update the `canonical` and `og:url` URLs in `index.html`, `robots.txt`, and `sitemap.xml` once your final domain is live.

## Contact

- **GitHub**: [github.com/JawaleOm](https://github.com/JawaleOm)
- **LinkedIn**: [linkedin.com/in/om-jawale-4b7a9431a](https://linkedin.com/in/om-jawale-4b7a9431a)
- **Email**: [omjawale23@gmail.com](mailto:omjawale23@gmail.com)
