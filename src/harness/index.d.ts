export interface FoundationValues {
  accent: string; surface: string; text: string; muted: string;
  gap: number; radius: number; elevation: number; blur: number; fontScale: number; duration: number;
}
export interface FoundationTheme {
  layout: { web: 'flexbox'; zoom: number };
  spacing: number[];
  radius: number[];
  zIndex: { surface: number; modal: number; notification: number };
  breakpoints: { xs: number; sm: number; md: number; lg: number; xl: number };
  motion: { shortest: number; shorter: number; short: number; standard: number };
  interaction: { hoverShadow: string; focusShadow: string; focusOutline: string };
}
type PartialTheme = { [K in keyof FoundationTheme]?: FoundationTheme[K] extends Array<unknown> ? FoundationTheme[K] : Partial<FoundationTheme[K]> };
export type ModelResponse =
  | { kind: 'question'; question: string }
  | { kind: 'blocked'; reason: string }
  | { kind: 'result'; summary: string; html: string; css: string; js: string; limitations: string[] };
export type Message = { role: 'user'; content: string } | { role: 'assistant'; content: ModelResponse };
export interface ModelRequest {
  instructions: string;
  goal: string;
  foundation: { guidance: string; values: FoundationValues; theme: FoundationTheme; css: string };
  messages: Message[];
}
export interface ModelAdapter { complete(request: ModelRequest): Promise<string | ModelResponse> }
export interface HarnessSession {
  goal: string; guidance: string; foundation: FoundationValues; theme: FoundationTheme;
  foundationCss: string; messages: Message[]; status: 'ready' | 'awaiting-answer' | 'generated' | 'blocked';
  question?: string; reason?: string; result?: Extract<ModelResponse, {kind: 'result'}>;
  checks?: 'not-run';
}
export function createSession(options: {goal: string; guidance: string; foundation?: Partial<FoundationValues>; theme?: PartialTheme}): HarnessSession;
export function advance(session: HarnessSession, adapter: ModelAdapter, answer?: string): Promise<HarnessSession>;
