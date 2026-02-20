"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Upload, Link as LinkIcon, CheckCircle, XCircle, Clock } from "lucide-react";
import { useState, useRef } from "react";
import { importAppleHealthFile } from "./actions";
import { useRouter } from "next/navigation";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: "oauth2" | "file-import";
  acceptedFileTypes?: string[];
  connection: {
    status: string;
    lastSyncAt: string | null;
  } | null;
}

interface SyncLog {
  service: string;
  status: string;
  recordsProcessed: number | null;
  errorMessage: string | null;
  startedAt: string;
  completedAt: string | null;
}

export function IntegrationsClient({
  integrations,
  recentLogs,
}: {
  integrations: Integration[];
  recentLogs: SyncLog[];
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {integrations.map((integration) => (
          <IntegrationCard key={integration.id} integration={integration} />
        ))}
      </div>

      {recentLogs.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Recent Sync Activity</h2>
          <div className="space-y-2">
            {recentLogs.map((log, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 text-sm"
              >
                <div className="flex items-center gap-2">
                  {log.status === "success" ? (
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )}
                  <span className="font-medium">{log.service}</span>
                  {log.recordsProcessed != null && (
                    <span className="text-muted-foreground">
                      {log.recordsProcessed} records
                    </span>
                  )}
                </div>
                <span className="text-muted-foreground text-xs">
                  {new Date(log.startedAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function IntegrationCard({ integration }: { integration: Integration }) {
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ success?: boolean; recordsProcessed?: number; error?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const isConnected = integration.connection?.status === "connected";

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setResult(null);

    const formData = new FormData();
    formData.set("file", file);

    const res = await importAppleHealthFile(formData);
    setResult(res);
    setImporting(false);
    router.refresh();

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Upload className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">{integration.name}</CardTitle>
              <CardDescription>{integration.description}</CardDescription>
            </div>
          </div>
          <Badge variant={isConnected ? "default" : "secondary"}>
            {isConnected ? "Connected" : "Not connected"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {integration.type === "file-import" && (
          <div className="space-y-3">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept={integration.acceptedFileTypes?.join(",")}
                onChange={handleFileImport}
                className="hidden"
                id={`file-${integration.id}`}
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
              >
                <Upload className="h-4 w-4 mr-2" />
                {importing ? "Importing..." : "Import XML File"}
              </Button>
            </div>

            {result && (
              <div
                className={`p-3 rounded-lg text-sm ${
                  result.success
                    ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400"
                    : "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400"
                }`}
              >
                {result.success
                  ? `Successfully imported ${result.recordsProcessed} records`
                  : `Error: ${result.error}`}
              </div>
            )}

            {integration.connection?.lastSyncAt && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Last sync: {new Date(integration.connection.lastSyncAt).toLocaleString()}
              </p>
            )}
          </div>
        )}

        {integration.type === "oauth2" && (
          <div className="space-y-3">
            {isConnected ? (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
                {integration.connection?.lastSyncAt && (
                  <span className="text-xs text-muted-foreground">
                    Last sync: {new Date(integration.connection.lastSyncAt).toLocaleString()}
                  </span>
                )}
              </div>
            ) : (
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Requires WITHINGS_CLIENT_ID and WITHINGS_CLIENT_SECRET environment variables.
                </p>
                <Button variant="outline" disabled>
                  <LinkIcon className="h-4 w-4 mr-2" />
                  Connect (configure env vars first)
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
