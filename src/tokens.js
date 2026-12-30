/* Shared token contract, usable in a browser or through the framework adapters. */
(function (root) {
  const defaults = Object.freeze({accent:'#596e53',surface:'#ffffff',text:'#202a24',muted:'#68746b',gap:16,radius:12,elevation:1,blur:8,fontScale:16,duration:200});
  // Initial theme decisions; the editor's flat values remain the compatibility contract.
  const defaultTheme = Object.freeze({
    layout: Object.freeze({ web: 'flexbox', zoom: 1 }),
    spacing: Object.freeze([4, 8, 12, 16, 24, 32]),
    radius: Object.freeze([4, 8, 12]),
    zIndex: Object.freeze({surface: 0, modal: 1300, notification: 1400}),
    breakpoints: Object.freeze({xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536}),
    motion: Object.freeze({shortest: 150, shorter: 200, short: 250, standard: 300}),
    interaction: Object.freeze({hoverShadow: '0 2px 6px rgba(0,0,0,.2)', focusShadow: '0 0 0 2px #1976d2', focusOutline: '2px solid #005fcc'}),
  });
  const shadows = ['none','0 4px 12px rgba(27,43,32,.08)','0 12px 30px rgba(27,43,32,.12)','0 20px 45px rgba(27,43,32,.2)'];
  const limits = {gap:[8,32],radius:[0,24],elevation:[0,3],blur:[0,24],fontScale:[12,22],duration:[0,600]};
  function normalize(input = {}) {
    if (input === null || typeof input !== 'object') input = {};
    const result = {...defaults};
    for (const key of Object.keys(defaults)) {
      const value = input[key];
      if (typeof defaults[key] === 'string') {
        if (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) result[key] = value;
      } else if (typeof value === 'number' && Number.isFinite(value) && value >= limits[key][0] && value <= limits[key][1] && (key !== 'elevation' || Number.isInteger(value))) result[key] = value;
    }
    return result;
  }
  // Evaluate normal-sized text on the configured opaque surface without
  // changing author choices. Other states/backgrounds need their own checks.
  function contrastReport(input) {
    const values = normalize(input);
    const luminance = hex => {
      const channels = [1, 3, 5].map(start => {
        const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    const background = luminance(values.surface);
    return [['Text on surface', values.text], ['Muted text on surface', values.muted]].map(([label, color]) => {
      const foreground = luminance(color);
      const ratio = (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
      return { label, ratio, passes: ratio >= 4.5 };
    });
  }
  function normalizeTheme(input = {}) {
    const number = (v, fallback, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : fallback;
    const list = (v, base, min, max) => Array.isArray(v) && v.length === base.length && v.every((n, i) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max && (!i || n > v[i-1])) ? [...v] : [...base];
    const object = (v, base, min, max) => Object.fromEntries(Object.entries(base).map(([k, d]) => [k, number(v?.[k], d, min, max)]));
    const text = (value, fallback) => typeof value === 'string' && /^(?:none|[-#(),. %a-zA-Z0-9]+)$/.test(value) && value.length <= 160 ? value : fallback;
    const zIndex = object(input.zIndex, defaultTheme.zIndex, 0, 100000);
    if (!(zIndex.surface < zIndex.modal && zIndex.modal < zIndex.notification) || Object.values(zIndex).some(v => !Number.isInteger(v))) Object.assign(zIndex, defaultTheme.zIndex);
    const breakpoints = object(input.breakpoints, defaultTheme.breakpoints, 0, 10000);
    if (Object.values(breakpoints).some((v,i,a) => !Number.isInteger(v) || (i > 0 && v <= a[i-1]))) Object.assign(breakpoints, defaultTheme.breakpoints);
    return {layout: {...defaultTheme.layout}, spacing: list(input.spacing, defaultTheme.spacing, 0, 1000), radius: list(input.radius, defaultTheme.radius, 0, 1000), zIndex, breakpoints, motion: {...defaultTheme.motion}, interaction: {hoverShadow:text(input.interaction?.hoverShadow,defaultTheme.interaction.hoverShadow),focusShadow:text(input.interaction?.focusShadow,defaultTheme.interaction.focusShadow),focusOutline:text(input.interaction?.focusOutline,defaultTheme.interaction.focusOutline)}};
  }
  function variables(input, theme) {
    const v = normalize(input);
    const configuredTheme = normalizeTheme(theme);
    return {'--ad-color-primary':v.accent,'--ad-color-surface':v.surface,'--ad-color-text':v.text,'--ad-color-text-muted':v.muted,
      '--ad-color-control-background':'var(--ad-color-surface)', '--ad-color-control-foreground':'var(--ad-color-text)', '--ad-color-control-border':'var(--ad-color-text)',
      '--ad-control-focus-outline':'var(--ad-outline-focus)', '--ad-control-hover-shadow':'var(--ad-shadow-hover)','--ad-space-base':`${v.gap}px`,'--ad-radius-base':`${v.radius}px`,'--ad-elevation':shadows[v.elevation],'--ad-blur-base':`${v.blur}px`,'--ad-font-size-base':`${v.fontScale}px`,'--ad-motion-duration':`${v.duration}ms`,
      ...Object.fromEntries(defaultTheme.spacing.map((n,i) => [`--ad-space-${n}`, `${configuredTheme.spacing[i]}px`])),
      ...Object.fromEntries(defaultTheme.radius.map((n,i) => [`--ad-radius-${n}`, `${configuredTheme.radius[i]}px`])),
      ...Object.fromEntries(Object.entries(configuredTheme.zIndex).map(([name,value]) => [`--ad-z-${name}`, String(value)])),
      ...Object.fromEntries(Object.entries(configuredTheme.breakpoints).map(([name,value]) => [`--ad-breakpoint-${name}`, `${value}px`])),
      ...Object.fromEntries(Object.entries(defaultTheme.motion).map(([name,value]) => [`--ad-motion-${name}`, `${value}ms`])),
      '--ad-shadow-hover': configuredTheme.interaction.hoverShadow,
      '--ad-shadow-focus': configuredTheme.interaction.focusShadow,
      '--ad-outline-focus': configuredTheme.interaction.focusOutline,
      '--ad-scale-default': String(defaultTheme.layout.zoom)};
  }
  function css(input, selector = ':root', theme) { return `${selector} {\n${Object.entries(variables(input, theme)).map(([key,value]) => { const line = `  ${key}: ${value};`; return line.length > 36 ? `  ${key}:\n    ${value};` : line; }).join('\n')}\n}\n`; }
  root.AgenticTokens = Object.freeze({defaults,defaultTheme,normalize,normalizeTheme,contrastReport,variables,css});
})(globalThis);
