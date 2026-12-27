import { spawn } from "node:child_process";
import { once } from "node:events";
import { resolve } from "node:path";
import { createInterface } from "node:readline";

it("lists Figma tools from another directory and exits when the client closes stdin", async () => {
  const entry = resolve("src/talk_to_figma_mcp/server.ts");
  const server = spawn("bun", [entry], { cwd: resolve("tests"), timeout: 5000 });
  const closed = once(server, "close");
  const replies = createInterface({ input: server.stdout })[Symbol.asyncIterator]();
  const send = (message: object) =>
    server.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...message }) + "\n");

  try {
    send({
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "test", version: "1" },
      },
    });
    expect(JSON.parse((await replies.next()).value).result.capabilities.tools).toBeDefined();
    send({ method: "notifications/initialized" });
    send({ id: 2, method: "tools/list" });
    const { tools } = JSON.parse((await replies.next()).value).result;
    expect(tools.map((tool: { name: string }) => tool.name))
      .toEqual(expect.arrayContaining(["join_channel", "get_document_info", "create_rectangle"]));
  } finally {
    server.stdin.end();
  }
  expect(await closed).toEqual([0, null]);
});
