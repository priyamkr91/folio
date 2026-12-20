# Priyam Kumar · QA portfolio

An interactive project portfolio for [Priyam Kumar](https://www.linkedin.com/in/priyamkr91/). The folder opens into 11 case studies, a toolkit, three guided QA tests, a profile and a one-page résumé. It works with touch or a keyboard. Escape goes back one level.

## Run

Open [docs/index.html](docs/index.html) or serve the docs directory with a local web server. No build, package manager, analytics or third-party scripts are needed.

## GitHub Pages

Publish the docs folder on the main branch. [Portfolio](https://priyamkr91.github.io/folio/) · [Case studies](https://priyamkr91.github.io/folio/#work) · [QA Lab](https://priyamkr91.github.io/folio/#lab)

## Edit

- [index.html](docs/index.html) contains the cover, portrait, social links and metadata.
- [folio.js](docs/folio.js) contains all file contents, the navigation and the QA Lab. Sound starts enabled and plays after the first interaction. The browser remembers sound and theme preferences when storage is available.
- [folio.css](docs/folio.css) controls the design and reduced-motion behaviour.
- The [résumé](docs/assets/Priyam-Kumar-Resume.pdf) and sharing preview live in docs/assets. Update the absolute URLs in the résumé, metadata and README if the site moves.

The illustrated sticker is based on Priyam’s portrait. The QA Lab uses simulated memory readings, guest audio assignments and a TV schedule. The case studies describe testing work without internal environment details. DM Sans, DM Mono and Caveat are distributed under the SIL Open Font License. Their license files are in [assets/fonts](docs/assets/fonts).

## Checks

Run `node checks/verify.mjs` to validate the static files, navigation and required content.
