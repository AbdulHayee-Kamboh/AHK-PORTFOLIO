# Abdul Hayee Kamboh · 3D Portfolio

**[Live portfolio](https://abdulhayeekamboh.vercel.app)** · [Try the cube](https://abdulhayeekamboh.vercel.app/#project) · [Spin the trophy](https://abdulhayeekamboh.vercel.app/#achievement) · [Résumé (PDF)](https://abdulhayeekamboh.vercel.app/Abdul-Hayee-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/abdul-hayee-kamboh-091287419/)

I’m an AI undergraduate at **FAST-NUCES Karachi**. This portfolio brings two first-semester experiences to the browser. You can turn the Rubik’s Cube I worked on for Programming Fundamentals and explore our results from the ACM Coder’s Cup.

[![Abdul Hayee Kamboh’s portfolio home page with a 3D cube and a gold trophy](docs/portfolio-preview.jpg)](https://abdulhayeekamboh.vercel.app)

## Inside the portfolio

### Rubik’s Cube

My classmates and I built the original solver in **C with Raylib**. I recreated the puzzle for the web in [JavaScript](js/cube.js), using WebGL to draw it and Canvas 2D as a fallback.

Try **Scramble → Solve → Undo**. The cube returns to the scrambled position, including the previous move count. The demo tracks the position and orientation of all 27 pieces. To solve a scramble, it reverses the recorded turns since the last solved state.

### ACM Coder’s Cup 2026

Our team placed **4th in the qualifiers** and **12th in the finals**. Our house finished **2nd overall**. The [trophy viewer](js/main.js) uses 72 views to animate a full turn and loads smaller images on compact screens or when data saving is enabled.

<details>
<summary><strong>Mouse, touch and keyboard controls</strong></summary>

Press Tab to focus the cube or trophy. The motion control on the home page remembers your preference.

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Rotate the cube | Drag | Arrow keys |
| Turn a face | Click or tap the face | F, B, L, R, U or D |
| Reverse a face turn | Shift + click | Shift + face key |
| Rotate the trophy | Drag or select **Spin trophy** | Arrow keys |
| Reset the view | — | Home |

</details>

## Run locally

Use **Node.js 20 or newer**. The site, preview server and tests run without installing any packages.

```sh
git clone https://github.com/AbdulHayee-Kamboh/AHK-PORTFOLIO.git
cd AHK-PORTFOLIO
npm start
```

Open [the local preview](http://127.0.0.1:8080). Stop the server with Ctrl+C.

## Testing and deployment

[![Portfolio tests](https://github.com/AbdulHayee-Kamboh/AHK-PORTFOLIO/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/AbdulHayee-Kamboh/AHK-PORTFOLIO/actions/workflows/test.yml)

Run `npm test` to check cube rotations, move history, trophy animation, motion preferences, site assets and résumé downloads. GitHub Actions runs the suite on pushes and pull requests. The [browser checklist](tests/README.md) covers desktop and mobile layouts.

On pushes to `main`, Vercel publishes the files listed in [vercel.json](vercel.json) to [abdulhayeekamboh.vercel.app](https://abdulhayeekamboh.vercel.app). The build copies the public site into `dist/` and leaves development tools, tests and documentation out of the deployment.

## Editing the portfolio

| To change | Start here |
| --- | --- |
| Text, skills and links | Search for `EDIT` in [index.html](index.html) |
| Typography, spacing and mobile layouts | [style.css](style.css) |
| Cube logic and rendering | [js/cube.js](js/cube.js) |
| Navigation, portrait, trophy and motion | [js/main.js](js/main.js) and [js/motion.js](js/motion.js) |
| Artwork and fonts | [assets](assets/) and [media](media/) |
| Résumé in the header and footer | Replace [Abdul-Hayee-Resume.pdf](Abdul-Hayee-Resume.pdf) using the same filename |

Manrope, DM Sans and DM Mono are bundled with their SIL Open Font License notices in [assets/fonts.css](assets/fonts.css).
