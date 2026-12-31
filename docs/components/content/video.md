# Video

**Status:** Initial native HTML and React web implementation with optional CSS. Sources, captions, transcripts and media rights are supplied by the consumer. No bundled editor, custom playback engine, encoder, Vue wrapper, or native-mobile adapter is provided.

## Anatomy

A native `video` holds media sources and optional text tracks. Familiar browser controls let people play and pause, while captions and a transcript help people understand the content in different ways.

## At a glance

| Question | Decision |
| --- | --- |
| Purpose | Play consumer-provided video with native browser behavior. |
| Element | Native `<video>`; `source`, `track` and fallback content are supplied by the caller. |
| Default | The React wrapper enables browser controls; it does not autoplay or choose a source. |
| Interaction | HTML and server-rendered React playback work without JavaScript when the browser supports the source. |

## Semantics and accessibility

Provide an appropriate accessible name, a meaningful transcript, reviewed captions for relevant audio and audio description or other equivalent where the content requires it. Give `track` elements accurate language and kind, and ensure the tracks are reachable from the source origin. Use real media, not placeholder URLs, in production. A silent video can still convey meaningful visual content; provide an appropriate visual description. Fallback content inside the element helps browsers that do not support the element; it does not automatically handle every unsupported codec or failed request. Provide another path and error handling appropriate to the product.

Do not autoplay by default or remove native controls without providing an equivalent, tested interaction. Test captions, audio descriptions, keyboard, screen readers, zoom, contrast, reduced motion and error recovery in supported environments. See [media foundation](../../foundation/media.md) and [W3C accessible media](https://www.w3.org/WAI/media/av/). This wrapper alone does not establish accessibility conformance.

## React component API

Build the repository and import `Video` and `VideoProps` from `agentic-design/content`. Import `agentic-design/video.css` for optional sizing. The ref targets `HTMLVideoElement`.

| Prop | Type and default | Contract |
| --- | --- | --- |
| `controls` | `boolean`, default `true` | Enables native controls. Disabling them requires caller-owned accessible controls and behavior. |
| `src`, `children` | Native video attributes and `ReactNode`, optional | Provide a source URL or native `source` children; supply `track` and fallback content as appropriate. |
| `poster`, `preload`, `crossOrigin`, `muted`, `loop`, `playsInline`, `autoPlay` | Native React video attributes, optional | Forwarded. The wrapper does not supply an autoplay, mute, preload or loop default. |
| `aria-label`, `aria-labelledby`, `className`, events, other native attributes | Native React video attributes | Forwarded; `ad-video` is added to the class name. Naming and behavior are caller-owned. |
| `ref` | `Ref<HTMLVideoElement>` | Forwarded to the native video. |
| `role`, `dangerouslySetInnerHTML` | Not accepted | Preserve native semantics; provide children normally. |

The wrapper does not validate sources or captions, supply error handling, implement custom controls or synchronize annotations. A TypeScript type cannot verify media access or alternative quality.

## Theme and responsive behavior

The optional stylesheet sets a block display, `max-inline-size: 100%`, and automatic block size to preserve aspect ratio. The surrounding layout determines its size and provides spacing using foundation tokens. Native controls use browser and system appearance; the wrapper does not theme them. Without the stylesheet, native browser styling applies.

## HTML example

```html
<video class="ad-video" controls width="640" height="360" aria-label="Garden tour">
  <source src="/media/garden.webm" type="video/webm">
  <track kind="captions" src="/media/garden.en.vtt" srclang="en" label="English">
  Your browser cannot play this video. Read the transcript below.
</video>
<p><a href="/media/garden-transcript.html">Read the garden tour transcript</a></p>
```

Replace these illustrative paths with authorized media, a reviewed caption file and a real transcript. Playback and browser controls do not require JavaScript.

## React example

```tsx
import { Video } from 'agentic-design/content';
import 'agentic-design/video.css';

export function GardenVideo() {
  return (
    <>
      <Video aria-label="Garden tour" width={640} height={360}>
        <source src="/media/garden.webm" type="video/webm" />
        <track kind="captions" src="/media/garden.en.vtt" srcLang="en" label="English" />
        Your browser cannot play this video. Read the transcript below.
      </Video>
      <p><a href="/media/garden-transcript.html">Read the garden tour transcript</a></p>
    </>
  );
}
```

Server-render or statically render React output for playback without JavaScript. See the [small annotation example](../../../examples/media-annotation/index.html) for a silent synthetic clip and text annotations; seeking enhancement is optional and timestamps have a native link fallback.

## Verification

Check native control operation, accessible name, actual caption and transcript content, keyboard and screen-reader behavior, source and decoding failures, responsive sizing, text scaling, and no-JavaScript playback. Test each supported browser, format and device; automated checks alone cannot establish conformance.
