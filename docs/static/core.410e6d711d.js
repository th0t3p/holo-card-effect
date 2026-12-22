export const finishes = ['prism-holo', 'gold-foil', 'pearl-satin', 'aurora-glass', 'matte-linen'];
export const frames = ['classic-bevel', 'gold-trimmed', 'minimal-gallery'];
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export function tiltAt(x, y, width, height, maxTilt = 14) {
    const nx = width > 0 ? clamp(x / width, 0, 1) : .5;
    const ny = height > 0 ? clamp(y / height, 0, 1) : .5;
    const angle = Number.isFinite(maxTilt) ? clamp(maxTilt, 0, 30) : 14;
    return { rx: (.5 - ny) * 2 * angle, ry: (nx - .5) * 2 * angle, x: nx * 100, y: ny * 100 };
}
function normalize(o) {
    if (o.finish !== undefined && !finishes.includes(o.finish))
        throw new TypeError('Unknown finish');
    if (o.frame !== undefined && !frames.includes(o.frame))
        throw new TypeError('Unknown frame');
    const number = (n, fallback, a, b) => n !== undefined && Number.isFinite(n) ? clamp(n, a, b) : fallback;
    return { finish: o.finish ?? 'prism-holo', frame: o.frame ?? 'classic-bevel',
        maxTilt: number(o.maxTilt, 14, 0, 30), gloss: number(o.gloss, .55, 0, 1), damping: number(o.damping, .12, .01, 1),
        popOut: o.popOut ?? true, popDepth: number(o.popDepth, 32, 26, 36),
        disabled: o.disabled ?? false, respectReducedMotion: o.respectReducedMotion ?? true };
}
const mounts = new WeakMap();
/** Pointer + touch input; never asks for device motion permission. Call destroy on unmount. */
export function attachHoloCard(element, options = {}) {
    const settings = normalize(options);
    const win = element.ownerDocument.defaultView;
    if (!win)
        throw new TypeError('A live DOM element is required');
    mounts.get(element)?.();
    const keys = ['--holo-rx', '--holo-ry', '--holo-x', '--holo-y', '--holo-active', '--holo-gloss', '--holo-pop-depth', '--holo-shadow-x', '--holo-shadow-y'];
    const saved = keys.map(k => [k, element.style.getPropertyValue(k), element.style.getPropertyPriority(k)]);
    const hadClass = element.classList.contains('holo-card');
    const attrs = ['data-holo-finish', 'data-holo-frame', 'data-holo-pop-out'].map(k => [k, element.getAttribute(k)]);
    const mq = win.matchMedia?.('(prefers-reduced-motion: reduce)');
    let destroyed = false, raf = 0, last = 0;
    let current = { rx: 0, ry: 0, x: 50, y: 50, active: 0 };
    let target = { ...current };
    const reduced = () => settings.disabled || (settings.respectReducedMotion && !!mq?.matches);
    element.classList.add('holo-card');
    element.dataset.holoFinish = settings.finish;
    element.dataset.holoFrame = settings.frame;
    element.style.setProperty('--holo-gloss', String(settings.gloss));
    element.dataset.holoPopOut = String(settings.popOut);
    element.style.setProperty('--holo-pop-depth', `${settings.popOut ? settings.popDepth : 0}px`);
    function paint() {
        element.style.setProperty('--holo-rx', `${current.rx.toFixed(3)}deg`);
        element.style.setProperty('--holo-ry', `${current.ry.toFixed(3)}deg`);
        element.style.setProperty('--holo-x', `${current.x.toFixed(3)}%`);
        element.style.setProperty('--holo-y', `${current.y.toFixed(3)}%`);
        element.style.setProperty('--holo-active', current.active.toFixed(3));
        element.style.setProperty('--holo-shadow-x', `${(-current.ry * .5).toFixed(3)}px`);
        element.style.setProperty('--holo-shadow-y', `${(12 + current.rx * .4).toFixed(3)}px`);
    }
    function tick(now) {
        raf = 0;
        if (destroyed)
            return;
        const dt = last ? clamp((now - last) / 16.667, .1, 4) : 1;
        last = now;
        const amount = 1 - Math.pow(1 - settings.damping, dt);
        let delta = 0;
        for (const k of Object.keys(current)) {
            current[k] += (target[k] - current[k]) * amount;
            delta = Math.max(delta, Math.abs(target[k] - current[k]));
        }
        if (delta < .015)
            current = { ...target };
        paint();
        if (delta >= .015)
            raf = win.requestAnimationFrame(tick);
        else
            last = 0;
    }
    function schedule() { if (!raf && !destroyed)
        raf = win.requestAnimationFrame(tick); }
    function move(event) {
        if (reduced())
            return;
        const rect = element.getBoundingClientRect();
        target = { ...tiltAt(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height, settings.maxTilt), active: 1 };
        schedule();
    }
    function reset() { target = { rx: 0, ry: 0, x: 50, y: 50, active: 0 }; schedule(); }
    function motionChange() {
        if (reduced()) {
            if (raf)
                win.cancelAnimationFrame(raf);
            raf = 0;
            last = 0;
            current = { rx: 0, ry: 0, x: 50, y: 50, active: 0 };
            target = { ...current };
            paint();
        }
    }
    function release(e) { if (e.pointerType !== 'mouse')
        reset(); }
    element.addEventListener('pointermove', move, { passive: true });
    element.addEventListener('pointerleave', reset);
    element.addEventListener('pointercancel', reset);
    element.addEventListener('pointerup', release);
    win.addEventListener('blur', reset);
    mq?.addEventListener('change', motionChange);
    paint();
    function destroy() {
        if (destroyed)
            return;
        destroyed = true;
        if (raf)
            win.cancelAnimationFrame(raf);
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerleave', reset);
        element.removeEventListener('pointercancel', reset);
        element.removeEventListener('pointerup', release);
        win.removeEventListener('blur', reset);
        mq?.removeEventListener('change', motionChange);
        if (!hadClass)
            element.classList.remove('holo-card');
        for (const [k, v] of attrs) {
            if (v === null)
                element.removeAttribute(k);
            else
                element.setAttribute(k, v);
        }
        for (const [k, v, priority] of saved) {
            if (v)
                element.style.setProperty(k, v, priority);
            else
                element.style.removeProperty(k);
        }
        if (mounts.get(element) === destroy)
            mounts.delete(element);
    }
    mounts.set(element, destroy);
    return { destroy };
}
