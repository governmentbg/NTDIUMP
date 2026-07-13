"use client";

import { useState, useRef } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@/shared/components";
import {
  Upload,
  FileCheck,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
  Loader2,
  X,
} from "lucide-react";
import { cn, withBasePath } from "@/shared/utils";

type FileFormat = "GTFS" | "NeTEx" | "Datex II";

interface ValidationNotice {
  type: string;
  message: string;
  severity: string;
  description: string;
  impact: string;
  gtfsReference?: string;
  affectedFiles?: string[];
  affectedFields?: string[];
  exampleFix?: string;
}

interface GtfsStatistics {
  agencyCount: number;
  routeCount: number;
  stopCount: number;
  tripCount: number;
  stopTimeCount: number;
  calendarCount: number;
  fareRuleCount: number;
  shapeCount: number;
  frequencyCount: number;
  transferCount: number;
  pathwayCount: number;
  levelCount: number;
  translationCount: number;
  attributionCount: number;
}

interface NeTExStatistics {
  totalFiles: number;
  validatedFiles: number;
  totalElements: number;
  validatedElements: number;
  processingTime: number;
  totalIssues: number;
  hasErrors: boolean;
  operatorCount: number;
  lineCount: number;
  routeCount: number;
  serviceJourneyCount: number;
  stopPlaceCount: number;
  stopPointCount: number;
  timetabledPassingTimeCount: number;
  dayTypeCount: number;
  serviceCalendarCount: number;
  routePointCount: number;
  routeLinkCount: number;
  journeyPatternCount: number;
  fareZoneCount: number;
  tariffZoneCount: number;
  accessibilityCount: number;
  quayCount: number;
  entranceCount: number;
  pathLinkCount: number;
}

interface ValidationResult {
  success: boolean;
  validationTime: number;
  timestamp: string;
  summary: {
    totalErrors: number;
    totalWarnings: number;
    totalInfo: number;
    isValid: boolean;
  };
  errors: ValidationNotice[] | null;
  warnings: ValidationNotice[] | null;
  info: ValidationNotice[] | null;
  statistics?: GtfsStatistics | NeTExStatistics;
}

interface ValidationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function isGtfsStatistics(
  stats: GtfsStatistics | NeTExStatistics
): stats is GtfsStatistics {
  return "agencyCount" in stats;
}

function isNeTExStatistics(
  stats: GtfsStatistics | NeTExStatistics
): stats is NeTExStatistics {
  return "operatorCount" in stats;
}

export function ValidationModal({ open, onOpenChange }: ValidationModalProps) {
  const t = useTranslations("validation");
  const [selectedFormat, setSelectedFormat] = useState<FileFormat | "">("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] =
    useState<ValidationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formats: FileFormat[] = ["GTFS", "NeTEx", "Datex II"];
  const MAX_FILE_SIZE_MB = 100;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setError(t("fileTooLarge", { limit: MAX_FILE_SIZE_MB }));
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return;
      }
      setSelectedFile(file);
      setValidationResult(null);
      setError(null);
    }
  };

  const getValidationEndpoint = (format: FileFormat): string | null => {
    switch (format) {
      case "GTFS":
        return withBasePath("/api/validate/gtfs");
      case "NeTEx":
        return withBasePath("/api/validate/netex");
      case "Datex II":
        return withBasePath("/api/validate/datexii");
      default:
        return null;
    }
  };

  const handleValidate = async () => {
    if (!selectedFile || !selectedFormat) return;

    setIsValidating(true);
    setError(null);
    setValidationResult(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const endpoint = getValidationEndpoint(selectedFormat);
      if (!endpoint) {
        setError(t("formatNotSupported"));
        setIsValidating(false);
        return;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || t("validationFailed"));
      }

      const result: ValidationResult = await response.json();
      setValidationResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("validationFailed"));
    } finally {
      setIsValidating(false);
    }
  };

  const handleReset = () => {
    setSelectedFormat("");
    setSelectedFile(null);
    setValidationResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    handleReset();
    onOpenChange(false);
  };

  const canValidate = selectedFormat && selectedFile && !isValidating;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Format Selection */}
          <div className="space-y-2">
            <Label htmlFor="format-select">{t("selectFormat")}</Label>
            <Select
              value={selectedFormat}
              onValueChange={(value) => setSelectedFormat(value as FileFormat)}
              disabled={isValidating}
            >
              <SelectTrigger id="format-select">
                <SelectValue placeholder={t("selectFormatPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {formats.map((format) => (
                  <SelectItem key={format} value={format}>
                    {format}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label>{t("selectFile")}</Label>
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
                selectedFile
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip,.xml"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
                disabled={isValidating}
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                {selectedFile ? (
                  <>
                    <FileCheck className="h-10 w-10 text-primary" />
                    <span className="text-sm font-medium">
                      {selectedFile.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="h-10 w-10 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {t("dropFileHere")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {t("maxFileSize", { limit: MAX_FILE_SIZE_MB })}
                    </span>
                  </>
                )}
              </label>
            </div>
          </div>

          {/* Validate Button */}
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleValidate}
              disabled={!canValidate}
              className="w-full"
            >
              {isValidating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("validating")}
                </>
              ) : (
                t("validate")
              )}
            </Button>
            {(selectedFile || validationResult) && (
              <Button variant="outline" onClick={handleReset} className="w-full">
                {t("reset")}
              </Button>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-2 p-4 rounded-lg bg-destructive/10 text-destructive">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Validation Results */}
          {validationResult && (
            <div className="space-y-4">
              {/* Summary */}
              <div
                className={cn(
                  "p-4 rounded-lg",
                  validationResult.summary.isValid
                    ? "bg-success/10 border border-success/20"
                    : "bg-destructive/10 border border-destructive/20"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  {validationResult.summary.isValid ? (
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  ) : (
                    <X className="h-5 w-5 text-destructive" />
                  )}
                  <span className="font-semibold">
                    {validationResult.summary.isValid
                      ? t("validationPassed")
                      : t("validationFailed")}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    <span>
                      {t("errors")}: {validationResult.errors?.length ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    <span>
                      {t("warnings")}: {validationResult.warnings?.length ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Info className="h-4 w-4 text-info" />
                    <span>
                      {t("info")}: {validationResult.info?.length ?? 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Statistics */}
              {validationResult.statistics && (
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <h4 className="font-semibold mb-2">{t("statistics")}</h4>
                  {isGtfsStatistics(validationResult.statistics) && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                      <div>
                        {t("agencies")}: {validationResult.statistics.agencyCount}
                      </div>
                      <div>
                        {t("routes")}: {validationResult.statistics.routeCount}
                      </div>
                      <div>
                        {t("stops")}: {validationResult.statistics.stopCount}
                      </div>
                      <div>
                        {t("trips")}: {validationResult.statistics.tripCount}
                      </div>
                    </div>
                  )}
                  {isNeTExStatistics(validationResult.statistics) && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                      <div>
                        {t("operators")}: {validationResult.statistics.operatorCount}
                      </div>
                      <div>
                        {t("lines")}: {validationResult.statistics.lineCount}
                      </div>
                      <div>
                        {t("netexRoutes")}: {validationResult.statistics.routeCount}
                      </div>
                      <div>
                        {t("serviceJourneys")}: {validationResult.statistics.serviceJourneyCount}
                      </div>
                      <div>
                        {t("stopPlaces")}: {validationResult.statistics.stopPlaceCount}
                      </div>
                      <div>
                        {t("stopPoints")}: {validationResult.statistics.stopPointCount}
                      </div>
                      <div>
                        {t("journeyPatterns")}: {validationResult.statistics.journeyPatternCount}
                      </div>
                      <div>
                        {t("dayTypes")}: {validationResult.statistics.dayTypeCount}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Errors */}
              {validationResult.errors && validationResult.errors.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    {t("errors")} ({validationResult.errors.length})
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {validationResult.errors.map((error, index) => (
                      <div
                        key={index}
                        className="p-3 rounded bg-destructive/5 border border-destructive/20 text-sm"
                      >
                        <div className="font-medium">{error.type}</div>
                        <div className="text-muted-foreground">
                          {error.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warnings */}
              {validationResult.warnings &&
                validationResult.warnings.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold flex items-center gap-2 text-warning">
                      <AlertTriangle className="h-4 w-4" />
                      {t("warnings")} ({validationResult.warnings.length})
                    </h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {validationResult.warnings.map((warning, index) => (
                        <div
                          key={index}
                          className="p-3 rounded bg-warning/5 border border-warning/20 text-sm"
                        >
                          <div className="font-medium">{warning.type}</div>
                          <div className="text-muted-foreground">
                            {warning.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
