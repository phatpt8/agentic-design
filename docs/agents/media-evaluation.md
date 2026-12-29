# Evaluate visual media output

Use these synthetic fixtures as a starting point for consumer-specific preview and export checks. They do not prove an arbitrary renderer, animation, codec, color profile, accessibility, or browser range is correct.

## Run the included checks

From the Agentic Design repository with dependencies and Playwright browsers installed:

```sh
npm test
npx playwright test tests/browser/accessibility.spec.js --project=desktop-chromium --grep 'synthetic media fixture|Static media preview'
npx playwright test tests/browser/mobile.spec.js --project=touch-chromium-portrait --grep 'static media preview'
```

The Node test reads the synthetic [two-frame GIF](../../examples/media-evaluation/two-frame.gif) and checks logical dimensions, two frame delays, and the Netscape loop value with [a small metadata inspector](../../examples/media-evaluation/gif-metadata.mjs). It deliberately does not decode pixels or prove motion; it is not a general-purpose GIF validator. A missing loop extension differs from value `0` (infinite); some decoders clamp short delays or interpret repeat counts differently.

The browser test loads the [four-color SVG fixture](../../examples/media-evaluation/fixture.svg), crops its green quadrant into canvas, encodes it to PNG, decodes it and compares a known pixel. It also checks a static [preview and download example](../../examples/media-evaluation/preview.html), reduced-motion rendering, a narrow viewport and a JavaScript-disabled page. The preview is static; it supplies no editor, fullscreen, progress or encoder implementation. The mobile test uses an emulated device, not physical hardware. Optional browsers require their Playwright engines and any documented host configuration.

## Adapt to a consumer

Run against the consumer's actual preview and export pipeline, not just this fixture. Use fixtures with known orientation, crop edges, transparency and colors, then compare decoded output at agreed points with declared tolerances and target color handling. Inspect representative frames and the loop seam with an independent decoder and actual playback: metadata alone will not detect a static animation. Test screen sizes, text scaling, keyboard and touch, fullscreen failure/exit, reduced motion, unavailable renderer and output errors. Measure representative export time, memory and file size against task-specific budgets.

Record the source revision, exact browser/OS/renderer/decoder versions, fixture and settings, observed results and untested cases. Do not retain user media without authorization. The broader [media editor checklist](../design-patterns/media-editor.md) and [scene editor](../design-patterns/scene-editor.md) cover requirements and recovery.
