import { getAllPlugins } from "@/lib/plugins/registry";
import { getServiceConnections, getSyncLogs } from "@/lib/db/queries";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IntegrationsClient } from "./integrations-client";

export default async function IntegrationsPage() {
  const plugins = getAllPlugins();
  const connections = getServiceConnections();
  const logs = getSyncLogs();

  const connectionMap = new Map(connections.map((c) => [c.service, c]));

  const integrations = plugins.map((plugin) => ({
    id: plugin.id,
    name: plugin.name,
    description: plugin.description,
    icon: plugin.icon,
    type: plugin.type,
    acceptedFileTypes: plugin.acceptedFileTypes,
    connection: connectionMap.get(plugin.id) ?? null,
  }));

  const recentLogs = logs.slice(0, 10).map((log) => ({
    service: log.service,
    status: log.status,
    recordsProcessed: log.recordsProcessed,
    errorMessage: log.errorMessage,
    startedAt: log.startedAt,
    completedAt: log.completedAt,
  }));

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Integrations</h1>
        <p className="text-muted-foreground text-sm mt-1">Connect health services and import data</p>
      </div>

      <IntegrationsClient integrations={integrations} recentLogs={recentLogs} />
    </div>
  );
}
