/** Refracts the actual photographic waterfront in narrow strips at the waterline. */
export class MaisonCoast {
  constructor(canvas, visual, compact, reduced) {
    this.canvas = canvas;
    this.visual = visual;
    this.compact = compact;
    this.reduced = reduced;
    this.context = canvas.getContext('2d', { alpha: true });
    this.visible = false;
    this.frame = 0;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.viewport = new IntersectionObserver(([entry]) => {
      this.onScreen = entry.isIntersecting;
      if (this.onScreen) this.schedule();
    });
    this.viewport.observe(visual);
    this.onScreen = true;
  }

  resize() {
    if (!this.canvas.clientWidth || !this.canvas.clientHeight) return;
    const ratio = Math.min(1, 840 / this.canvas.clientWidth);
    this.canvas.width = Math.round(this.canvas.clientWidth*ratio);
    this.canvas.height = Math.round(this.canvas.clientHeight*ratio);
    this.schedule();
  }

  show(active) {
    this.visible = active;
    if (!active || this.reduced()) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.context?.clearRect(0,0,this.canvas.width,this.canvas.height);
    } else this.schedule();
  }

  setImage(image) {
    this.image = image;
    this.schedule();
  }

  schedule() {
    if (this.frame || !this.visible || !this.onScreen || document.hidden || this.reduced() || !this.context || !this.image) return;
    this.frame = requestAnimationFrame(now => this.draw(now));
  }

  draw(now) {
    this.frame = 0;
    if (!this.visible || !this.onScreen || this.reduced() || document.hidden) return;
    const image = this.image;
    const width = this.canvas.width;
    const height = this.canvas.height;
    if (image.complete && image.naturalWidth && width && height && (!this.last || now-this.last > (this.compact.matches ? 75 : 52))) {
      const fullHeight = this.visual.clientHeight * (height / this.canvas.clientHeight);
      const displayRatio = Math.max(width/image.naturalWidth, fullHeight/image.naturalHeight);
      const sx = (image.naturalWidth-width/displayRatio) / 2;
      const sy = (image.naturalHeight-fullHeight/displayRatio) * (this.compact.matches ? .52 : .53);
      const origin = fullHeight-height;
      const waterLine = (image.naturalHeight*.922-sy)*displayRatio - origin;
      const step = Math.max(2,Math.floor(height/21));
      const tide = now/1000;
      this.context.clearRect(0,0,width,height);
      for (let y = Math.max(0, Math.ceil(waterLine)); y < height; y += step) {
        const depth = Math.min(1, Math.max(0,(y-waterLine+2)/height));
        const wave = (Math.sin(y*.25 + tide*2.1)+Math.cos(y*.72 - tide*1.42)*.42)*depth;
        const displacement = wave*width*.0042;
        const band = Math.min(step,height-y);
        this.context.globalAlpha = Math.min(1, depth*7);
        this.context.drawImage(image, sx+(5-displacement)/displayRatio, sy+(origin+y)/displayRatio,
          (width-10)/displayRatio, band/displayRatio, 5,y,width-10,band);
      }
      this.context.globalAlpha = 1;
      this.last = now;
    }
    this.schedule();
  }

  destroy() {
    this.show(false);
    this.observer.disconnect();
    this.viewport.disconnect();
  }
}
