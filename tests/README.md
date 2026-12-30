# Portfolio checks

Run `npm test` from the repository root. To run only the interaction tests, use `node --test tests/controls.test.js tests/trophy.test.js`.

The tests use Node’s test runner, the production JavaScript, a simulated animation clock and an HTTP server on a temporary local port. They check logic and file availability. Use the following checks for rendering, layout and actual device input.

## Browser checklist

Start the site with `npm start`. Open [the local preview](http://127.0.0.1:8080) at desktop width and at a phone width such as 390 px.

- [ ] Open each navigation link. On mobile, select a section and check that the menu closes.
- [ ] Pause motion on the home screen, reload and confirm the choice persists. Resume motion.
- [ ] Spin the trophy and stop it mid-turn. Drag it, then press Home while it has focus. The original front view should return.
- [ ] On mobile, confirm Spin trophy sits below the trophy and the cube controls sit below the cube.
- [ ] On a fresh page, select Scramble, Solve, Undo and Undo again. Expect 12 moves, 20 moves, 12 moves and finally 0 moves.
- [ ] Turn a face, drag the cube and use the arrow keys. Only the face turn should increase the count. The portrait cube should have no counter.
- [ ] Open How it works, turn the illustrated face four times and close the dialog with Escape.
- [ ] On mobile, check that the contact logo appears above the address and contact buttons. Confirm the page has no sideways scrolling.
- [ ] Open both résumé downloads and compare them. Check that the GitHub and LinkedIn buttons point to the intended profiles.
