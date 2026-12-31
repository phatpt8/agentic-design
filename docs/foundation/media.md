# Media foundation

**Status:** Initial cross-platform design contract; native web Video and a small web annotation example are implemented. An editor, timed-annotation SDK, encoder, and native-platform adapters are not included.

## Purpose and ownership

Media includes time-based audio/video and still or interactive visual content. Distinguish playback, annotation, authoring, export, and distribution: each has different capabilities, rights, accessibility, and runtime needs. Start with the user's goal, owned or authorized sources, target devices, formats, captions and alternatives, and privacy constraints. Keep application data, persistence, uploads and external services under consumer control. The [media editor pattern](../design-patterns/media-editor.md) describes a larger workflow; it is not a shipped editor.

## Playback contract

On the web, prefer native media elements and controls where they fit. Provide a clear accessible name, useful fallback, captions for relevant audio, and a transcript or equivalent where required by the content and target standard. Meaningful visual information may require audio description or a descriptive transcript; assess requirements in context. Do not equate subtitles, captions, and descriptions. Captions need authored, reviewed timed text; the browser can display appropriate `<track>` resources. Make media usable by keyboard, touch and assistive technology; preserve focus and avoid unexpected autoplay. Respect user volume and motion preferences and support pause. Test the actual browser and content, not just component markup.

Native controls, provided media and text alternatives can work without JavaScript; scripted enhancement and editing cannot be assumed to. Offer a usable fallback and identify unavailable features. Source loading and decoding vary by browser, network and codec. Report loading, unsupported media and failure in context; do not claim a fallback paragraph inside `video` covers every network or decoding failure.

## Annotation and authoring contract

Keep annotation identity, text, time range and any position separate from a particular renderer or storage system. Define the clock and units, timing boundaries, source identity and duration, synchronization, editing ownership, undo and recovery before adding interactive operations. Do not invent a universal annotation schema or require a canvas. Expose meaningful visual annotations as text with equivalent keyboard-operable controls; avoid announcing every playback tick. The small [annotation example](../../examples/media-annotation/) illustrates a static text list and optional seek enhancement; it is not an editor, persistence service, or frame-accurate synchronizer.

## Export and validation

Only export material the user is authorized to process. Define format, dimensions, duration, frame rate, audio and captions, codec/container support, quality, progress, cancellation and errors for each target. WebCodecs and MediaRecorder have different capabilities and require feature detection; encoded chunks may need a separate muxer. Cross-origin source permissions can prevent canvas pixel readback and export. Do not promise deterministic timing, frame-accurate seeking, cross-browser playback, or export support without evidence. Verify decoded outputs separately from preview for timing, frame content, color, audio and text tracks. See [media evaluation](../agents/media-evaluation.md), [Canvas](canvas.md), and the [accessibility standard](../accessibility/README.md).

References: [W3C accessible media](https://www.w3.org/WAI/media/av/), [MDN video](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video), and [MDN WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API).
