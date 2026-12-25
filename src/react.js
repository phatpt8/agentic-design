import React from 'react';
import './tokens.js';

/** Apply foundation CSS variables to a subtree. */
export function FoundationProvider({ tokens, theme, children, as = 'div', style = {}, ...props }) {
  return React.createElement(as, {...props, style: {...globalThis.AgenticTokens.variables(tokens, theme), ...style}}, children);
}
export const foundationVariables = globalThis.AgenticTokens.variables;

export const defaultTheme = globalThis.AgenticTokens.defaultTheme;
