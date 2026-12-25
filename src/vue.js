import { defineComponent, h } from 'vue';
import './tokens.js';

/** Apply foundation CSS variables to a subtree. */
export const FoundationProvider = defineComponent({
  name: 'FoundationProvider',
  props: { tokens: { type: Object, default: () => ({}) }, theme: { type: Object, default: () => ({}) }, as: { type: String, default: 'div' } },
  setup(props, { slots, attrs }) {
    return () => h(props.as, {...attrs, style: [globalThis.AgenticTokens.variables(props.tokens, props.theme), attrs.style]}, slots.default?.());
  }
});
export const foundationVariables = globalThis.AgenticTokens.variables;

export const defaultTheme = globalThis.AgenticTokens.defaultTheme;
