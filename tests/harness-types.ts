import { advance, createSession, type ModelAdapter } from '../src/harness/index.js';
import { loadFoundationGuidance } from '../src/harness/context.js';
const adapter: ModelAdapter = { async complete(request) {
  request.foundation.css.toUpperCase();
  return {kind:'question', question:'What is the goal?'};
}};
async function example() {
  const session = createSession({goal:'A form',guidance:await loadFoundationGuidance(),foundation:{accent:'#596e53'}});
  return advance(session,adapter);
}
void example;
// @ts-expect-error a goal must be text
createSession({goal:4,guidance:'rules'});
