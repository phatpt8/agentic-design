import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createInterface} from 'node:readline';
import {createSession, advance} from '../src/harness/index.js';
import {loadFoundationGuidance} from '../src/harness/context.js';

const usage = `Usage: node scripts/harness.js --adapter <trusted-local-module> [--tokens <json-file>] [--theme <json-file>]

The adapter must export an object named "adapter" with async complete(request).
No model or provider is selected by this command. The adapter receives your goal,
answers, foundation guidance and token values; it may send them to its configured
service. Only use an adapter you trust. Nothing is saved by the harness.\n`;
function parseArgs(args) {
  const result = {};
  for (let i=0; i<args.length; i++) {
    const arg=args[i];
    if (arg==='--help') return {help:true};
    if (!['--adapter','--tokens','--theme'].includes(arg) || !args[i+1] || args[i+1].startsWith('--') || Object.hasOwn(result,arg)) throw new Error(`Invalid option: ${arg}`);
    result[arg]=args[++i];
  }
  if (!result['--adapter']) throw new Error('An explicit --adapter is required');
  return result;
}
async function readJson(path) { return path ? JSON.parse(await readFile(resolve(path),'utf8')) : undefined; }
async function main() {
  let options;
  try { options=parseArgs(process.argv.slice(2)); } catch(error) { console.error(`${error.message}\n\n${usage}`); process.exitCode=2; return; }
  if (options.help) { console.log(usage); return; }
  const [{adapter},guidance,foundation,theme]=await Promise.all([
    import(pathToFileURL(resolve(options['--adapter'])).href),loadFoundationGuidance(),readJson(options['--tokens']),readJson(options['--theme']),
  ]);
  if (!adapter || typeof adapter.complete !== 'function') throw new TypeError('Adapter module must export an adapter with complete(request)');
  console.log('The configured adapter will receive your goal, answers, foundation guidance and token values. No conversation is saved by the harness.');
  const rl=createInterface({input:process.stdin,crlfDelay:Infinity});
  const lines=rl[Symbol.asyncIterator]();
  const ask=async label=>{process.stdout.write(label);const line=await lines.next();if(line.done) throw new Error('Input ended before the workflow completed');return line.value;};
  try {
    let goal=''; while (!goal.trim()) goal=await ask('\nWhat would you like to build? ');
    let session=createSession({goal,guidance,foundation,theme});
    let answer;
    for (;;) {
      session=await advance(session,adapter,answer);
      if (session.status==='blocked') { console.log(`\nBlocked: ${session.reason}`); process.exitCode=1; break; }
      if (session.status==='generated') {
        const result=session.result;
        console.log(`\n${result.summary}\n\n--- HTML ---\n${result.html}\n\n--- FOUNDATION CSS ---\n${session.foundationCss}\n\n--- CSS ---\n${result.css || '(not needed)'}\n\n--- JavaScript ---\n${result.js || '(not needed)'}`);
        console.log(`\nChecks: not run. Review and test generated code before use. For visual or interactive work, follow docs/agents/visual-validation.md; media work also needs docs/design-patterns/media-editor.md.${result.limitations.length ? `\nLimitations:\n${result.limitations.map(item=>`- ${item}`).join('\n')}` : ''}`);
        break;
      }
      answer=''; while (!answer.trim()) answer=await ask(`\n${session.question}\n> `);
    }
  } finally { rl.close(); }
}
main().catch(error=>{console.error(`Harness error: ${error.message}`);process.exitCode=1;});
