# REACH.

**1850–2100 · 250 Years of Human Communication**

One message. Eight eras. 250 years.

Different technologies. Same human intention.

An interactive journey through 250 years of communication technology, exploring how humans have developed different ways to reach each other across distance.

## 한국어

**1850–2100 · 250년간의 소통 방식의 변화**

하나의 메시지, 여덟 개의 시대, 250년의 여정.

기술은 달라져도, 서로에게 닿고자 하는 마음은 같습니다.

1850년부터 2100년까지 다양한 소통 기술을 직접 체험하며, 사람들이 서로에게 닿는 방식이 어떻게 변화해 왔는지 탐색하는 인터랙티브 웹사이트입니다.

## Experience

Set a sender and recipient, then carry a message through eight eras. Operate each device to deliver the message or establish a live connection. Move or hold the indicated device part, or focus it and use Enter for an assisted gesture. In 1870, tap or hold the telegraph knob with a pointer or Enter to enter Morse code.

Hold Space or the on-screen key for 1.2 seconds to move one era. Deliver the 2100 intention to unlock the final crossing to the eight-era delivery comparison.

## Local use

Use Node 22 or newer. Run these commands from the project directory.

```sh
npm ci
npm run dev
```

Open [development preview](http://127.0.0.1:5173/). The server reads current source on reload.

```sh
npm test
npx playwright install chromium
npm run test:browser -- --screenshots
node tests/introduction.browser.mjs
npm run build
npm run preview
```

Start the development server in another terminal before running the browser walkthrough. Set `EXHIBITION_URL=http://127.0.0.1:4173/` to exercise the built site after starting production preview. To use the Mac’s installed Chrome, replace the Playwright browser install with this invocation.

```sh
EXHIBITION_CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' npm run test:browser -- --screenshots
```

Production is served from `dist/` at [127.0.0.1:4173](http://127.0.0.1:4173/). All exhibition assets are local. Only language and sound preferences persist across reloads. Names, inputs and progress are held in memory and cleared by Reset or reload.

The canonical, social and structured addresses in `index.html` name the GitHub Pages site. To publish elsewhere, set `REACH_PUBLIC_URL` to the full public URL, including its path, when running `npm run build`.

The build copies `thumbnail.jpg`, `thumbnail.mp4` and `CREDITS.md` beside `index.html`.

- [Production handoff](PROJECT_HANDOFF.md)
- [Web Rewind study](REFERENCE_ANALYSIS.md)
- [Design system](DESIGN_SYSTEM.md)
- [Historical research](HISTORICAL_RESEARCH.md)
- [Speculative design](SPECULATIVE_DESIGN.md)
- [Copyright and credits](CREDITS.md)
- [Asset manifest](ASSET_MANIFEST.md)
- [Current production QA and evidence](PRODUCTION_QA.md)
- [Earlier 12-era physical interaction QA](PHYSICAL_QA.md)
- [Archived transmission update QA](QA_REPORT.md)
