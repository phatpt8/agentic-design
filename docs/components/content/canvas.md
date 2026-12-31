# Canvas

**Status:** Initial noninteractive native HTML and React web surface with optional CSS. The consumer supplies drawing, an equivalent description, and any renderer. No Three.js dependency, editor, interactive canvas widget, Vue wrapper, or native-mobile adapter is included.

## Anatomy

A native `canvas` is a surface for pixels drawn by the application. A short accessible name identifies it, while a visible, equivalent description outside the canvas keeps the information available to people and tools, including when drawing is unavailable.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Host a noninteractive drawing, image, chart, or preview. |
| Element | Native `<canvas role="img">` with a caller-provided name and external equivalent. |
| Interaction | The component does not draw, animate, manage state, or implement an interactive widget. |
| Scripting | Drawing generally requires JavaScript. The adjacent equivalent must remain useful without it. |

## Semantics and accessibility

Provide a concise name and a visible, equivalent text description outside the canvas. Connect a useful description with `aria-describedby`; for a complex chart, provide its actual values or an accessible table and any conclusions, not only a title. Keep this equivalent synchronized when content changes. A short name or the canvas fallback subtree alone does not describe dynamic pixels to assistive technology. Canvas fallback children are exposed when canvas is unsupported, but may not appear in a capable browser with JavaScript disabled.

This component treats the canvas as a **noninteractive image**. Do not rely on canvas pointer handlers or make it a focusable control; provide native controls and an equivalent accessible interaction outside the image. An interactive scene editor needs its own complete keyboard, selection, movement, focus and announcement contract; see the [scene editor](../../design-patterns/scene-editor.md) and [Canvas foundation](../../foundation/canvas.md). A component cannot verify description quality or establish accessibility conformance. Test actual content with representative assistive technologies.

## React component API

Build the repository and import `Canvas` and `CanvasProps` from `agentic-design/content`. Import `agentic-design/canvas.css` for optional sizing. The ref targets `HTMLCanvasElement` and can be passed to a consumer-owned drawing function or renderer.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `label` | `string`, required | Nonempty, localized accessible name. Empty or whitespace-only values throw `TypeError`. |
| `width`, `height` | Native numeric canvas attributes, optional | Drawing-buffer dimensions; native defaults apply if omitted. The caller chooses and manages them. |
| `aria-describedby` | Native attribute, optional | References a unique ID of an external equivalent description when appropriate. |
| `children` | `ReactNode`, optional | Native canvas fallback content for environments without canvas support; not a substitute for an external equivalent. |
| `id`, `className`, `style`, `lang`, `dir`, native events and other canvas attributes | Native React canvas attributes | Forwarded; `ad-canvas` is added to the class name. Events do not supply accessible interaction. |
| `ref` | `Ref<HTMLCanvasElement>` | Forwarded to the native element. |
| `role`, `aria-label`, `aria-labelledby`, `aria-hidden`, `tabIndex`, `dangerouslySetInnerHTML` | Not accepted | The wrapper supplies an image role and name; keep interaction outside and use children for fallback. |

The component does not validate the description, initialize a rendering context, resize its drawing buffer, handle context loss, draw a placeholder, or manage resources. A canvas can be blank when scripts or rendering fail; make the adjacent equivalent useful in that state.

## Theme and responsive behavior

The optional stylesheet sets `display: block`, `max-inline-size: 100%`, and automatic block size, preserving the canvas's intrinsic aspect ratio as it shrinks. It does not impose a background, color, theme token, fixed width, or breakpoint. The surrounding layout supplies spacing from the theme. Without the stylesheet, native browser styles apply.

CSS display dimensions and drawing-buffer dimensions are separate. Resizing the buffer clears its content, so consumers should redraw from their own model. When scaling for device pixel ratio, establish a measured pixel and memory budget, avoid double scaling, and update any camera projection as appropriate. See the [Three.js responsive guide](https://threejs.org/manual/pages/responsive.html). This component itself does not resize or sharpen the buffer.

## HTML example

```html
<canvas class="ad-canvas" width="320" height="160" role="img"
        aria-label="Example values" aria-describedby="chart-description">
  The chart is described below.
</canvas>
<p id="chart-description">Values increase from 20 to 40 to 60 units.</p>
```

Include the optional stylesheet for responsive sizing. A renderer must draw the chart; without JavaScript, the external description remains visible even if the canvas is blank. The HTML example does not run a renderer.

## React example

```tsx
import { useRef } from 'react';
import { Canvas } from 'agentic-design/content';
import 'agentic-design/canvas.css';

export function ChartSurface() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  return (
    <>
      <Canvas ref={canvasRef} label="Example values" width={320} height={160}
              aria-describedby="chart-description">
        The chart is described below.
      </Canvas>
      <p id="chart-description">Values increase from 20 to 40 to 60 units.</p>
    </>
  );
}
```

A consuming application owns drawing and cleanup, and should use an instance-specific ref and unique description ID for repeated components. Server-render or statically render the component and equivalent for availability without JavaScript. This example does not draw the bars or initialize Three.js.

## Three.js and lifecycle

If a consumer chooses Three.js, pass the canvas ref to the renderer and keep drawing, resizing, animation and cleanup in the consumer's lifecycle. Coordinate CSS size, buffer size, pixel ratio and camera aspect. Stop animation and dispose owned geometries, materials, textures, render targets and the renderer when finished; account for shared resources and context loss. See the [Three.js renderer documentation](https://threejs.org/docs/pages/WebGLRenderer) and [cleanup guidance](https://threejs.org/manual/pages/cleanup.html). No Three.js integration is bundled or tested by this component.

## Verification

Check the accessible name and equivalent description, static fallback with JavaScript disabled, narrow widths, zoom, text scaling, direction, renderer failure, context loss and cleanup in the consuming application. Check the actual content with keyboard and assistive technologies; automated checks alone cannot establish conformance.
