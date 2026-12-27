import { $ } from 'bun';
import path from 'node:path';

if (!Bun.which('codex')) {
  console.error('Install the Codex CLI and make sure codex is on your PATH.');
  process.exit(1);
}

const server = path.resolve(import.meta.dir, '../src/talk_to_figma_mcp/server.ts');
const existing = await $`codex mcp get talk_to_figma --json`.quiet().nothrow();
if (existing.exitCode === 0) {
  const { enabled, transport } = existing.json();
  if (transport.command !== process.execPath || transport.args?.[0] !== server) {
    console.error('A different server already uses talk_to_figma. Check your Codex MCP settings.');
    process.exit(1);
  }
  if (!enabled) {
    console.error('Enable talk_to_figma in your Codex MCP settings.');
    process.exit(1);
  }
  console.log('Codex already has this Figma server.');
} else {
  const result = await $`codex mcp add talk_to_figma -- ${process.execPath} ${server}`.nothrow();
  if (result.exitCode !== 0) process.exit(result.exitCode);
}

console.log('Run bun src/socket.ts and open the plugin in Figma Desktop.');
