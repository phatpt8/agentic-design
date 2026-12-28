import {parseTheme} from './theme-form.js';
import '../src/studio/state.js';
import '../app.js';

// GitHub Pages cannot accept POSTs. Validate with the same contract as the server.
const form = document.querySelector('#theme form');
const themeOutput = document.querySelector('#theme-css-output');
const themeJson = document.querySelector('a[download="agentic-theme.json"]');
const themeCss = document.querySelector('a[download="agentic-theme.css"]');
const copy = document.querySelector('[data-copy-target="theme-css-output"]');
const message = document.createElement('div');
message.id = 'pages-theme-status';
message.setAttribute('role', 'status');
message.setAttribute('aria-live', 'polite');
form.prepend(message);
form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelectorAll('[data-pages-error]').forEach(element => {
    element.removeAttribute('aria-invalid');
    if (element.dataset.pagesDescribedby) element.setAttribute('aria-describedby', element.dataset.pagesDescribedby);
    else element.removeAttribute('aria-describedby');
    element.removeAttribute('data-pages-describedby');
    element.removeAttribute('data-pages-error');
  });
  const result = parseTheme(new URLSearchParams(new FormData(form)));
  if (result.error) {
    message.textContent = result.error + ' Correct the highlighted values before downloading the theme.';
    for (const error of result.errors) {
      const field = document.getElementById(error.id);
      if (field) { field.dataset.pagesDescribedby = field.getAttribute('aria-describedby') || ''; field.setAttribute('aria-describedby', `${field.dataset.pagesDescribedby} pages-theme-status`.trim()); field.setAttribute('aria-invalid', 'true'); field.setAttribute('data-pages-error', ''); field.closest('details').hidden = false; field.closest('details').open = true; }
    }
    for (const link of [themeJson, themeCss]) { link.dataset.href = link.getAttribute('href') || link.dataset.href || ''; link.removeAttribute('href'); }
    copy.disabled = true;
    message.setAttribute('tabindex','-1'); message.focus();
    return;
  }
  message.textContent = 'Theme values updated. Theme downloads contain your changes.';
  const css = globalThis.AgenticTokens.css(globalThis.AgenticTokens.defaults, ':root', result.theme);
  themeOutput.textContent = css;
  themeJson.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(result.theme, null, 2) + '\n');
  themeCss.href = 'data:text/css;charset=utf-8,' + encodeURIComponent(css);
  copy.disabled = false;
});

// Do not permit a static-host form submission before the handler is ready.
form.querySelector('button[type=submit]').disabled = false;
