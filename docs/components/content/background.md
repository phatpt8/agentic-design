# Background

**Status:** Initial HTML and React web implementation with optional CSS. Vue and native mobile wrappers are not implemented. Accessibility depends on the chosen image, colors, content and complete page.

## Anatomy

A `div`, `main`, or `section` provides a surface for content and an optional decorative background. Meaningful images need their own text alternative, so visual treatment does not carry the message alone.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Provide a theme-colored surface with an optional decorative background image or gradient. |
| Web element | A neutral `<div>` by default; `main` and `section` are available when appropriate to the page. |
| Image | Caller-supplied CSS `background-image`; the theme surface color remains as a fallback. |
| Behavior | Static HTML and CSS; no JavaScript is needed for the background. |

## Semantics and accessibility

CSS background images are decorative: they have no text alternative and may not be displayed in forced colors, high-contrast settings, print, or when images fail. If an image conveys information, use the [Image](image.md) component with an appropriate `alt` instead. Do not put essential information solely in the background. Keep source order, headings, links and controls in ordinary document content.

Use a neutral `div` for presentation. Choose `main` only for the page's main content and avoid multiple visible main landmarks. Use `section` when the content forms a meaningful section, normally with a heading; give it an accessible name if a region landmark is intended. Background adds no landmark name or interactive behavior.

The configured text and fallback surface tokens are not sufficient proof of contrast over an image. Check the actual text, links, focus indicators, and controls against every part of the image behind them, including when cropped, scaled, unloaded, or disabled. Use a sufficiently opaque content surface or other tested treatment where needed. Check zoom, text resizing, long translations, forced colors and keyboard focus in context. Automated tests cannot establish page conformance.

## React component API

Build the repository and import `Background`, `BackgroundProps`, `BackgroundElement`, `BackgroundSize`, and `BackgroundRepeat` from `agentic-design/content`. Import `agentic-design/background.css` for the supplied appearance. `Background<E>` selects native props and the forwarded ref for `E`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `as` | `'div'` (default), `'main'`, or `'section'` | Selects the native element. When explicitly using a non-default generic, also supply `as`. Invalid runtime values throw `TypeError`. |
| `image` | `CSSProperties['backgroundImage']`, optional | CSS `background-image` value, for example `url('/images/scene.jpg')` or a gradient. Applied as inline `backgroundImage`; it takes precedence over `style.backgroundImage`. Invalid CSS is handled by the browser. |
| `size` | `'cover'` (default), `'contain'`, or `'auto'` | CSS background sizing from the optional stylesheet; invalid runtime values throw `TypeError`. |
| `repeat` | `'no-repeat'` (default), `'repeat'`, `'repeat-x'`, or `'repeat-y'` | CSS repetition from the optional stylesheet; invalid runtime values throw `TypeError`. |
| `children` | `ReactNode`, optional | Ordinary content in source order. |
| `className`, `style`, `id`, `lang`, `dir`, `aria-*`, events, other native attributes | Attributes for the selected element | Forwarded. `ad-background` is added to the class name. |
| `ref` | Ref for the selected element | Forwarded to the native element. |
| `dangerouslySetInnerHTML` | Not accepted | Supply content as children. |

The component owns `data-ad-background-size` and `data-ad-background-repeat`. It does not fetch or generate an image itself, create an overlay, set a viewport height, manage navigation or make text contrast guarantees. The browser may fetch a referenced image. Only supply trusted CSS and image URLs consistent with the site's content security policy.

## Theme and responsive behavior

The optional stylesheet uses `--ad-color-surface` (fallback `#fff`) and `--ad-color-text` (fallback `inherit`). It centers the image, defaults to `cover` and `no-repeat`, and provides the `size` and `repeat` variants. The surface color shows where the image is transparent, does not cover the area, or fails to load. Set dimensions and spacing with the surrounding layout and tokens. The background adapts to its element's changing size; `cover` crops and `contain` may leave space. No breakpoint, fixed height, fixed attachment, animation or script is added. Without the stylesheet, native browser defaults apply; the React `image` value remains inline.

## HTML example

```html
<main class="ad-background" data-ad-background-size="cover"
      style="background-image: url('/images/landscape.jpg')">
  <div class="content-surface">
    <h1>Welcome</h1>
    <p>Explore the collection.</p>
  </div>
</main>
```

Include the optional stylesheet and supply an actual image. `content-surface` represents a separately styled, sufficiently opaque surface with tested contrast; it is not supplied by Background. HTML and CSS work without JavaScript.

## React example

```tsx
import { Background } from 'agentic-design/content';
import 'agentic-design/background.css';

export function Page() {
  return (
    <Background<'main'> as="main" image="url('/images/landscape.jpg')" size="cover">
      <div className="content-surface">
        <h1>Welcome</h1>
        <p>Explore the collection.</p>
      </div>
    </Background>
  );
}
```

`as="main"` also infers the generic type. Supply the actual image and style `content-surface` to ensure contrast. Server-render or statically render React output for content to be available without JavaScript.

## Verification

Check landmark structure, image meaning, image-failure and image-disabled fallback, contrast over the full image and crop, keyboard focus, forced colors, zoom, long content, responsive resizing, touch and no-JavaScript behavior. Test in the browsers and assistive technologies used by the application.
