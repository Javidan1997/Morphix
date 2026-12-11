import {parts, next, pose, parseView, shareView} from './state.js';

let current = parseView(location.href);
let visual = pose(current.step);
let animation = 0;
let shareAttempt = 0;
const axes = {body:[334,51,123], cartridge:[367,35,86], collar:[373,47,121]};
const label = {assembled:'01 / Assembled', released:'02 / Collar released', exploded:'03 / Parts visible'};
const $ = id => document.getElementById(id);
const buttons = [...document.querySelectorAll('[data-action]')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function draw(state) {
 for (const key of Object.keys(axes)) $(key).setAttribute('transform', 'translate(' + state[key].toFixed(2) + ' 0)');
 const outline = $('focus-outline');
 const anchor = axes[current.focus];
 outline.setAttribute('cx', String(anchor[0] + state[current.focus]));
 outline.setAttribute('rx', String(anchor[1]));
 outline.setAttribute('ry', String(anchor[2]));
 outline.setAttribute('opacity', current.step === 'assembled' ? '0' : '1');
 $('axis').setAttribute('opacity', current.step === 'exploded' ? '1' : '0');
}

function update() {
 $('label').textContent = label[current.step];
 $('part-title').textContent = parts[current.focus].title;
 $('part-copy').textContent = parts[current.focus].copy;
 for (const button of buttons) {
  const action = button.dataset.action;
  if (action === 'explode') button.disabled = current.step === 'assembled';
  if (action === 'release') button.setAttribute('aria-pressed', String(current.step === 'released'));
  else if (action === 'explode') button.setAttribute('aria-pressed', String(current.step === 'exploded'));
  else if (Object.hasOwn(parts, action)) button.setAttribute('aria-pressed', String(current.focus === action));
 }
 document.documentElement.dataset.step = current.step;
}

function setPose(target) {
 cancelAnimationFrame(animation);
 if (reducedMotion.matches) {
  visual = {...target};
  draw(visual);
  return;
 }
 const from = {...visual};
 const start = performance.now();
 const tick = now => {
  const unit = Math.max(0, Math.min(1, (now - start) / 700));
  const ease = unit * unit * (3 - 2 * unit);
  visual = Object.fromEntries(Object.keys(axes).map(key => [key, from[key] + (target[key] - from[key]) * ease]));
  draw(visual);
  if (unit < 1) animation = requestAnimationFrame(tick);
 };
 animation = requestAnimationFrame(tick);
}

function clearShare() {
 shareAttempt++;
 $('share-result').textContent = '';
 $('copy-fallback').hidden = true;
 $('share-url').value = '';
}

for (const button of buttons) button.addEventListener('click', () => {
 const before = current;
 current = next(current, button.dataset.action);
 if (before.step !== current.step || before.focus !== current.focus) clearShare();
 update();
 if (before.step === current.step) draw(visual);
 else setPose(pose(current.step));
});
reducedMotion.addEventListener('change', event => {
 if (event.matches) {
  cancelAnimationFrame(animation);
  visual = pose(current.step);
  draw(visual);
 }
});

$('share-view').addEventListener('click', async () => {
 clearShare();
 const attempt = shareAttempt;
 const url = shareView(location.href, current);
 try {
  await navigator.clipboard.writeText(url);
  if (shareAttempt === attempt) $('share-result').textContent = 'Link copied.';
 } catch {
  if (shareAttempt !== attempt) return;
  $('copy-fallback').hidden = false;
  const input = $('share-url');
  input.value = url;
  input.focus({preventScroll:true});
  input.select();
  input.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
  $('share-result').textContent = 'Copy the selected link to share this view.';
 }
});
document.querySelector('[data-interactive]').hidden = false;
draw(visual);
update();
