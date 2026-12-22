# HoloCard Effect

真实 Z 轴 3D 破框浮出、全息折光与随倾角移动的立体投影。零依赖 TypeScript + CSS 核心（附可选 React 封装），脱胎自 **[CuteDeck](https://cutedeck.app/)**，零代码即可把自家宠物照片做成 3D 破框收藏卡。

[**体验 CuteDeck**](https://cutedeck.app/) · [在线交互 Demo](https://th0t3p.github.io/holo-card-effect/) · [English](README.md) · [MIT](LICENSE)

![HoloCard Effect 3D 破框演示](assets/holo-card-demo.gif)

## 3D Pop-Up 浮出层

将透明主体作为卡片的直接子元素，标记 `data-holo-pop` 或添加 `holo-card__pop` 类名。把需要裁切的背景放进同级 `holo-card__surface`，主体就能浮出照片窗口。Demo 使用获得授权的 Milk 吐司猫、Crumb 可颂猫与 Pepper 贝果猫。

```html
<div class="my-card">
  <div class="holo-card__surface"><img src="background.svg" alt="" /></div>
  <img data-holo-pop class="subject" src="cat.webp" alt="一只吐司猫" />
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

React 同样支持 `<HoloCard popOut={true} popDepth={36}>`，内部图片使用 `data-holo-pop`。`popOut: false` 只关闭主体浮出，保留卡片倾角。深度默认 32px，限制在 26–36px；投影随倾角平滑变化，减少动态效果时关闭浮出变换。

根层采用 `preserve-3d`。不要给根层或主体的中间祖先添加 `overflow: hidden`、`isolation: isolate`、透明度、滤镜、混合模式或 paint containment，这些属性可能压平 3D 层。需要裁切时请使用同级背景层。嵌套主体的中间祖先也需保持 `transform-style: preserve-3d`。

## 本地体验

```sh
git clone https://github.com/th0t3p/holo-card-effect.git
cd holo-card-effect
npm ci
npm run build
python3 -m http.server 8080
```

打开 `http://localhost:8080/docs/`。目前未发布到 npm；在本仓库运行 `npm pack`，再到你的项目安装生成的 `.tgz` 即可。

## Vanilla JS 与 React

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

为卡片设置宽度或宽高比，内部图片设为 `display: block; width: 100%`，全局引入一次 CSS。React 18+ 是可选 peer dependency。

## 工艺与边框

| 工艺 | 表面效果 |
| --- | --- |
| `prism-holo` | 细腻、低饱和的棱镜折光 |
| `gold-foil` | 温润拉丝烫金扫光 |
| `pearl-satin` | 柔和珠光美术纸 |
| `aurora-glass` | 清透边缘折射 |
| `matte-linen` | 亚麻微纹理与柔和边光 |

边框支持 `classic-bevel`、`gold-trimmed`、`minimal-gallery`，均可与五种工艺组合。示例中的四张原创 SVG 插画也采用 MIT 许可。

## API

| 选项 / React 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `finish` | `Finish` | `prism-holo` | 五种工艺之一；未知值会抛出异常。 |
| `frame` | `Frame` | `classic-bevel` | 三种边框之一；未知值会抛出异常。 |
| `maxTilt` | `number` | `14` | 倾角，单位为度，限制为 0–30。 |
| `gloss` | `number` | `0.55` | 反射强度，限制为 0–1。 |
| `damping` | `number` | `0.12` | 与帧率无关的平滑系数，限制为 0.01–1。 |
| `disabled` | `boolean` | `false` | 关闭指针动画，保留静态材质。 |
| `respectReducedMotion` | `boolean` | `true` | 系统要求减少动态效果时停止 JS 动画；CSS 始终尊重此偏好。 |
| `popOut` | `boolean` | `true` | 是否沿 Z 轴浮出主体，关闭时保留倾角。 |
| `popDepth` | `number` | `32` | 浮出像素深度，限制为 26–36。 |
| `children` | `ReactNode` | — | 仅 React：卡片内容。 |
| 其他 div 属性 | `HTMLAttributes<HTMLDivElement>` | — | 仅 React：className、style、aria-label、事件处理器等。 |

`attachHoloCard(element: HTMLElement, options?: HoloOptions): { destroy(): void }`

导出： `attachHoloCard`, `tiltAt`, `clamp`, `finishes`, `frames`, 以及 TypeScript 类型 `Finish`, `Frame`, `HoloOptions`. React 入口导出 `HoloCard` and `HoloCardProps`.

## 输入与清理

通过 Pointer Events 支持鼠标、触控笔与触摸，保留纵向滚动。触摸结束或取消、指针离开、窗口失焦时自动回弹。不请求陀螺仪权限：传感器不可用时使用触摸，没有可用输入时保留静态材质。不会采集传感器数据。

尊重并实时监听 `prefers-reduced-motion`。静止后停止动画循环；`destroy()` 取消帧回调、移除监听器，并恢复组件管理的样式与属性。重复挂载会清理前一个实例。React 在卸载或参数变化时自动清理，支持服务端渲染。

光效是装饰层，请为图片填写真实 alt，并让内部链接和按钮保持键盘可访问。支持具备 Pointer Events、CSS 混合模式及 mask-composite 的现代浏览器，旧浏览器可能显示简化的边缘折光。

## 开发与部署

`npm run check` 执行类型检查、构建和永久回归测试。`npm run build` 输出 `dist/` 与静态展示页 `docs/`。CI 在每次推送和 PR 时重复检查。

自有静态服务建议为带哈希的 JS/CSS 设置一年 immutable 缓存，SVG 至少缓存一天。GitHub Pages 的缓存头由平台控制，严格缓存需求请使用可配置的静态托管。

## Built for Production

这套光效源于我们对实体收藏卡的喜爱。如果你想直接设计、定制并导出完整卡组，可以试试 [CuteDeck](https://cutedeck.app/)。

本仓库包含独立光效、原创 SVG 与获授权用于本 Demo 的三张 CuteDeck 猫咪图；CuteDeck 编辑器、AI 服务、付费模板、账号和支付系统不在开源范围内。

三张猫咪图由 CuteDeck 授权用于此开源展示，不打包进 npm 组件。见 [素材说明](ARTWORK.md)。

## 许可

[MIT](LICENSE) · Copyright 2026 Pariston Hill / th0t3p。
