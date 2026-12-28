// What reacts to the mouse: a small label that follows it over pictures and
// the 3D scene, and main buttons that lean toward it. Mouse only.
const CONTROLS = "button, input, select, textarea, label, .as-switch";

export function startPointer() {
  if (
    !matchMedia("(hover: hover) and (pointer: fine)").matches ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return undefined;
  const label = document.createElement("div");
  label.className = "cs-cursor";
  label.setAttribute("aria-hidden", "true");
  document.body.append(label);

  const mouse = { x: -200, y: -200 };
  const at = { x: -200, y: -200 };
  let frame = 0;
  let shown = false;
  let magnet = null;

  const release = () => {
    if (magnet) magnet.style.translate = "";
    magnet = null;
  };
  const look = (target) => {
    const spot = target?.closest?.("[data-cursor]");
    const show = Boolean(spot) && !target.closest(CONTROLS);
    if (show) {
      if (label.textContent !== spot.dataset.cursor)
        label.textContent = spot.dataset.cursor;
      // Starts where the mouse is instead of flying in from its last place.
      if (!shown) Object.assign(at, mouse);
    }
    shown = show;
    label.toggleAttribute("data-on", show);

    const button = target?.closest?.(".cs-primary");
    if (button !== magnet) release();
    if (button && !button.disabled) {
      magnet = button;
      const box = button.getBoundingClientRect();
      const lean = (value, limit) => Math.max(-limit, Math.min(limit, value));
      const x = lean((mouse.x - box.left - box.width / 2) * 0.12, 7);
      const y = lean((mouse.y - box.top - box.height / 2) * 0.2, 4);
      button.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    }
    wake();
  };
  const draw = () => {
    frame = 0;
    at.x += (mouse.x - at.x) * 0.2;
    at.y += (mouse.y - at.y) * 0.2;
    // Stays on the screen near the right edge.
    const x = Math.min(at.x + 18, innerWidth - label.offsetWidth - 8);
    label.style.transform = `translate(${x.toFixed(1)}px, ${(at.y + 20).toFixed(1)}px)`;
    if (shown && Math.hypot(mouse.x - at.x, mouse.y - at.y) > 0.3) wake();
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const move = (e) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    look(e.target);
  };
  // The page moves under a still mouse.
  const scroll = () => {
    if (shown) look(document.elementFromPoint(mouse.x, mouse.y));
  };
  const leave = () => look(null);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("scroll", scroll, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(frame);
    release();
    label.remove();
    removeEventListener("pointermove", move);
    removeEventListener("scroll", scroll);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
}
