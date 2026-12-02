import { MaisonCoast } from './maison-08-coast.js';

const modes = new Set(['day', 'dusk', 'night']);
const timeKey = 'cfg-maison-08-time';

export class MaisonExterior {
  constructor(element, { reduced, listen, onMode }) {
    this.element = element;
    this.reduced = reduced;
    this.onMode = onMode;
    this.visual = element.querySelector('[data-tower-visual]');
    this.still = element.querySelector('[data-tower-still]');
    this.canvas = element.querySelector('[data-tower-canvas]');
    this.markers = [...element.querySelectorAll('[data-tower-marker]')];
    this.choices = [...element.querySelectorAll('[data-tower-select]')];
    this.entry = element.querySelector('.maison-tower-enter');
    this.controls = element.querySelector('[data-tower-controls]');
    this.pointers = new Map();
    this.selected = 'overview';
    this.enableButton = element.querySelector('[data-tower-enable]');
    this.compact = matchMedia('(max-width: 760px)');
    this.buttons = [...element.querySelectorAll('[data-tower-mode]')];
    this.coast = new MaisonCoast(element.querySelector('[data-tower-sea]'), this.visual, this.compact, this.reduced);
    this.liveMode = false;
    this.posterMode = 'dusk';
    this.mode = 'dusk';
    this.active = !element.hidden;

    try {
      const saved = sessionStorage.getItem(timeKey);
      if (modes.has(saved)) this.mode = saved;
    } catch {}
    this.reflectMode();
    this.select(this.selected);

    this.coast.show(this.active);
    this.coast.setImage(this.still.querySelector('img'));
    listen(document, 'visibilitychange', () => this.coast.schedule());
    listen(matchMedia('(prefers-reduced-motion: reduce)'), 'change', () => this.coast.show(this.active && !this.liveMode));
    listen(this.enableButton, 'click', event => this.liveMode ? this.cinematic() : this.enable(event.detail === 0));
    for (const button of this.choices) listen(button, 'click', () => this.select(button.dataset.towerSelect));
    for (const marker of this.markers) listen(marker, 'focus', () => this.select(marker.dataset.towerEnter));
    listen(this.controls, 'click', event => {
      const button = event.target.closest('button');
      if (button?.hasAttribute('data-tower-reset')) this.viewer?.reset();
      if (button?.hasAttribute('data-tower-zoom')) this.viewer?.zoom(Number(button.dataset.towerZoom));
    });
    for (const button of this.buttons) listen(button, 'click', () => this.setMode(button.dataset.towerMode));
    listen(this.visual, 'pointerdown', event => this.press(event));
    listen(this.visual, 'pointermove', event => this.move(event));
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      listen(this.visual, name, event => this.pointers.delete(event.pointerId));
    }
    listen(this.visual, 'wheel', event => {
      if (!this.liveMode || !this.viewer || event.ctrlKey) return;
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 160 : 1);
      this.viewer.zoom(Math.max(-450, Math.min(450, delta)));
    }, { passive: false });
    listen(this.visual, 'keydown', event => this.keydown(event));
    if (this.active) this.poster();
  }

  reflectMode() {
    this.element.dataset.time = this.mode;
    for (const button of this.buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.towerMode === this.mode));
    }
    this.onMode(this.mode);
  }

  select(id) {
    const marker = this.markers.find(item => item.dataset.towerEnter === id);
    if (!marker) return;
    this.selected = id;
    this.element.dataset.selected = id;
    this.entry.href = marker.href;
    this.entry.dataset.towerEnter = id;
    this.entry.querySelector('span').textContent = marker.getAttribute('aria-label');
    for (const choice of this.choices) choice.setAttribute('aria-pressed', String(choice.dataset.towerSelect === id));
    this.viewer?.select(id);
  }

  setMode(mode) {
    if (!modes.has(mode) || this.mode === mode) return;
    this.mode = mode;
    try { sessionStorage.setItem(timeKey, mode); } catch {}
    this.reflectMode();
    this.viewer?.setMode(mode);
    if (!this.liveMode || this.element.dataset.live !== 'true') this.poster();
  }

  async poster() {
    if (!this.active) return;
    const mode = this.mode;
    if (this.posterMode === mode && this.still.childElementCount) return;
    const picture = this.element.querySelector(`[data-tower-poster="${mode}"]`).content.firstElementChild.cloneNode(true);
    if (!this.still.childElementCount) {
      this.still.append(picture);
      this.posterMode = mode;
      this.coast.setImage(picture.querySelector('img'));
      return;
    }
    picture.style.opacity = '0';
    const old = [...this.still.children];
    this.still.append(picture);
    try { await picture.querySelector('img').decode(); } catch { picture.remove(); return; }
    if (!this.active || this.mode !== mode || this.element.dataset.live === 'true') {
      picture.remove();
      return;
    }
    this.posterMode = mode;
    this.coast.setImage(picture.querySelector('img'));
    picture.style.opacity = '1';
    for (const node of old) {
      node.style.opacity = '0';
      setTimeout(() => node.remove(), this.reduced() ? 0 : 550);
    }
  }

  async enable(focus = false) {
    if (!this.active || this.loading || this.failed || this.destroyed) return;
    if (this.viewer) {
      this.liveMode = true;
      this.viewer.show(true);
      this.visual.tabIndex = 0;
      if (focus) this.visual.focus({ preventScroll: true });
      return;
    }
    this.loading = true;
    this.enableButton.setAttribute('aria-busy', 'true');
    try {
      const { createTowerViewer } = await import(this.element.dataset.towerViewer);
      if (!this.active || this.destroyed) return;
      this.liveMode = true;
      this.viewer = createTowerViewer(this.canvas, this.mode, {
        reduced: this.reduced,
        selected: this.selected,
        onMarkers: positions => {
          if (!this.active || !this.liveMode) return;
          if (this.element.dataset.live !== 'true') {
            this.element.dataset.live = 'true';
            this.enableButton.textContent = this.enableButton.dataset.cinematic;
            this.enableButton.setAttribute('aria-pressed','true');
            this.coast.show(false);
            this.controls.hidden = false;
            this.visual.tabIndex = 0;
            if (focus) this.visual.focus({ preventScroll: true });
          }
          for (const marker of this.markers) {
            const { x, y } = positions[marker.dataset.towerEnter];
            marker.style.left = `${Math.min(this.compact.matches ? 65 : 86, Math.max(12,x)).toFixed(2)}%`;
            marker.style.top = `${y.toFixed(2)}%`;
            marker.hidden = y < 7 || y > 88;
          }
        },
        onFailure: () => this.fallback(),
      });
    } catch {
      this.fallback();
    } finally {
      this.loading = false;
      this.enableButton.removeAttribute('aria-busy');
    }
  }

  cinematic() {
    this.liveMode = false;
    this.viewer?.show(false);
    delete this.element.dataset.live;
    this.enableButton.textContent = this.enableButton.dataset.orbit;
    this.enableButton.setAttribute('aria-pressed','false');
    this.controls.hidden = true;
    this.visual.tabIndex = -1;
    this.pointers.clear();
    for (const marker of this.markers) {
      marker.style.removeProperty('left');
      marker.style.removeProperty('top');
      marker.hidden = false;
    }
    this.coast.show(this.active);
    this.poster();
  }

  fallback() {
    this.viewer?.destroy();
    this.viewer = null;
    this.failed = true;
    this.element.dataset.failed = 'true';
    this.cinematic();
  }

  show(active) {
    this.active = active;
    this.pointers.clear();
    this.element.hidden = !active;
    this.element.classList.remove('is-entering');
    this.posterMotion?.cancel();
    if (this.viewer) this.viewer.show(active && this.liveMode);
    this.coast.show(active && !this.liveMode);
    if (active && !this.liveMode) this.poster();
  }

  async approach(id) {
    this.element.classList.add('is-entering');
    if (this.viewer && this.element.dataset.live === 'true') {
      await this.viewer.approach(id);
    } else {
      const marker = this.markers.find(item => item.dataset.towerEnter === id);
      const style = getComputedStyle(marker);
      this.visual.style.transformOrigin = `${style.left} ${style.top}`;
      const motion = this.visual.animate(
        [{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(2.05)', filter: 'brightness(.91)' }],
        { duration: 920, easing: 'cubic-bezier(.38,.08,.23,1)', fill: 'forwards' },
      );
      this.posterMotion = motion;
      await motion.finished.catch(() => {});
    }
  }

  press(event) {
    if (!this.liveMode || !this.viewer || event.button !== 0 || event.target.closest('a,button') || this.pointers.size >= 2) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.visual.setPointerCapture(event.pointerId);
  }

  move(event) {
    const pointer = this.pointers.get(event.pointerId);
    if (!pointer || !this.viewer) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (this.pointers.size === 2) {
      const other = [...this.pointers.values()].find(value => value !== pointer);
      const before = Math.hypot(pointer.x - other.x, pointer.y - other.y);
      const after = Math.hypot(event.clientX - other.x, event.clientY - other.y);
      if (before > 8 && after > 8) this.viewer.zoom(Math.log(before / after) * 1150);
    } else {
      this.viewer.orbit(dx, dy);
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }

  keydown(event) {
    if (event.target !== this.visual || !this.liveMode || !this.viewer) return;
    switch (event.key) {
      case 'ArrowLeft': this.viewer.orbit(36, 0); break;
      case 'ArrowRight': this.viewer.orbit(-36, 0); break;
      case 'ArrowUp': this.viewer.orbit(0, 24); break;
      case 'ArrowDown': this.viewer.orbit(0, -24); break;
      case '+': case '=': this.viewer.zoom(-150); break;
      case '-': this.viewer.zoom(150); break;
      case 'Home': this.viewer.reset(); break;
      case 'Escape': this.cinematic(); this.enableButton.focus(); break;
      default: return;
    }
    event.preventDefault();
  }

  destroy() {
    this.destroyed = true;
    this.posterMotion?.cancel();
    this.coast.destroy();
    this.viewer?.destroy();
  }
}
