import {sendMedia} from './media-response.js';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {execFileSync} from 'node:child_process';
import { validateValues, renderNoJsParts } from './no-js.js';
import { parseTheme, renderThemeParts } from './theme-form.js';
import {loadComponentCatalog, renderComponentLibrary} from './component-library.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const files = new Map([['/src/content/canvas.css', ['src/content/canvas.css', 'text/css; charset=utf-8']], ['/src/content/video.css', ['src/content/video.css', 'text/css; charset=utf-8']], ['/examples/media-annotation/', ['examples/media-annotation/index.html', 'text/html; charset=utf-8']], ['/examples/media-annotation/index.html', ['examples/media-annotation/index.html', 'text/html; charset=utf-8']], ['/examples/media-annotation/annotation.js', ['examples/media-annotation/annotation.js', 'text/javascript; charset=utf-8']], ['/examples/media-annotation/sample.webm', ['examples/media-annotation/sample.webm', 'video/webm']], ['/src/content/figure.css', ['src/content/figure.css', 'text/css; charset=utf-8']], ['/examples/scenarios/index.html', ['examples/scenarios/index.html', 'text/html; charset=utf-8']], ['/src/navigation/breadcrumbs.css', ['src/navigation/breadcrumbs.css', 'text/css; charset=utf-8']], ['/src/inputs/controls.css', ['src/inputs/controls.css', 'text/css; charset=utf-8']], ['/src/navigation/skip-link.css', ['src/navigation/skip-link.css', 'text/css; charset=utf-8']], ['/src/layout/aside.css', ['src/layout/aside.css', 'text/css; charset=utf-8']], ['/src/layout/content-section.css', ['src/layout/content-section.css', 'text/css; charset=utf-8']], ['/src/layout/main.css', ['src/layout/main.css', 'text/css; charset=utf-8']], ['/src/navigation/footer.css', ['src/navigation/footer.css', 'text/css; charset=utf-8']], ['/src/navigation/header.css', ['src/navigation/header.css', 'text/css; charset=utf-8']], ['/src/content/background.css', ['src/content/background.css', 'text/css; charset=utf-8']], ['/src/content/card.css', ['src/content/card.css', 'text/css; charset=utf-8']], ['/src/navigation/navigation.css', ['src/navigation/navigation.css', 'text/css; charset=utf-8']], ['/src/content/heading.css', ['src/content/heading.css', 'text/css; charset=utf-8']], ['/component-library.js', ['component-library.js', 'text/javascript; charset=utf-8']], ['/docs/components/content/section.md', ['docs/components/content/section.md', 'text/plain; charset=utf-8']], ['/src/content/section.css', ['src/content/section.css', 'text/css; charset=utf-8']], ['/docs/components/inputs/field-group.md', ['docs/components/inputs/field-group.md', 'text/plain; charset=utf-8']], ['/', ['index.html', 'text/html; charset=utf-8']], ['/index.html', ['index.html', 'text/html; charset=utf-8']], ['/app.js', ['app.js', 'text/javascript; charset=utf-8']], ['/styles.css', ['styles.css', 'text/css; charset=utf-8']], ['/src/tokens.js', ['src/tokens.js', 'text/javascript; charset=utf-8']]]);
const port = Number(process.env.STUDIO_PORT || 4173);
const catalog = await loadComponentCatalog();
const trackedDocs = new Set(execFileSync('git', ['ls-files', '-z', '--', 'docs'], {cwd:root, encoding:'utf8'}).split('\0').filter(Boolean));
const server = http.createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (req.method === 'POST' && (path === '/configure' || path === '/theme')) {
      let body = '';
      for await (const chunk of req) { body += chunk; if (body.length > 8192) { res.writeHead(413); res.end(); return; } }
      const params = new URLSearchParams(body);
      if (path === '/theme') {
        const result = parseTheme(params);
        const html = await readFile(resolve(root, 'index.html'), 'utf8');
        const parts = result.error ? renderThemeParts(undefined, result.error, params, false, result.errors) : renderThemeParts(result.theme, '', undefined, true);
        let rendered = html.replace(/<!-- theme-start -->[\s\S]*?<!-- theme-end -->/, () => `<!-- theme-start -->${parts.settings}<!-- theme-end -->`).replace(/<!-- theme-output-start -->[\s\S]*?<!-- theme-output-end -->/, () => `<!-- theme-output-start -->${parts.preview}<!-- theme-output-end -->`);
        rendered=rendered.replace(/<title>[^<]*<\/title>/, `<title>${result.error ? 'Check theme values' : 'Theme updated'} · Foundation Studio</title>`);
        if(result.error) rendered=rendered.replace(/<a\b[^>]*\bdownload=[^>]*>[\s\S]*?<\/a>/g,'');
        res.writeHead(result.error ? 422 : 200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}); res.end(rendered); return;
      }
      const result = validateValues(params);
      const values = result.values;
      const html = await readFile(resolve(root, 'index.html'), 'utf8');
      const preview = values ? globalThis.AgenticTokens.variables(values) : {};
      const palette = values ? `--studio-accent:${values.accent};--studio-source-surface:${values.surface};--studio-source-text:${values.text};--studio-source-muted:${values.muted};--studio-preview-gap:${preview['--ad-space-base']};--studio-preview-radius:${preview['--ad-radius-base']};--studio-preview-font:${preview['--ad-font-size-base']};--studio-preview-shadow:${preview['--ad-elevation']}` : '';
      const parts = renderNoJsParts(values, values ? 'Values updated.' : '', result.errors, values ? undefined : params);
      let rendered = html.replace('<html lang="en">', `<html lang="en"${palette?` style="${palette}"`:''}>`).replace(/<!-- no-js-start -->[\s\S]*?<!-- no-js-end -->/, () => `<!-- no-js-start -->${parts.settings}<!-- no-js-end -->`).replace(/<!-- no-js-output-start -->[\s\S]*?<!-- no-js-output-end -->/, () => `<!-- no-js-output-start -->${parts.preview}<!-- no-js-output-end -->`);
      rendered=rendered.replace(/<title>[^<]*<\/title>/, `<title>${values ? 'Foundation updated' : 'Check foundation values'} · Foundation Studio</title>`);
      if(!values) rendered=rendered.replace(/<a\b[^>]*\bdownload=[^>]*>[\s\S]*?<\/a>/g,'');
      res.writeHead(values ? 200 : 422, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}); res.end(rendered); return;
    }
    if (req.method === 'GET' && trackedDocs.has(path.slice(1))) {
      res.writeHead(200, {'Content-Type':'text/plain; charset=utf-8'}); res.end(await readFile(resolve(root, path.slice(1)))); return;
    }
    if (req.method === 'GET' && /^\/components\/(?:[a-z0-9-]+\/)?$/.test(path)) {
      const slug = path.slice('/components/'.length).replace(/\/$/, '') || undefined;
      const html = renderComponentLibrary(catalog, slug);
      if (!html) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}); res.end(html); return;
    }
    if (req.method !== 'GET' || !files.has(path)) { res.writeHead(404); res.end('Not found'); return; }
    const [file, type] = files.get(path);
    if (path === '/examples/media-annotation/sample.webm') {sendMedia(req,res,await readFile(resolve(root,file)));return;}
    res.writeHead(200, {'Content-Type': type}); res.end(await readFile(resolve(root, file)));
  } catch { if (!res.headersSent) res.writeHead(500); res.end('Unable to serve Studio.'); }
});
server.listen(port, '127.0.0.1', () => console.log(`Foundation Studio: http://127.0.0.1:${server.address().port}`));
