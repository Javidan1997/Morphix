import { cart, emit, isDemo, prefersReducedMotion } from 'cfg-core';
import { MaisonExterior } from 'maison-08-exterior';

function hydrate(node) {
  node.querySelectorAll('[data-src], [data-srcset]').forEach(element => {
    for (const attribute of ['srcset', 'src']) {
      const value = element.dataset[attribute];
      if (value) {
        element.setAttribute(attribute, value);
        delete element.dataset[attribute];
      }
    }
  });
}

function sameWindow(event) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

class MaisonHouse {
  constructor(root) {
    this.root = root;
    this.model = root.querySelector('[data-maison-model]');
    this.canvas = root.querySelector('[data-maison-canvas]');
    this.overview = root.querySelector('[data-overview]');
    this.mount = root.querySelector('[data-room-mount]');
    this.toggle = root.querySelector('[data-maison-orbit]');
    this.markers = [...root.querySelectorAll('[data-room-marker]')];
    this.rooms = this.markers.map(marker => marker.dataset.maisonRoom);
    this.templates = new Map([...root.querySelectorAll('[data-room-template]')].map(template => [template.dataset.roomTemplate, template]));
    this.paths = new Map([...this.templates].flatMap(([room, template]) => {
      const url = new URL(template.dataset.roomUrl, location.href);
      return url.hash ? [] : [[url.pathname, room]];
    }));
    this.listeners = new AbortController();
    this.pointers = new Map();
    this.mobileEnter = root.querySelector('[data-mobile-enter-label]');
    this.enterFormat = root.querySelector('[data-mobile-enter-format]').content.textContent;

    this.listen(root, 'click', event => this.onClick(event));
    this.listen(root, 'focusin', event => {
      const room = event.target.closest('[data-maison-select]')?.dataset.maisonSelect;
      if (room) this.select(room);
    });
    this.markers.forEach(marker => this.listen(marker, 'pointerenter', event => {
      if (event.pointerType === 'mouse') this.select(marker.dataset.maisonRoom);
    }));
    this.listen(this.model, 'pointerdown', event => this.startDrag(event));
    this.listen(this.model, 'pointermove', event => this.moveDrag(event));
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      this.listen(this.model, name, event => this.endDrag(event));
    }
    this.listen(this.model, 'wheel', event => {
      if (!this.viewer || !this.model.classList.contains('is-live') || event.ctrlKey) return;
      event.preventDefault();
      this.viewer.zoom(event.deltaY);
    }, { passive: false });
    this.listen(this.canvas, 'keydown', event => this.onViewerKey(event));
    this.listen(window, 'popstate', () => this.syncHistory());
    this.listen(window, 'hashchange', () => this.syncHistory());
    this.mobile = matchMedia('(max-width: 760px)');
    this.listen(this.mobile, 'change', () => this.loadOverviewImages());
    this.exterior = new MaisonExterior(root.querySelector('[data-maison-tower]'), {
      reduced: prefersReducedMotion,
      listen: this.listen.bind(this),
      onMode: mode => {
        this.root.dataset.time = mode;
        this.viewer?.setTimeOfDay(mode);
      },
    });
    this.loadOverviewImages();
    this.syncHistory();
    this.startDefault3D();
  }

  listen(element, name, handler, options = {}) {
    element.addEventListener(name, handler, { ...options, signal: this.listeners.signal });
  }

  loadOverviewImages() {
    if (this.root.dataset.room !== 'overview') return;
    hydrate(this.model);
    hydrate(this.root.querySelector(`[data-room-card="${this.root.dataset.active}"]`));
    if (this.mobile.matches) hydrate(this.root.querySelector('.maison-room-nav'));
  }

  select(room) {
    this.root.dataset.active = room;
    this.root.querySelector('[data-room-progress]').textContent = String(this.rooms.indexOf(room) + 1).padStart(2, '0');
    this.root.querySelectorAll('[data-maison-select]').forEach(link => {
      if (link.dataset.maisonSelect === room) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    this.root.querySelectorAll('[data-room-card]').forEach(card => {
      card.hidden = card.dataset.roomCard !== room;
      if (!card.hidden) hydrate(card);
    });
    const name = this.root.querySelector(`[data-room-card="${room}"] p`).textContent;
    this.mobileEnter.textContent = this.enterFormat.replace('__room__', name);
    const url = this.markers.find(marker => marker.dataset.maisonRoom === room).href;
    this.root.querySelectorAll('[data-maison-enter]').forEach(link => { link.href = url; });
  }

  syncHistory() {
    const suffix = location.hash.startsWith('#room-') ? location.hash.slice(6)
      : this.paths.get(location.pathname.replace(/\/$/, ''));
    const room = this.templates.has(suffix) ? suffix
      : location.hash === '#residence' ? 'overview' : 'tower';
    if (this.root.dataset.room !== room || this.busy) this.show(room, { focus: false });
  }

  async navigate(room, url) {
    if (this.busy) return;
    this.busy = true;
    const serial = this.serial = (this.serial || 0) + 1;
    const from = this.root.dataset.room;
    const template = this.templates.get(room);
    const picture = template?.content.querySelector('[data-room-frame] picture');
    const portrait = this.mobile.matches ? picture?.querySelector('source') : null;
    const imageUrl = portrait?.srcset || picture?.querySelector('img')?.src;
    if (imageUrl) {
      const preload = new Image();
      preload.src = imageUrl;
      this.preload = preload;
    }

    if (!prefersReducedMotion()) {
      const live = this.viewer && this.model.classList.contains('is-live');
      const fromTower = from === 'tower';
      if (fromTower) await this.exterior.approach(room);
      else if (live && from === 'overview' && this.rooms.includes(room)) {
        this.root.classList.add('is-room-flight');
        await this.viewer.flyTo(room, 780);
      }
      if (this.serial !== serial || this.listeners.signal.aborted) return;

      const surface = fromTower ? this.exterior.element : from === 'overview' ? this.overview : this.mount;
      this.animation = surface.animate([{ opacity: 1 }, { opacity: .18 }], { duration: 215, easing: 'ease-in', fill: 'forwards' });
      await this.animation.finished.catch(() => {});
    }
    if (this.serial !== serial || this.listeners.signal.aborted) return;
    history.pushState(null, '', url);
    this.show(room);
  }

  show(room, { focus = true } = {}) {
    this.serial = (this.serial || 0) + 1;
    this.closeResidenceViewer();
    this.animation?.cancel();
    this.busy = false;
    this.root.classList.remove('is-room-flight');
    this.root.dataset.room = room;
    this.overview.hidden = room !== 'overview';
    this.exterior.show(room === 'tower');
    if (room === 'tower') {
      this.mount.replaceChildren();
      document.title = this.root.dataset.overviewTitle;
    } else if (room === 'overview') {
      this.mount.replaceChildren();
      this.viewer?.reset();
      this.select(this.root.dataset.active);
      this.loadOverviewImages();
      document.title = this.root.dataset.overviewTitle;
    } else {
      if (this.rooms.includes(room)) this.select(room);
      const template = this.templates.get(room);
      this.mount.replaceChildren(template.content.cloneNode(true));
      const residence = this.mount.querySelector('[data-maison-title]');
      const roomName = residence ? `${residence.textContent} · ${residence.dataset.maisonTitle}`
        : this.root.querySelector(`[data-room-card="${room}"] p`).textContent;
      document.title = `${roomName} | MAISON 08`;
    }
    const surface = room === 'tower' ? this.exterior.element : room === 'overview' ? this.overview : this.mount;
    if (focus) {
      const heading = surface.querySelector('h1');
      heading.focus({ preventScroll: true });
      const header = document.querySelector('.maison-head');
      if (header.getBoundingClientRect().bottom < 0) header.scrollIntoView();
    }
    if (!prefersReducedMotion()) surface.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 290, easing: 'ease-out' });
    this.startDefault3D();
  }

  startDefault3D() {
    const room = this.root.dataset.room;
    if (room === 'tower') {
      if (!this.exterior.liveMode) this.exterior.enable();
    } else if (room === 'overview') {
      this.enableViewer();
    } else {
      const button = this.mount.querySelector('[data-residence-orbit]');
      if (button) this.enableResidenceViewer(button, false);
    }
  }

  async enableViewer({ focus = false } = {}) {
    if (this.model.classList.contains('is-live')) return;
    if (this.loading || this.unavailable) return;
    if (this.viewer) {
      this.setLive(true);
      if (focus) this.canvas.focus({ preventScroll: true });
      return;
    }
    this.loading = true;
    this.toggle.setAttribute('aria-busy', 'true');
    this.toggle.querySelector('span').textContent = this.root.dataset.loading;
    this.announce(this.root.dataset.loading);
    try {
      const { createViewer } = await import(this.root.dataset.viewer);
      const viewer = await createViewer(this.canvas, this.root.dataset.model, markers => this.project(markers), () => this.fail());
      if (this.listeners.signal.aborted) { viewer.destroy(); return; }
      this.viewer = viewer;
      this.viewer.setTimeOfDay(this.root.dataset.time);
      this.setLive(true);
      if (focus && this.root.dataset.room === 'overview') this.canvas.focus({ preventScroll: true });
      if (this.pendingDrag) {
        this.viewer.rotate(this.pendingDrag.dx, this.pendingDrag.dy);
        this.pendingDrag = null;
      }
      this.announce(this.root.dataset.drag);
    } catch {
      this.fail();
    } finally {
      this.toggle.removeAttribute('aria-busy');
      this.loading = false;
    }
  }

  announce(message) {
    this.root.querySelector('[data-maison-status]').textContent = message;
  }

  setLive(active) {
    this.model.classList.toggle('is-live', active);
    this.toggle.setAttribute('aria-pressed', String(active));
    this.toggle.querySelector('span').textContent = active ? this.root.dataset.static : this.root.dataset.rotate;
    this.canvas.tabIndex = active ? 0 : -1;
    this.root.querySelector('[data-maison-hint]').hidden = !active;
    this.root.querySelector('[data-maison-scene-controls]').hidden = !active;
    if (!active) this.pointers.clear();
    if (active) this.viewer?.redraw();
    if (!active) {
      for (const marker of this.markers) {
        marker.style.removeProperty('left');
        marker.style.removeProperty('top');
      }
    }
  }

  project(positions) {
    if (!this.model.classList.contains('is-live')) return;
    for (const [index, marker] of this.markers.entries()) {
      const position = positions[index];
      marker.style.left = `${Math.min(92, Math.max(7, position.x))}%`;
      marker.style.top = `${Math.min(94, Math.max(7, position.y))}%`;
    }
  }

  fail() {
    this.viewer?.destroy();
    this.viewer = null;
    this.unavailable = true;
    this.setLive(false);
    this.toggle.querySelector('span').textContent = this.root.dataset.unavailableShort;
    this.toggle.disabled = true;
    this.announce(this.root.dataset.unavailable);
  }

  startDrag(event) {
    if (event.button !== 0 || event.target.closest('a, button') || this.unavailable) return;
    const live = this.model.classList.contains('is-live');
    if (!event.isPrimary && (!live || event.pointerType !== 'touch' || this.pointers.size !== 1)) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, active: false });
    if (live) this.model.setPointerCapture(event.pointerId);
  }

  moveDrag(event) {
    const pointer = this.pointers.get(event.pointerId);
    if (!pointer) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (this.pointers.size === 2) {
      const other = [...this.pointers.values()].find(value => value !== pointer);
      const previous = Math.hypot(other.x - pointer.x, other.y - pointer.y);
      const current = Math.hypot(other.x - event.clientX, other.y - event.clientY);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (previous > 6 && current > 6) this.viewer?.zoom(Math.log(previous / current) * 1250);
      return;
    }
    if (!pointer.active && Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
    if (!pointer.active) {
      const live = this.model.classList.contains('is-live');
      if (event.pointerType === 'touch' && !live && Math.abs(dy) > Math.abs(dx)) {
        this.pointers.delete(event.pointerId);
        return;
      }
      pointer.active = true;
      this.model.setPointerCapture(event.pointerId);
      this.enableViewer();
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (this.viewer) this.viewer.rotate(dx, dy);
    else {
      this.pendingDrag ||= { dx: 0, dy: 0 };
      this.pendingDrag.dx += dx;
      this.pendingDrag.dy += dy;
    }
  }

  endDrag(event) {
    this.pointers.delete(event.pointerId);
  }

  onViewerKey(event) {
    if (!this.viewer) return;
    switch (event.key) {
      case 'ArrowLeft': this.viewer.rotate(20, 0); break;
      case 'ArrowRight': this.viewer.rotate(-20, 0); break;
      case 'ArrowUp': this.viewer.rotate(0, 16); break;
      case 'ArrowDown': this.viewer.rotate(0, -16); break;
      case '+': case '=': this.viewer.zoom(-120); break;
      case '-': this.viewer.zoom(120); break;
      case 'Home': this.viewer.reset(); break;
      case 'Escape': this.setLive(false); this.toggle.focus(); break;
      default: return;
    }
    event.preventDefault();
  }

  async enableResidenceViewer(button, focus) {
    const article = button.closest('[data-maison-view]');
    if (!article || !this.root.dataset.residenceViewer || this.residenceTask || this.residenceViewer) return;
    const host = article.querySelector('[data-residence-canvas]');
    const task = { article, button, host, controller: new AbortController(), pointers: new Map() };
    this.residenceTask = task;
    button.setAttribute('aria-busy', 'true');
    button.querySelector('span').textContent = this.root.dataset.loading;
    const current = () => this.residenceTask === task && article.isConnected && !this.listeners.signal.aborted;
    const update = positions => {
      if (!current()) return;
      for (const marker of article.querySelectorAll('[data-residence-product]')) {
        const point = positions[marker.dataset.residenceProduct];
        marker.hidden = !point?.visible;
        if (point?.visible) {
          marker.style.left = `${point.x.toFixed(2)}%`;
          marker.style.top = `${point.y.toFixed(2)}%`;
        }
      }
    };
    const failed = () => {
      if (!current()) return;
      this.closeResidenceViewer();
      button.disabled = true;
      button.querySelector('span').textContent = this.root.dataset.unavailableShort;
      this.announce(this.root.dataset.unavailable);
    };
    try {
      const { createResidenceViewer } = await import(this.root.dataset.residenceViewer);
      if (!current()) return;
      this.residenceViewer = createResidenceViewer(host, article.dataset.maisonView, {
        onMarkers: update, onFailure: failed, reduced: prefersReducedMotion,
      });
      article.classList.add('is-residence-live');
      article.querySelector('[data-residence-controls]').hidden = false;
      article.querySelector('[data-residence-hint]').hidden = false;
      button.setAttribute('aria-pressed', 'true');
      button.querySelector('span').textContent = this.root.dataset.static;
      host.tabIndex = 0;
      this.residenceViewer.redraw();
      this.announce(this.root.dataset.drag);
      const listen = (type, handler, options = {}) => host.addEventListener(type, handler, { ...options, signal: task.controller.signal });
      listen('pointerdown', event => {
        if (event.button !== 0 || task.pointers.size >= 2) return;
        task.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        host.setPointerCapture(event.pointerId);
      });
      listen('pointermove', event => {
        const point = task.pointers.get(event.pointerId);
        if (!point || !this.residenceViewer) return;
        if (task.pointers.size === 2) {
          const other = [...task.pointers.values()].find(value => value !== point);
          const before = Math.hypot(point.x-other.x,point.y-other.y);
          const after = Math.hypot(event.clientX-other.x,event.clientY-other.y);
          if (before > 8 && after > 8) this.residenceViewer.zoom(Math.log(before/after)*1150);
        } else this.residenceViewer.rotate(event.clientX-point.x,event.clientY-point.y);
        point.x = event.clientX; point.y = event.clientY;
      });
      for (const type of ['pointerup','pointercancel','lostpointercapture']) listen(type, event => task.pointers.delete(event.pointerId));
      listen('wheel', event => {
        if (event.ctrlKey) return;
        event.preventDefault();
        const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 160 : 1);
        this.residenceViewer?.zoom(Math.max(-450, Math.min(450, delta)));
      }, { passive: false });
      listen('keydown', event => {
        const viewer = this.residenceViewer;
        if (!viewer || event.target !== host) return;
        switch(event.key) {
          case 'ArrowLeft': viewer.rotate(28,0); break;
          case 'ArrowRight': viewer.rotate(-28,0); break;
          case 'ArrowUp': viewer.rotate(0,20); break;
          case 'ArrowDown': viewer.rotate(0,-20); break;
          case '+': case '=': viewer.zoom(-140); break;
          case '-': viewer.zoom(140); break;
          case 'Home': viewer.reset(); break;
          case 'Escape': this.closeResidenceViewer(); button.focus(); break;
          default: return;
        }
        event.preventDefault();
      });
      if (focus) host.focus({ preventScroll: true });
    } catch(error) {
      console.warn('MAISON 08 residence viewer:', error);
      failed();
    } finally {
      button.removeAttribute('aria-busy');
    }
  }

  closeResidenceViewer() {
    const task = this.residenceTask;
    this.residenceTask = null;
    task?.controller.abort();
    this.residenceViewer?.destroy();
    this.residenceViewer = null;
    if (!task) return;
    const { article, button, host } = task;
    article.classList.remove('is-residence-live');
    article.querySelector('[data-residence-controls]').hidden = true;
    article.querySelector('[data-residence-hint]').hidden = true;
    button.removeAttribute('aria-busy');
    button.setAttribute('aria-pressed', 'false');
    button.querySelector('span').textContent = this.root.dataset.rotate;
    host.tabIndex = -1;
    for (const marker of article.querySelectorAll('[data-residence-product]')) {
      marker.hidden = false;
      marker.style.removeProperty('left'); marker.style.removeProperty('top');
    }
  }

  onClick(event) {
    if (!sameWindow(event)) return;
    const target = event.target;
    const residenceToggle = target.closest('[data-residence-orbit]');
    if (residenceToggle) {
      if (this.residenceViewer) this.closeResidenceViewer();
      else this.enableResidenceViewer(residenceToggle, event.detail === 0);
      return;
    }
    const residenceZoom = target.closest('[data-residence-zoom]');
    if (residenceZoom) {
      this.residenceViewer?.zoom(Number(residenceZoom.dataset.residenceZoom));
      return;
    }
    if (target.closest('[data-residence-reset]')) {
      this.residenceViewer?.reset();
      return;
    }
    const towerLink = target.closest('[data-tower-enter]');
    if (towerLink) {
      event.preventDefault();
      const destination = towerLink.dataset.towerEnter;
      this.exterior.select(destination);
      this.navigate(destination, towerLink.href);
      return;
    }
    if (target.closest('[data-maison-orbit]')) {
      if (this.model.classList.contains('is-live')) this.setLive(false);
      else this.enableViewer({ focus: event.detail === 0 });
      return;
    }
    const zoom = target.closest('[data-maison-zoom]');
    if (zoom) {
      this.viewer?.zoom(Number(zoom.dataset.maisonZoom));
      return;
    }
    if (target.closest('[data-maison-reset]')) {
      this.viewer?.reset();
      return;
    }
    const tab = target.closest('[data-maison-room-tab]');
    if (tab && this.mobile.matches) {
      event.preventDefault();
      this.select(tab.dataset.maisonRoom);
      return;
    }
    const step = target.closest('[data-maison-step]');
    if (step) {
      const index = this.rooms.indexOf(this.root.dataset.active);
      this.select(this.rooms[(index + Number(step.dataset.maisonStep) + this.rooms.length) % this.rooms.length]);
      return;
    }
    const roomLink = target.closest('[data-maison-room], [data-maison-enter]');
    if (roomLink) {
      event.preventDefault();
      this.navigate(roomLink.dataset.maisonRoom || this.root.dataset.active, roomLink.href);
      return;
    }
    const spot = target.closest('[data-maison-spot]');
    const dialog = this.mount.querySelector('dialog');
    if (spot && dialog) {
      event.preventDefault();
      const template = this.mount.querySelector(`[data-maison-preview="${CSS.escape(spot.dataset.maisonSpot)}"]`);
      dialog.querySelector('[data-preview-content]').replaceChildren(template.content.cloneNode(true));
      dialog.showModal();
    } else if (dialog?.open && (target === dialog || target.closest('[data-maison-close]'))) {
      dialog.close();
    }
  }

  destroy() {
    this.closeResidenceViewer();
    this.listeners.abort();
    this.animation?.cancel();
    this.exterior.destroy();
    this.viewer?.destroy();
  }
}

let currentHouse;
function mountHouse() {
  currentHouse?.destroy();
  const root = document.querySelector('[data-maison-house]');
  currentHouse = root ? new MaisonHouse(root) : null;
}
mountHouse();
document.addEventListener('shopify:section:load', event => {
  if (event.target.querySelector('[data-maison-house]')) mountHouse();
});
document.addEventListener('shopify:section:unload', event => {
  if (event.target.querySelector('[data-maison-house]')) currentHouse?.destroy();
});
document.addEventListener('shopify:block:select', event => {
  const template = [...document.querySelectorAll('[data-room-template]')].find(entry =>
    entry.content.querySelector(`[data-maison-spot="${CSS.escape(event.detail.blockId)}"]`),
  );
  if (template && currentHouse) currentHouse.show(template.dataset.roomTemplate, { focus: false });
});

function selectGalleryPhoto(button) {
  const gallery = button.closest('[data-maison-product]');
  const image = gallery.querySelector('[data-maison-variant-image]');
  image.src = button.dataset.maisonPhoto;
  image.alt = button.dataset.alt;
  gallery.querySelectorAll('[data-maison-photo]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
}

document.addEventListener('click', event => {
  const menu = event.target.closest('[data-maison-menu]');
  if (menu) menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  const quantity = event.target.closest('[data-maison-quantity]');
  if (quantity) {
    const input = quantity.closest('form').elements.quantity;
    input.value = Math.max(1, Math.min(99, (input.valueAsNumber || 1) + Number(quantity.dataset.maisonQuantity)));
  }
  const gallery = event.target.closest('[data-maison-photo]');
  if (gallery) selectGalleryPhoto(gallery);
});
document.addEventListener('keydown', event => {
  const menu = document.querySelector('[data-maison-menu][aria-expanded="true"]');
  if (menu && event.key === 'Escape') { menu.setAttribute('aria-expanded', 'false'); menu.focus(); }
});
document.addEventListener('change', event => {
  const input = event.target.closest('[data-maison-buy] input[data-finish]');
  if (!input) return;
  const form = input.form;
  form.querySelector('[data-maison-price]').textContent = input.dataset.price;
  form.querySelector('[data-maison-finish]').textContent = input.dataset.finish;
  if (!input.dataset.image) return;
  const gallery = input.closest('[data-maison-product], dialog');
  const thumb = [...gallery.querySelectorAll('[data-maison-photo]')].find(button => button.dataset.maisonPhoto === input.dataset.image);
  if (thumb) selectGalleryPhoto(thumb);
  else {
    const image = gallery.querySelector('[data-maison-variant-image]');
    if (image) image.src = input.dataset.image;
    gallery.querySelectorAll('[data-maison-photo]').forEach(button => button.setAttribute('aria-pressed', 'false'));
  }
});

if (isDemo) cart.get().then(state => emit('cfg:cart', state));

