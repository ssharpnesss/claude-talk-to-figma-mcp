# Detailed installation

📖 [**Commands**](COMMANDS.md) | 🚀 [**Installation**](INSTALLATION.md) | 🛠️ [**Contributing**](CONTRIBUTING.md) | 🆘 [**Troubleshooting**](TROUBLESHOOTING.md) | 📜 [**Changelog**](CHANGELOG.md)

This guide covers all installation and configuration methods for different Agentic Tools.

## Prerequisites

- [Node.js](https://nodejs.org/en/download)
- [Figma Desktop](https://www.figma.com/downloads/)
- Agentic Tool:
  - [OpenAI Codex](#openai-codex)
  - [Claude Desktop](https://claude.ai/download)
  - [Claude Code](https://docs.anthropic.com/en/docs/claude-code)
  - [Cursor](https://cursor.com/downloads)
  - [Windsurf](https://windsurf.com/download)
  - [VS Code](https://code.visualstudio.com/) + [GitHub Copilot](https://github.com/features/copilot)
  - [Cline](https://marketplace.visualstudio.com/items?itemName=saoudrizwan.claude-dev)
  - [Roo Code](https://marketplace.visualstudio.com/items?itemName=RooVeterinaryInc.roo-cline)

---

## OpenAI Codex

Use [Bun](https://bun.sh/) to run this fork directly from source. You can register the server with the [Codex CLI](https://developers.openai.com/codex/mcp/) or edit your Codex settings by hand. Skip the `npx` installation below.

```bash
git clone https://github.com/ssharpnesss/claude-talk-to-figma-mcp.git
cd claude-talk-to-figma-mcp
bun install --frozen-lockfile
bun run configure-codex
```

The last command registers `talk_to_figma` in your user settings with absolute paths so Codex can launch it from any project. It leaves existing servers alone. Run `codex mcp get talk_to_figma` to check the entry.

If you prefer manual setup, skip `bun run configure-codex` and add this entry to `~/.codex/config.toml`. Replace the example path with the absolute path to your copy. On Windows, you can use forward slashes, as in `C:/projects/claude-talk-to-figma-mcp/src/talk_to_figma_mcp/server.ts`.

```toml
[mcp_servers.talk_to_figma]
command = "bun"
args = ["/path/to/claude-talk-to-figma-mcp/src/talk_to_figma_mcp/server.ts"]
```

### Connect a Figma file

1. Run `bun src/socket.ts` from the repository root and leave the terminal open. Check [the relay status](http://localhost:3055/status).
2. In Figma Desktop, go to **Plugins → Development → Import plugin from manifest** and select `src/claude_mcp_plugin/manifest.json`. You only need to import it once.
3. Open **Claude Talk to Figma Plugin** in your file and copy the channel ID.
4. Start a new Codex session. In the CLI, use `/mcp` to check that `talk_to_figma` is available. Replace `abc12345` in this prompt with the channel ID.

> Use talk_to_figma to join channel abc12345. Call get_document_info and tell me the current page name.

For later sessions, start the relay if needed, reopen the plugin and give Codex the current channel ID.

---

## 1. Start the WebSocket Server (Required)

Navigate to the folder where you want to install the MCP and simply run:

```bash
npx claude-talk-to-figma-mcp
```

This single command will:
1. Clone the repository.
2. Install optimized dependencies (Bun).
3. Start the socket server for you automatically.

*Verify the server is running at: `http://localhost:3055/status`*

---

## Alternative: Using Docker

If you prefer Docker or need to run the WebSocket server in a team environment, you can use Docker instead of the standard installation method.

### Prerequisites

- [Docker](https://www.docker.com/get-started) installed and running

### Steps

#### 1. Clone and build

```bash
git clone https://github.com/arinspunk/claude-talk-to-figma-mcp.git
cd claude-talk-to-figma-mcp
docker build -t figma-websocket .
```

#### 2. Run the WebSocket server

```bash
docker run -d -p 3055:3055 --name figma-ws figma-websocket
```

*Verify the server is running at: `http://localhost:3055/status`*

#### 3. Install the plugin and configure MCP

Follow the same steps as the standard installation:
- [Setup Figma Plugin](#2-setup-figma-plugin)
- [Configure your Agentic Tool](#3-configure-your-agentic-tool)

### Use cases

Docker is especially useful for:
- **Team environments** - Run a shared WebSocket server on a cloud instance
- **Isolated dependencies** - Avoid installing Bun/Node.js locally
- **Reproducible deployments** - Consistent environment across different machines

---

## 2. Setup Figma Plugin

1. In Figma Desktop: **Menu → Plugins → Development → Import plugin from manifest...**
2. Navigate to the folder where you ran the command in Step 1.
3. Select `src/claude_mcp_plugin/manifest.json`.
4. Open the plugin.


---

## 3. Configure your Agentic Tool

Once the server is running, you need to tell your AI tool how to find the MCP tools.

### Claude Desktop

#### Option A: DXT Package (easiest)

1. Download `claude-talk-to-figma-mcp.dxt` from [releases](https://github.com/arinspunk/claude-talk-to-figma-mcp/releases)
2. Double-click the `.dxt` file → it installs automatically in Claude Desktop

#### Option B: JSON Configuration

In Claude Desktop, go to **Settings → Developer → Edit Config**. This will open the `claude_desktop_config.json` file. Add the following configuration:

```json
{
  "mcpServers": {
    "ClaudeTalkToFigma": {
      "command": "npx",
      "args": ["-p", "claude-talk-to-figma-mcp@latest", "claude-talk-to-figma-mcp-server"]
    }
  }
}
```

**Restart Claude Desktop** for changes to take effect.

---

### Claude Code

From your terminal:

```bash
claude mcp add ClaudeTalkToFigma -- npx -p claude-talk-to-figma-mcp@latest claude-talk-to-figma-mcp-server
```

Verify with:

```bash
claude mcp list
```

Alternatively, create a `.mcp.json` file in your project root (recommended for per-project configurations):

```json
{
  "mcpServers": {
    "ClaudeTalkToFigma": {
      "command": "npx",
      "args": ["-p", "claude-talk-to-figma-mcp@latest", "claude-talk-to-figma-mcp-server"]
    }
  }
}
```

Inside Claude Code, use `/mcp` to check the server status.

---

### Cursor

1. Open **Cursor Settings → Tools & MCP**
2. Click **"New MCP Server"** to open the `mcp.json` file
3. Add this configuration:

```json
{
  "mcpServers": {
    "ClaudeTalkToFigma": {
      "command": "npx",
      "args": ["-p", "claude-talk-to-figma-mcp@latest", "claude-talk-to-figma-mcp-server"]
    }
  }
}
```

4. Save the file and restart Cursor

---

### Antigravity

1. Click **Additional options (3 dots icon top right in Agent chat) → MCP Servers → Manage MCP Servers → View raw config** to open the `mcp_config.json` file
2. Add this configuration:
```json
{
  "mcpServers": {
    "ClaudeTalkToFigma": {
      "command": "npx",
      "args": [
        "-p",
        "claude-talk-to-figma-mcp@latest",
        "claude-talk-to-figma-mcp-server"
      ]
    }
  }
}
```
3. Save the file and restart Antigravity

---

### Windsurf (Codeium)

1. Open **Windsurf Settings → Cascade → MCP Servers** (or click the MCPs icon in the Cascade panel)
2. Click **"View raw config"** to edit `mcp_config.json`
   - **macOS:** `~/.codeium/windsurf/mcp_config.json`
   - **Windows:** `%USERPROFILE%\.codeium\windsurf\mcp_config.json`

3. Add the configuration:

```json
{
  "mcpServers": {
    "ClaudeTalkToFigma": {
      "command": "npx",
      "args": ["-p", "claude-talk-to-figma-mcp@latest", "claude-talk-to-figma-mcp-server"]
    }
  }
}
```

4. Save and click the **Refresh** button in the Cascade panel to load the server

---

### VS Code + GitHub Copilot

**Requirement:** GitHub Copilot enabled on your account.

#### Option A: Command line

```bash
code --add-mcp "{\"name\":\"ClaudeTalkToFigma\",\"command\":\"npx\",\"args\":[\"-p\",\"claude-talk-to-figma-mcp@latest\",\"claude-talk-to-figma-mcp-server\"]}"
```

#### Option B: From the Command Palette

1. Open **Command Palette** (`Cmd+Shift+P` / `Ctrl+Shift+P`)
2. Search for **"MCP: Add Server"**
3. Select **"Command (stdio)"**
4. Enter the command: `npx`
5. Enter the arguments: `-p claude-talk-to-figma-mcp@latest claude-talk-to-figma-mcp-server`
6. Set the name: `ClaudeTalkToFigma`
7. Choose whether to add it **globally** or only for the **current workspace**

This will generate an entry in your `mcp.json` (or `.vscode/mcp.json` for workspace):

```json
{
  "servers": {
    "ClaudeTalkToFigma": {
      "type": "stdio",
      "command": "npx",
      "args": ["-p", "claude-talk-to-figma-mcp@latest", "claude-talk-to-figma-mcp-server"]
    }
  }
}
```

Confirm it works by typing `#` in the Copilot chat to see the available MCP tools.

---

### Cline (VS Code extension)

1. Open the **Cline** extension in VS Code
2. Go to **Settings → MCP Servers** (or find "Installed" → "Configure MCP Servers")
3. The `cline_mcp_settings.json` file will open
   - **macOS:** `~/Library/Application Support/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`
   - **Windows:** `%APPDATA%\Code\User\globalStorage\saoudrizwan.claude-dev\settings\cline_mcp_settings.json`

4. Add under `"mcpServers"`:

```json
{
  "mcpServers": {
    "ClaudeTalkToFigma": {
      "command": "npx",
      "args": ["-p", "claude-talk-to-figma-mcp@latest", "claude-talk-to-figma-mcp-server"],
      "disabled": false,
      "alwaysAllow": []
    }
  }
}
```

5. Save. Cline will automatically detect the new server.

---

### Roo Code (VS Code extension)

1. Open **Roo Code** in VS Code
2. Click the **MCP icon** in the Roo Code panel navigation bar
3. Select **"Edit MCP Settings"** (opens `mcp_settings.json`)
   - **macOS:** `~/Library/Application Support/Code/User/globalStorage/rooveterinaryinc.roo-cline/settings/mcp_settings.json`
   - **Windows:** `%APPDATA%\Code\User\globalStorage\rooveterinaryinc.roo-cline\settings\mcp_settings.json`

4. Add under `"mcpServers"`:

```json
{
  "mcpServers": {
    "ClaudeTalkToFigma": {
      "command": "npx",
      "args": ["-p", "claude-talk-to-figma-mcp@latest", "claude-talk-to-figma-mcp-server"],
      "disabled": false,
      "alwaysAllow": []
    }
  }
}
```

5. Save and restart Roo Code

**Note:** Roo Code also supports per-project configuration by creating a `.roo/mcp.json` file in the project root with the same structure.
