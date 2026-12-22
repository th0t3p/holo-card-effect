# HoloCard Effect

Real Z-axis Pop-Up layers, holographic foil, and tilt-following shadows. Zero-dependency TypeScript + CSS core (with optional React adapter), extracted from **[CuteDeck](https://cutedeck.app/)**, where you can turn any pet photo into a 3D Pop-Out collectible card without coding.

[**Try CuteDeck**](https://cutedeck.app/) · [Interactive Demo](https://th0t3p.github.io/holo-card-effect/) · [简体中文](README.zh-CN.md) · [MIT](LICENSE)

![HoloCard Effect 3D Pop-Out Demo](assets/holo-card-demo.gif)

## 3D Pop-Up layers

Make a transparent subject a direct child with `data-holo-pop` or `class="holo-card__pop"`. Keep clipped backgrounds on a sibling `.holo-card__surface`. The live demo features Milk, Crumb and Pepper, supplied by CuteDeck with permission.

```html
<div class="my-card">
  <div class="holo-card__surface"><img src="background.svg" alt="" /></div>
  <img data-holo-pop class="subject" src="cat.webp" alt="A toast cat" />
</div>
```

```css
.my-card { width: 320px; }
.my-card img { display: block; width: 100%; }
.my-card .subject { position: absolute; top: 18%; left: 8%; width: 84%; height: 54%; object-fit: contain; }
```

```js
const card = attachHoloCard(element, { popOut: true, popDepth: 36 });
```

React supports `<HoloCard popOut={true} popDepth={36}>` with `data-holo-pop` on the inner image. Turn off `popOut` to compare a flat subject while retaining tilt. Depth defaults to 32px, clamped to 26–36px. A soft shadow follows the damped tilt; reduced motion removes the subject transform.

The root preserves 3D space. Keep `overflow: hidden`, `isolation: isolate`, opacity, filters, blend modes and paint containment off the root and intervening subject ancestors: these can flatten 3D descendants. Clip on a sibling surface instead. Nested pop layers also need `transform-style: preserve-3d` on each intervening ancestor. See [MDN's grouping property guidance](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style#description).

## Try it

```sh
git clone https://github.com/th0t3p/holo-card-effect.git
cd holo-card-effect
npm ci
npm run build
python3 -m http.server 8080
```

Open `http://localhost:8080/docs/`. No npm registry release yet. To use the library in another project, run `npm pack` in this repository, then install the resulting `.tgz` in your project.

## Vanilla JS & React

```js
import { attachHoloCard } from 'holo-card-effect';
import 'holo-card-effect/style.css';
const element = document.querySelector('.my-card');
const card = attachHoloCard(element, { finish: 'prism-holo' });
// On unmount: card.destroy();
```

```jsx
import { HoloCard } from 'holo-card-effect/react';
import 'holo-card-effect/style.css';
export function Card() {
  return <HoloCard finish="gold-foil" frame="gold-trimmed" maxTilt={14}><img src="/your-card.svg" alt="Your collectible card" /></HoloCard>;
}
```

Give your card a width or aspect ratio; make inner images `display: block; width: 100%`. Import the CSS once. The effect layers never intercept clicks. Core is framework independent; React (18+) is an optional peer, with no other runtime dependency.

## Finishes & frames

| Finish | Surface |
| --- | --- |
| `prism-holo` | Fine, muted prismatic reflection |
| `gold-foil` | Warm brushed gold sweep |
| `pearl-satin` | Soft pearl art paper |
| `aurora-glass` | Translucent edge refraction |
| `matte-linen` | Fine woven texture and quiet edge light |

Frames: `classic-bevel`, `gold-trimmed`, `minimal-gallery`. Combine any finish and frame. Demo artwork is original SVG, included under MIT.

## API

| Option / React prop | Type | Default | Behavior |
| --- | --- | --- | --- |
| `finish` | `Finish` | `prism-holo` | One of the five finishes below; unknown values throw. |
| `frame` | `Frame` | `classic-bevel` | One of the three frames below; unknown values throw. |
| `maxTilt` | `number` | `14` | Degrees, clamped to 0–30. |
| `gloss` | `number` | `0.55` | Reflection strength, clamped to 0–1. |
| `damping` | `number` | `0.12` | Frame rate independent smoothing, clamped to 0.01–1. |
| `disabled` | `boolean` | `false` | Disables pointer animation; material stays visible. |
| `respectReducedMotion` | `boolean` | `true` | Suppresses JS animation when reduced motion is requested. CSS always respects this preference. |
| `popOut` | `boolean` | `true` | Enable the subject Z plane; turning off retains tilt. |
| `popDepth` | `number` | `32` | Z depth in pixels, clamped to 26–36. |
| `children` | `ReactNode` | — | React only: your card content. |
| Other div attributes | `HTMLAttributes<HTMLDivElement>` | — | React only: className, style, aria-label, handlers, etc. |

`attachHoloCard(element: HTMLElement, options?: HoloOptions): { destroy(): void }`

Exports: `attachHoloCard`, `tiltAt`, `clamp`, `finishes`, `frames`, and TypeScript `Finish`, `Frame`, `HoloOptions`. React entry exports `HoloCard` and `HoloCardProps`.

## Input, accessibility & lifecycle

Pointer Events support mouse, pen and touch. Vertical touch scrolling is preserved; touch release/cancel, pointer leave and window blur return the card to rest. Device orientation is intentionally not requested: unsupported or permission-restricted gyroscopes fall back to touch, and devices without either retain a static finish. No sensor data is collected.

The component is decorative; preserve meaningful image alt text and ordinary keyboard accessible links/buttons inside. `prefers-reduced-motion` is read on mount and watched live. CSS keeps the material static under that preference. No idle animation loop runs. `destroy()` cancels scheduled frames, removes listeners and restores only the attributes/styles owned by the effect. Reattaching cleans the previous controller. React effects clean up on unmount and option changes; server rendering is safe.

Modern evergreen browsers with Pointer Events, CSS blend modes and mask-composite are supported. Older browsers may show simpler edge refraction. No WebGL, canvas, remote font, tracker or external image request is required.

## Development

`npm run check` runs typecheck, build and permanent regression tests. `npm run build` emits ESM + declarations in `dist/` and the static gallery in `docs/`. `npm pack --dry-run` checks package contents. CI repeats these checks on pushes and pull requests.

Deploy `docs/` to a static host. Content hashed JS/CSS should use `Cache-Control: public, max-age=31536000, immutable`; SVG should use at least `public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800`. GitHub Pages controls its own cache headers; use a configurable host when long immutable caching is required.

## Built for Production

Built from a love of physical collectible cards at [CuteDeck](https://cutedeck.app/). Want to design, customize & export full collectible decks without coding? [Try CuteDeck →](https://cutedeck.app/)

This independent library contains optical effects, original SVG illustrations and three authorized CuteDeck cat images for the demo. CuteDeck's editor, AI services, paid templates, accounts and payment systems are separate.

The three cat images are supplied by CuteDeck with permission for this open-source demonstration and are not included in the npm package. See [artwork notes](ARTWORK.md).

## License

[MIT](LICENSE) · Copyright 2026 Pariston Hill / th0t3p.
