<p align="center">
  <a href="https://abdul-hayee-kamboh-review.wasy-and-zay-6413.chatgpt.site">
    <img src="assets/ah.svg" alt="AH" width="86" height="52">
  </a>
</p>

# Abdul Hayee Kamboh · AHK Portfolio

**AI Undergraduate & Developer | FAST-NUCES Karachi**

[View my portfolio](https://abdul-hayee-kamboh-review.wasy-and-zay-6413.chatgpt.site) · [Try the cube](https://abdul-hayee-kamboh-review.wasy-and-zay-6413.chatgpt.site/#project) · [Spin the trophy](https://abdul-hayee-kamboh-review.wasy-and-zay-6413.chatgpt.site/#achievement) · [Résumé](Abdul-Hayee-Resume.pdf)

I’m pursuing a Bachelor of Science in Artificial Intelligence at FAST-NUCES Karachi. My portfolio brings two first-semester experiences to life through a puzzle you can solve and a trophy you can rotate.

## Interactive features

### Rubik’s Cube

My Programming Fundamentals project used C and Raylib. For this website, I recreated the cube in JavaScript with WebGL and a Canvas 2D fallback. The browser tracks the position and orientation of all 27 pieces. Solve reverses the turns made since the cube was last solved. Undo restores the previous action and its move count.

### ACM Coder’s Cup 2026

We placed 4th in the team qualifiers and 12th in the finals. Our house finished 2nd. The trophy rotates through 72 views, with smaller images for narrow screens and data-saving mode.

### Controls

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Rotate the cube | Drag the cube | Arrow keys, Home to reset |
| Turn a face | Click or tap a face | F, B, L, R, U or D |
| Reverse a turn | Shift + click | Shift + face key |
| Rotate the trophy | Drag or select Spin trophy | Arrow keys, Home for the front view |

Focus the cube or trophy with Tab before using its keys. The motion button on the home screen remembers your preference.

## Run locally

The website uses plain HTML, CSS and JavaScript. All fonts, images and scripts are included. The local preview and automated tests use Node.js 20 or newer with no external packages.

```sh
git clone https://github.com/AbdulHayee-Kamboh/AHK-PORTFOLIO.git
cd AHK-PORTFOLIO
npm start
```

Open [localhost on port 8080](http://127.0.0.1:8080) in your browser. Press Ctrl+C to stop the server. You can also open `index.html` with Live Server in VS Code.

## Run the tests

```sh
npm test
```

The tests cover cube rotations and hit detection, move counting, undo and solve, trophy animation, motion preferences, local assets and résumé downloads. Animation tests use a simulated clock so they can run without a browser. See the [browser checklist](tests/README.md) for visual checks on desktop and mobile.

## Edit the site

| File or directory | What it contains |
| --- | --- |
| [index.html](index.html) | Profile, education, achievements, project description, skills and contact links. Search for `EDIT` to jump between sections. |
| [style.css](style.css) | Black and gold theme, typography, responsive layouts and transitions |
| [js/cube.js](js/cube.js) | Cube math, rendering, controls and action history |
| [js/main.js](js/main.js) | Navigation, portrait artwork, trophy rotation and the cube lesson |
| [js/motion.js](js/motion.js) | Motion preferences applied before the first paint |
| [assets](assets/) and [media](media/) | Portrait, monogram, fonts, illustrations, trophy frames and sprite sheets |
| [Abdul-Hayee-Resume.pdf](Abdul-Hayee-Resume.pdf) | The PDF linked in the header and footer |
| [scripts](scripts/) and [tests](tests/) | Local preview server and automated checks |

## Static hosting

Serve `index.html`, `style.css`, `Abdul-Hayee-Resume.pdf`, `js/`, `assets/` and `media/` together. Keep the paths and capitalization intact. There is no build step. The live portfolio linked above is hosted separately from this repository.

The bundled Manrope, DM Sans and DM Mono fonts include their SIL Open Font License notices in [assets/fonts.css](assets/fonts.css).
