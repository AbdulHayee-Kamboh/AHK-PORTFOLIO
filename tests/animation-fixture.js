// Run the production scripts against a small DOM stand-in. A manual clock
// lets tests inspect mid-animation states without waiting for real frames.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

function fixture({ width = 390, reduced = false, failImage = false } = {}) {
  const elements = new Map();
  const frames = new Map();
  const visibility = new Map();
  const images = [];
  const draws = [];
  let time = 100;
  let id = 0;

  function frame(ms = 1000 / 60) {
    time += ms;
    for (const [handle, callback] of [...frames]) {
      if (frames.delete(handle)) callback(time);
    }
  }

  function advance(ms) {
    const end = time + ms;
    while (time < end) frame(Math.min(end - time, 40));
  }

  function select(key) {
    if (!elements.has(key)) elements.set(key, new Element());
    return elements.get(key);
  }

  function gradient() { return { addColorStop() {} }; }
  const context = new Proxy({
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    drawImage(sheet, x, y, size) { draws.push({ src: sheet.src, x, y, size }); },
  }, {
    // Paint operations unrelated to the tests can be ignored.
    get: (obj, key) => obj[key] ?? (() => {}),
  });

  class Element {
    events = new Map();
    classes = new Set();
    classList = {
      add: name => this.classes.add(name),
      remove: name => this.classes.delete(name),
      contains: name => this.classes.has(name),
      toggle: (name, on) => on ? this.classes.add(name) : this.classes.delete(name),
    };
    attrs = {};
    log = [];
    style = { setProperty() {} };
    dataset = {};
    offsetWidth = width;
    clientWidth = width;
    querySelector = select;
    querySelectorAll = key => key === 'button[data-command]' ? commands : [];
    set textContent(text) { this.log.push(text); }
    get textContent() { return this.log.at(-1); }
    setAttribute(key, value) { this.attrs[key] = String(value); }
    removeAttribute(key) { delete this.attrs[key]; }
    getContext(kind) { return kind === '2d' ? context : null; }
    getBoundingClientRect() { return { left: 0, top: 0, width, height: width }; }
    setPointerCapture() {}
    addEventListener(name, fn) {
      if (!this.events.has(name)) this.events.set(name, []);
      this.events.get(name).push(fn);
    }
    async emit(name, props = {}) {
      const event = { type: name, preventDefault() {}, ...props };
      await Promise.all((this.events.get(name) || []).map(fn => fn(event)));
    }
  }

  const commands = ['mix', 'undo', 'solve'].map(command => {
    const el = select('[data-command=' + command + ']');
    el.dataset.command = command;
    return el;
  });
  const document = new Element();
  document.documentElement = new Element();
  if (reduced) document.documentElement.classList.add('still');
  const window = new Element();
  const math = Object.create(Math);
  let seed = 33;
  math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  function run(file) {
    const source = readFileSync(join(__dirname, '..', 'js', file), 'utf8');
    vm.runInNewContext(source, {
      document, window, navigator: {}, Math: math, devicePixelRatio: 1,
      requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
      cancelAnimationFrame(handle) { frames.delete(handle); },
      ResizeObserver: class { observe() {} },
      IntersectionObserver: class {
        constructor(callback) { this.callback = callback; }
        observe(el) {
          const show = isIntersecting => this.callback([{ isIntersecting }]);
          visibility.set(el, show);
          if (file === 'cube.js') show(true);
        }
        disconnect() {}
      },
      Image: class {
        async decode() {
          images.push(this.src);
          if (failImage) {
            failImage = false;
            throw new Error('Simulated missing sheet');
          }
        }
      },
    }, { filename: file });
  }

  return { select, commands, window, run, advance, frame, images, draws, visibility };
}

module.exports = { fixture };
