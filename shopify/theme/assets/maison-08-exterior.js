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
    this.marker = element.querySelector('[data-tower-marker]');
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

    this.coast.show(this.active);
    this.coast.setImage(this.still.querySelector('img'));
    listen(document, 'visibilitychange', () => this.coast.schedule());
    listen(matchMedia('(prefers-reduced-motion: reduce)'), 'change', () => this.coast.show(this.active && !this.liveMode));
    listen(this.enableButton, 'click', () => this.liveMode ? this.cinematic() : this.enable());
    for (const button of this.buttons) listen(button, 'click', () => this.setMode(button.dataset.towerMode));
    listen(this.visual, 'pointerdown', event => this.press(event));
    listen(this.visual, 'pointermove', event => this.move(event));
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      listen(this.visual, name, () => { this.pointer = null; });
    }
    if (this.active) this.poster();
  }

  reflectMode() {
    this.element.dataset.time = this.mode;
    for (const button of this.buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.towerMode === this.mode));
    }
    this.onMode(this.mode);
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

  async enable() {
    if (!this.active || this.loading || this.failed || this.destroyed) return;
    if (this.viewer) {
      this.liveMode = true;
      this.viewer.show(true);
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
        onMarker: (x,y) => {
          if (!this.active || !this.liveMode) return;
          if (this.element.dataset.live !== 'true') {
            this.element.dataset.live = 'true';
            this.enableButton.textContent = this.enableButton.dataset.cinematic;
            this.enableButton.setAttribute('aria-pressed','true');
            this.coast.show(false);
          }
          this.marker.style.left = `${Math.min(this.compact.matches ? 67 : 88, Math.max(10,x))}%`;
          this.marker.style.top = `${Math.min(89, Math.max(11,y))}%`;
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
    this.marker.style.removeProperty('left');
    this.marker.style.removeProperty('top');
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
    this.element.hidden = !active;
    this.element.classList.remove('is-entering');
    this.posterMotion?.cancel();
    if (this.viewer) this.viewer.show(active && this.liveMode);
    this.coast.show(active && !this.liveMode);
    if (active && !this.liveMode) this.poster();
  }

  async approach() {
    this.element.classList.add('is-entering');
    if (this.viewer && this.element.dataset.live === 'true') {
      await this.viewer.approach();
    } else {
      const x = this.compact.matches ? '55%' : '64%';
      const motion = this.visual.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.76)' }],
        { duration: 730, easing: 'cubic-bezier(.38,.08,.23,1)', fill: 'forwards' },
      );
      this.posterMotion = motion;
      this.visual.style.transformOrigin = x + ' 54%';
      await motion.finished.catch(() => {});
    }
  }

  press(event) {
    if (!this.liveMode || !this.viewer || !event.isPrimary || event.button !== 0 || event.target.closest('a,button')) return;
    this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, captured: false };
  }

  move(event) {
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId || !this.viewer) return;
    const dx = event.clientX - pointer.x;
    if (!pointer.captured) {
      if (Math.abs(dx) < 7 || Math.abs(event.clientY - pointer.y) > Math.abs(dx)) return;
      this.visual.setPointerCapture(event.pointerId);
      pointer.captured = true;
    }
    pointer.x = event.clientX;
    this.viewer.orbit(dx);
  }

  destroy() {
    this.destroyed = true;
    this.posterMotion?.cancel();
    this.coast.destroy();
    this.viewer?.destroy();
  }
}
