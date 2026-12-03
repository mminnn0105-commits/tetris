const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const drawCalls = {};
const elements = new Map();
let keyHandler;
let animationFrame;
function element(selector) {
  if (elements.has(selector)) return elements.get(selector);
  const id = selector.replace(/^#/, '');
  const el = {
    id, width: id === 'gameCanvas' ? 300 : id === 'holdCanvas' ? 150 : 90,
    height: id === 'gameCanvas' ? 600 : id === 'holdCanvas' ? 76 : 66,
    hidden: false, textContent: '', onclick: null, attrs: {},
    classList: { add() {}, remove() {} }, offsetWidth: 300,
    setAttribute(name, value) { this.attrs[name] = value; },
    getContext() {
      if (!drawCalls[id]) drawCalls[id] = 0;
      return {
        globalAlpha: 1, fillStyle: '', strokeStyle: '', lineWidth: 1,
        clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, strokeRect() {},
        fillRect(_x, _y, w, h) { if (w > 0 && h > 0) drawCalls[id]++; },
      };
    },
  };
  elements.set(selector, el);
  return el;
}
const document = { querySelector: element, addEventListener(type, fn) { if (type === 'keydown') keyHandler = fn; } };
const window = { addEventListener() {} };
const localStorage = { getItem() { return '0'; }, setItem() {} };
const sandbox = { document, window, localStorage, performance: { now: () => 0 }, requestAnimationFrame(fn) { animationFrame = fn; }, setTimeout() {}, console, Math, Number, String, Array, Object };
vm.runInNewContext(script, sandbox, { filename: 'index.html inline script' });
function inspect(expr) { return vm.runInNewContext(expr, sandbox); }
function assertPreviews(label) {
  const painted = ['next0', 'next1', 'next2'].map(id => drawCalls[id] || 0);
  if (!painted.every(n => n > 0)) throw new Error(`${label}: next queue preview canvases are blank (${painted})`);
  console.log(`${label}: all three next-piece previews painted`);
}
assertPreviews('initial screen');
const previewPaintsBefore = ['next0', 'next1', 'next2'].map(id => drawCalls[id]);
element('#startBtn').onclick();
assertPreviews('active game');
const previewPaintsAfter = ['next0', 'next1', 'next2'].map(id => drawCalls[id]);
if (!previewPaintsAfter.every((n, i) => n > previewPaintsBefore[i])) throw new Error('queue previews did not update on game start');
console.log('previews update after starting a new game');
function press(key) { keyHandler({ key, repeat: false, preventDefault() {} }); }
function tick(ms, count = 1) {
  for (let i = 0; i < count; i++) {
    const cb = animationFrame;
    if (!cb) throw new Error('game animation loop was not scheduled');
    cb(ms + i * 80);
  }
}
for (let i = 0; i < 6; i++) {
  if (inspect('state') !== 'playing') throw new Error(`game stopped before hard drop ${i + 1}: ${inspect('state')}`);
  const expectedType = inspect('queue[0]');
  press(' ');
  if (inspect('state') !== 'playing') throw new Error(`game stopped after hard drop ${i + 1}: ${inspect('state')}`);
  const spawnedPieceY = inspect('current.y');
  const spawnedType = inspect('current.type');
  if (spawnedType !== expectedType) throw new Error(`hard drop ${i + 1} spawned ${spawnedType}, but next queue was ${expectedType}`);
  tick(1000 + i * 1200, 12);
  const afterFall = inspect('current.y');
  if (afterFall <= spawnedPieceY) throw new Error(`next piece after drop ${i + 1} did not descend (${spawnedPieceY} -> ${afterFall})`);
}
console.log('gameplay regression: six consecutive hard drops spawn and descend the next piece');
element('#startBtn').onclick();
const landedPiece = inspect('current');
while (!inspect('collides(current, 0, 1)')) inspect('current.y++');
const landedType = landedPiece.type;
const expectedAfterLock = inspect('queue[0]');
for (let i = 0; i < 10; i++) tick(30000 + i * 80);
if (inspect('current.type') === landedType) throw new Error('grounded piece stayed locked instead of spawning the next piece');
if (inspect('current.type') !== expectedAfterLock) throw new Error(`landing spawned ${inspect('current.type')}, expected queued ${expectedAfterLock}`);
console.log('gravity landing regression: grounded piece locks and spawns the queued next piece');
