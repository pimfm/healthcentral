import type { HealthPlugin } from "./types";
import { appleHealthPlugin } from "./apple-health/plugin";
import { withingsPlugin } from "./withings/plugin";

const plugins: Map<string, HealthPlugin> = new Map();

// Register built-in plugins
plugins.set(appleHealthPlugin.id, appleHealthPlugin);
plugins.set(withingsPlugin.id, withingsPlugin);

export function getPlugin(id: string): HealthPlugin | undefined {
  return plugins.get(id);
}

export function getAllPlugins(): HealthPlugin[] {
  return Array.from(plugins.values());
}

export function getOAuthPlugins(): HealthPlugin[] {
  return getAllPlugins().filter((p) => p.type === "oauth2");
}

export function getFileImportPlugins(): HealthPlugin[] {
  return getAllPlugins().filter((p) => p.type === "file-import");
}
