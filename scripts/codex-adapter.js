import {spawn} from 'node:child_process';

// A fresh, ephemeral Codex process receives the complete in-memory session each turn.
// This intentionally ignores user config to avoid starting unrelated MCP servers.
export function createCodexAdapter({command = 'codex', timeoutMs = 120000} = {}) {
  return {
    complete(request) {
      return new Promise((resolve, reject) => {
        const child = spawn(command, [
          'exec', '--ignore-user-config', '--sandbox', 'read-only', '--ephemeral',
          '--no-subagents', '--no-read-memories', '--skip-git-repo-check', '--json', '-',
        ], {stdio: ['pipe', 'pipe', 'pipe']});
        let output = '';
        let finished = false;
        const finish = (error, value) => {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          if (error) reject(error); else resolve(value);
        };
        const timer = setTimeout(() => {
          child.kill();
          finish(new Error('Codex timed out; the harness did not switch providers.'));
        }, timeoutMs);
        child.stdout.setEncoding('utf8');
        child.stdout.on('data', chunk => {
          output += chunk;
          if (output.length > 2_000_000) {
            child.kill();
            finish(new Error('Codex output exceeded the limit.'));
          }
        });
        // Drain diagnostics, which may contain local paths or server details.
        child.stderr.resume();
        child.on('error', error => finish(new Error(`Unable to start Codex: ${error.message}`)));
        child.stdin.on('error', () => {});
        child.on('close', code => {
          if (code !== 0) return finish(new Error(`Codex failed (exit ${code ?? 'unknown'}). Check your Codex installation and sign-in.`));
          try {
            const events = output.trim().split('\n').map(line => JSON.parse(line));
            const messages = events.filter(event => event.type === 'item.completed' && event.item?.type === 'agent_message' && event.item.phase === 'final_answer');
            if (!events.some(event => event.type === 'turn.completed') || messages.length !== 1) throw new Error('No final response');
            finish(null, messages[0].item.text);
          } catch {
            finish(new Error('Codex returned an incomplete or invalid response.'));
          }
        });
        child.stdin.end(`Follow these instructions and return only the requested JSON. Do not use tools.\n\n${JSON.stringify(request)}`);
      });
    },
  };
}

export const adapter = createCodexAdapter();
