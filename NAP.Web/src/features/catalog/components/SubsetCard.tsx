"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { FileText, Radio, Wifi, ChevronDown, ChevronUp, Loader2, Download } from "lucide-react";
import { Card, Badge, Button } from "@/shared/components";
import { withBasePath } from "@/shared/utils";
import type { Subset, SubsetFile } from "../types";

interface SubsetCardProps {
  subset: Subset;
  index?: number;
}

export function SubsetCard({ subset, index = 0 }: SubsetCardProps) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const [expanded, setExpanded] = useState(false);
  const [files, setFiles] = useState<SubsetFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);
  const [downloadingRealtime, setDownloadingRealtime] = useState(false);
  const isRealtime = subset.format === "gtfs-realtime" || subset.format === "siri";

  const getFormatIcon = (format: string) => {
    switch (format) {
      case "gtfs-static":
        return <FileText className="h-4 w-4" />;
      case "gtfs-realtime":
        return <Radio className="h-4 w-4" />;
      case "siri":
        return <Wifi className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getFormatVariant = (format: string) => {
    if (format === "gtfs-static") return "default";
    if (format === "gtfs-realtime") return "secondary";
    return "outline";
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const totalSize = files.reduce((acc, file) => acc + file.size_bytes, 0);
  const latestFile = files.length > 0
    ? files.reduce((latest, file) =>
        new Date(file.created_at) > new Date(latest.created_at) ? file : latest
      )
    : null;

  useEffect(() => {
    if (isRealtime) {
      setLoading(false);
      return;
    }

    async function fetchFiles() {
      setLoading(true);
      try {
        const response = await fetch(withBasePath(`/api/catalog/subsets/${subset.id}/files?format=${subset.format}`));
        if (!response.ok) {
          throw new Error("Failed to fetch files");
        }
        const data = await response.json();
        setFiles(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchFiles();
  }, [subset.id, subset.format, isRealtime]);

  const handleDownload = async (fileId: string, filename: string) => {
    setDownloadingFileId(fileId);
    try {
      const response = await fetch(withBasePath(`/api/catalog/files/${fileId}/download`));
      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`Download failed: ${response.status} ${response.statusText}`, errorBody);
        throw new Error(`Download failed: ${response.status} - ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      alert(`${t("downloadFailed")}: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setDownloadingFileId(null);
    }
  };

  const handleRealtimeDownload = async () => {
    setDownloadingRealtime(true);
    try {
      const response = await fetch(withBasePath(`/api/catalog/subsets/${subset.id}/realtime-download`));
      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`Realtime download failed: ${response.status} ${response.statusText}`, errorBody);
        throw new Error(`Download failed: ${response.status} - ${response.statusText}`);
      }

      const blob = await response.blob();
      const contentDisposition = response.headers.get("content-disposition");
      const filenameMatch = contentDisposition?.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
      const filename = filenameMatch?.[1]?.replace(/['"]/g, "") || `realtime_${subset.id}.bin`;

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Realtime download error:", err);
      alert(`${t("downloadFailed")}: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setDownloadingRealtime(false);
    }
  };

  return (
    <Card
      className="p-6 relative overflow-hidden transition-all duration-200 ease-out hover:shadow-lg animate-card-in group hover:border-primary/50 bg-white "
      style={{
        animationDelay: `${index * 50}ms`,
      }}
    >
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Shine effect on hover */}
      <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out" />

      <div className="space-y-4 relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <div className="rounded bg-primary/10 p-2.5 transition-colors duration-200 group-hover:bg-primary/15">
              {getFormatIcon(subset.format)}
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap gap-2">
                <Badge variant={getFormatVariant(subset.format)} className="text-xs font-semibold">
                  {(() => {
                    const formatLabel = t.has(`subsetFormats.${subset.format}`) ? t(`subsetFormats.${subset.format}`) : subset.format.toUpperCase();
                    if (subset.type && subset.type !== "unknown" && t.has(`subsetTypes.${subset.type}`)) {
                      return `${formatLabel} · ${t(`subsetTypes.${subset.type}`)}`;
                    }
                    return formatLabel;
                  })()}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground capitalize font-medium transition-colors duration-200 group-hover:text-foreground/80">
                {subset.category}
              </p>
            </div>
          </div>
          {!isRealtime && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="gap-1 shrink-0 bg-amber-400 hover:bg-amber-500"
            >
              {expanded ? <ChevronUp className="h-4 w-4 text-primary-dark" /> : <ChevronDown className="h-4 w-4 text-primary-dark" />}
            </Button>
          )}
        </div>

        {/* Stats - Always Visible */}
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <div className="relative w-full h-16 rounded-lg overflow-hidden bg-muted/30">
              <div className="absolute inset-0 animate-shimmer" />
            </div>
          </div>
        ) : error ? (
          <div className="text-sm text-destructive py-2">{error}</div>
        ) : isRealtime ? (
          <div className="pt-2 border-t">
            <Button
              onClick={handleRealtimeDownload}
              disabled={downloadingRealtime}
              variant="default"
              className="w-full gap-2"
            >
              {downloadingRealtime ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("downloading")}
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  {t("downloadRealtimeData")}
                </>
              )}
            </Button>
          </div>
        ) : !expanded && (
          <div className="grid grid-cols-3 gap-4 pt-2 border-t">
            <div>
              <div className="text-xs text-muted-foreground mb-1">{t("files")}</div>
              <div className="text-lg font-semibold">{files.length || 0}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">{t("totalSize")}</div>
              <div className="text-lg font-semibold">
                {files.length > 0 ? formatBytes(totalSize) : "-"}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">{t("lastUpdate")}</div>
              <div className="text-sm font-medium">
                {latestFile
                  ? new Date(latestFile.created_at).toLocaleDateString(locale, {
                      month: "short",
                      day: "numeric",
                    })
                  : new Date(subset.created_at).toLocaleDateString(locale, {
                      month: "short",
                      day: "numeric",
                    })}
              </div>
            </div>
          </div>
        )}

        {/* Expanded File List */}
        {expanded && (
          <div className="border-t pt-4 space-y-3 animate-slide-in-up">
            {files.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-6">
                {t("noFiles")}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-sm font-semibold">{t("files")} ({files.length})</div>
                <div className="space-y-2">
                  {files.map((file, fileIndex) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors animate-slide-in-up"
                      style={{
                        animationDelay: `${fileIndex * 50}ms`,
                      }}
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="font-medium text-sm truncate mb-1 transition-colors duration-200 hover:text-primary">{file.filename}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(file.created_at).toLocaleDateString(locale, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right shrink-0">
                          <div className="font-semibold text-sm transition-colors duration-200 hover:text-primary">{formatBytes(file.size_bytes)}</div>
                          <div className="text-xs text-muted-foreground uppercase">
                            {file.file_type}
                          </div>
                        </div>
                        <Button
                          onClick={() => handleDownload(file.id, file.filename)}
                          disabled={downloadingFileId === file.id}
                          variant="outline"
                          size="sm"
                          className="gap-2"
                        >
                          {downloadingFileId === file.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                          {t("download")}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
