# Dixplex

Ten interactive UI/UX product concepts, each designed for a different group of people and each with its own visual language.

## Overview

Dixplex is a static website that brings together ten product concepts. Every product opens as a working interface with several views, realistic content and its own navigation. A home page presents them as one sheet of paper folded ten times, followed by a full list.

| Product | Who it is for | What it does |
| --- | --- | --- |
| **Graftline** | Transplant coordinators | Plans the journey of a donated heart around the minutes left to spare |
| **Dhifaf** | Arabic and Latin product teams | A design system where both scripts are drawn as equals |
| **Halfword** | Adults with aphasia | Finds a missing word from one small clue |
| **Wingnote** | Aircraft line mechanics | Pins unfinished work on the aircraft and confirms it at handover |
| **Quayshift** | Container port planners | Shows every consequence of moving a late ship |
| **Noonmark** | Newsroom fact checkers | Finds when and where a video was filmed from shadows and rooflines |
| **Underfoot** | Blind and low vision travellers | Rehearses a station route with touch, sound and floor texture |
| **Flapline** | Dubbing studios | Fits translated lines to the mouth that speaks them |
| **Markwell** | Voters and poll workers | A one question at a time ballot with a printed paper to check |
| **Whumpf** | Avalanche guides | Plans a route under a chosen slope angle and supports the decision to turn back |

All names, people, places and data are invented. The products are design concepts and are not intended for clinical, aviation, electoral or mountain use.

## Project Objectives

- Start every interface from a real situation and a specific person.
- Give each product a separate palette, typeface, layout and navigation system.
- Use 3D only where it makes a decision or an explanation clearer.
- Keep every interface usable with a keyboard, on a phone and without WebGL.
- Run without a server, an account or an internet connection.

## Features

| Product | Views | Highlights |
| --- | --- | --- |
| Graftline | Coordinator, Surgeon, Courier, Theatre wall, Record | Live margin calculation, delay scenarios, hold to confirm, 3D transport box that opens in layers |
| Dhifaf | Shores, Mirror, Parts, Mixed, In use | Side by side components, 3D icon tiles that turn or stay, mixed script tester, permit form in Arabic, French and English |
| Halfword | Find it, Show it, Phone, Family, My week | 3D house with rooms to choose, spoken phrases, pictures only mode |
| Wingnote | Aircraft, Stop a job, Handover, Hangar board | 3D aircraft with job pins, hang tag form, read back questions |
| Quayshift | Quay plan, Compare, Cranes, Ship agents, Shift note | Draggable berth plan linked to a 3D quay, clash detection, crane assignment, cost of each plan |
| Noonmark | Square, Shadow, Skyline, Argue, Publish | Sun position calculated for date and time, 3D scene, roofline matching, evidence that can be switched off |
| Underfoot | Walk, Pulses, Help, Staff | 3D station model, generated sounds, vibration patterns where the device supports them, staff queue |
| Flapline | Fit, Booth, Takes, Names, Check | 3D face with mouth shapes, words stretched to their duration, French, Spanish and Arabic, subtitle download |
| Markwell | Start, three questions, Check, Print, Help | English, easy words and Spanish, text size, dark paper, read aloud, 3D paper ballot comparison |
| Whumpf | Plan, Field, Vote, Card, Evening | 3D terrain with slope classes and contours, automatic route search, column test, hidden team vote, printable card |

## Technologies Used

| Area | Technology |
| --- | --- |
| Structure and style | HTML5, CSS3 |
| Behaviour | JavaScript (ES modules), no framework |
| 3D | [Three.js](https://threejs.org/) 0.180 |
| Build | [esbuild](https://esbuild.github.io/) 0.28 |
| Browser checks and captures | Playwright Core with an installed Google Chrome |
| Typefaces | Self hosted WOFF2 files from Fontsource packages |
| Browser features | WebGL, Web Audio, Speech Synthesis, Vibration, Canvas, SVG |

## UI/UX Design

Each product has a separate identity. Gradients are not used anywhere.

| Product | Main colours | Typefaces | Navigation idea |
| --- | --- | --- | --- |
| Graftline | Celadon, drape green, coral | Encode Sans | Role tabs above a journey bar measured in minutes |
| Dhifaf | Limestone, oxide red | Reem Kufi, Readex Pro | A central spine between two scripts |
| Halfword | Periwinkle, navy, lemon | Gabarito, Andika | Large picture tabs at the bottom |
| Wingnote | Zinc primer green, ink, red | Big Shoulders Stencil, Chivo | Panel placards |
| Quayshift | Concrete and container colours | Mona Sans | Stacked containers |
| Noonmark | Newsprint grey, black, marker yellow | Libre Franklin, Source Serif 4 | One sentence whose words are links |
| Underfoot | Cobalt, pale yellow | Unbounded, Onest | One section in each corner of the screen |
| Flapline | Orchid, oxblood, tomato | Anybody, Albert Sans | Words that open like a mouth |
| Markwell | White, black, blue violet | Besley, Inclusive Sans | Index tabs of a paper booklet |
| Whumpf | Snow, slate, rescue orange | Red Hat Display, Red Hat Text | The height profile of the day |

Accessibility choices shared by the collection:

- Semantic landmarks, a skip link, visible focus and named controls.
- Status messages announced to screen readers.
- 3D views that turn with the arrow keys, with the same information in ordinary HTML.
- Support for the reduced motion setting.
- Right to left layout for Arabic content.

## Project Architecture

The site is a set of static pages. Each product has one HTML page, one stylesheet and one script.

```text
js/src/<product>.js  ──┐
js/src/lib.js          ├──  esbuild  ──>  js/<product>.js  ──>  <product>/index.html
js/src/stage.js        │
three                ──┘
```

- `js/src/lib.js` holds the shared helpers for events, announcements, views and downloads.
- `js/src/stage.js` holds the shared 3D stage with camera, light, shadows, keyboard control and the WebGL fallback.
- Views inside a product are sections switched by the address hash, for example `whumpf/index.html#vote`.
- Scripts are bundled as classic files, so pages also open directly from disk.

## Installation

Viewing the site needs no installation. To change the scripts, install Node.js and then run this command from the project root:

```bash
npm install --prefix JSON
```

## Getting Started

Open `index.html` in a modern browser, or open any product directly, for example `noonmark/index.html`.

| Task | Command from the project root |
| --- | --- |
| Rebuild the scripts | `npm run build --prefix JSON` |
| Check every view at three screen sizes | `npm test --prefix JSON` |
| Refresh the home page covers | `npm run covers --prefix JSON` |
| Capture full page pictures | `node js/test/capture.mjs captures` |

The last three commands need Google Chrome to be installed.

## Project Structure

```text
Dixplex/
├── index.html            Home page
├── README.md
├── <product>/index.html  One folder for each of the ten products
├── css/                  All stylesheets: base.css, home.css and one per product
├── js/                   All scripts: one bundled file per page
│   ├── src/              Source modules
│   ├── test/             Checks and capture scripts
│   └── build.mjs         Build script
├── fonts/                Self hosted typefaces
├── covers/               First screen of each product
└── JSON/                 package.json and lock file
```

## Configuration

No environment variables, keys or services are required.

| What | Where |
| --- | --- |
| Commands and package versions | `JSON/package.json` |
| Bundling options | `js/build.mjs` |
| Colours and spacing of a product | Custom properties at the top of `css/<product>.css` |
| Views and states to capture | The list at the top of `js/test/capture.mjs` |

## Screenshots & Preview

| | |
| --- | --- |
| ![Graftline](covers/graftline.jpg) **Graftline** | ![Dhifaf](covers/dhifaf.jpg) **Dhifaf** |
| ![Halfword](covers/halfword.jpg) **Halfword** | ![Wingnote](covers/wingnote.jpg) **Wingnote** |
| ![Quayshift](covers/quayshift.jpg) **Quayshift** | ![Noonmark](covers/noonmark.jpg) **Noonmark** |
| ![Underfoot](covers/underfoot.jpg) **Underfoot** | ![Flapline](covers/flapline.jpg) **Flapline** |
| ![Markwell](covers/markwell.jpg) **Markwell** | ![Whumpf](covers/whumpf.jpg) **Whumpf** |

## Video Presentation

There is no video presentation in this project yet.

## Performance & Optimization

- 3D scenes draw only when something changes and pause when they leave the screen.
- Pixel density in 3D views is limited to 2.
- Repeated 3D parts such as windows, trees and tactile dots use instancing.
- Scripts are minified. Each page loads a single script of about 730 KB, most of which is Three.js.
- Typefaces are WOFF2 files shown with `font-display: swap`, and home page covers load lazily.

## Responsive Design

Every product adapts to desktop, tablet and phone. The automated check opens each view at 1440, 820 and 390 pixels wide and reports sideways scrolling, low contrast, very small text, small targets, unnamed controls, missing copyright and script errors. Wide material such as timelines and tables scrolls inside its own area on small screens.

## Security

- The site has no backend, accounts, cookies or tracking.
- It sends no requests to other servers, since scripts, fonts and images are local.
- Entries stay in the memory of the page and disappear when it is closed. Files are saved only when a download button is pressed.
- Text typed by a visitor is escaped before it is shown as HTML.

## Future Improvements

- Test each concept with the people it is meant for.
- Load Three.js once as a shared file instead of including it in each script.
- Extend the translated interfaces to more products.
- Add offline installation for the products used in the field.
- Record a video presentation.

## Author

Dhia Eddine Saied - Full Stack Developer and UI/UX Designer

* GitHub: [@dhiasaied](https://github.com/dhiasaied)
* LinkedIn: [saied-dhia](https://www.linkedin.com/in/saied-dhia)
* TikTok: [@devdhia](https://www.tiktok.com/@devdhia)

## License

© Dhia Eddine Saied — All Rights Reserved.
