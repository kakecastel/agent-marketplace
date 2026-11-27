import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = path.join(root, ".github", "plugin", "marketplace.json");

function fail(message) {
  console.error(`Marketplace validation failed: ${message}`);
  process.exitCode = 1;
}

async function readJson(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    fail(`cannot read valid JSON from ${path.relative(root, filePath)} (${error.message})`);
    return null;
  }
}

const catalog = await readJson(catalogPath);

if (catalog) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(catalog.name ?? "")) {
    fail("marketplace name must be lowercase kebab-case");
  }

  if (!Array.isArray(catalog.plugins) || catalog.plugins.length === 0) {
    fail("marketplace must list at least one plugin");
  } else {
    for (const entry of catalog.plugins) {
      if (!entry.name || !entry.version || !entry.description || typeof entry.source !== "string") {
        fail("each plugin entry must include name, version, description, and a local source path");
        continue;
      }

      if (!entry.source.startsWith("./plugins/")) {
        fail(`plugin "${entry.name}" must use a local source under ./plugins/`);
        continue;
      }

      const pluginDirectory = path.resolve(root, entry.source);
      if (!pluginDirectory.startsWith(`${path.resolve(root, "plugins")}${path.sep}`)) {
        fail(`plugin "${entry.name}" source must stay inside plugins/`);
        continue;
      }

      const manifestPath = path.join(pluginDirectory, "plugin.json");
      const manifest = await readJson(manifestPath);
      if (!manifest) {
        continue;
      }

      if (manifest.name !== entry.name || manifest.version !== entry.version) {
        fail(`catalog entry and ${entry.source}/plugin.json must have matching name and version`);
      }

      try {
        await access(path.join(pluginDirectory, "com.github.copilot", "agents"));
      } catch {
        fail(`plugin "${entry.name}" has no Copilot agents directory`);
      }
    }
  }
}

if (process.exitCode !== 1) {
  console.log("Marketplace catalog and plugin manifests are valid.");
}
