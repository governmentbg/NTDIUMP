import React, { useState } from "react";
import { Box, Typography, IconButton, Collapse, Paper } from "@mui/material";
import { ExpandMore, ExpandLess } from "@mui/icons-material";

interface JsonViewerProps {
  data: unknown;
  level?: number;
}

const JsonViewer: React.FC<JsonViewerProps> = ({ data, level = 0 }) => {
  if (typeof data !== "object" || data === null) {
    return (
      <Typography
        sx={{
          ml: level * 2,
          color: "#4CAF50",
          fontFamily: "monospace",
        }}
      >
        {String(data)}
      </Typography>
    );
  }

  const entries = Object.entries(data as Record<string, unknown>);

  const isCompact = entries.every(
    ([, value]) => typeof value !== "object" || value === null
  );

  return (
    <Box
      sx={{
        pl: level === 0 ? 0 : 2,
        ml: 1,
        borderLeft: level === 0 ? "none" : "2px solid #E0E0E0",
        paddingLeft: level === 0 ? 0 : 1,
      }}
    >
      {isCompact ? (
        <Typography
          sx={{
            fontFamily: "monospace",
            backgroundColor: "#E3F2FD",
            borderRadius: 2,
            p: 0.5,
            display: "inline-block",
          }}
        >
          {"{ "}
          {entries.map(([key, value], index) => (
            <React.Fragment key={key}>
              <Typography
                component="span"
                sx={{ fontWeight: "bold", color: "#1565C0" }}
              >
                {key}
              </Typography>
              :{" "}
              <Typography
                component="span"
                sx={{ color: "#D32F2F", fontFamily: "monospace" }}
              >
                {typeof value === "string" ? `"${value}"` : String(value)}
              </Typography>
              {index < entries.length - 1 ? ", " : ""}
            </React.Fragment>
          ))}
          {" }"}
        </Typography>
      ) : (
        entries.map(([key, value], index) => (
          <JsonNode key={index} keyName={key} value={value} level={level} />
        ))
      )}
    </Box>
  );
};

interface JsonNodeProps {
  keyName: string;
  value: unknown;
  level: number;
}

const JsonNode: React.FC<JsonNodeProps> = ({ keyName, value, level }) => {
  const [expanded, setExpanded] = useState(false);
  const isObject = typeof value === "object" && value !== null;

  return (
    <Paper
      elevation={0}
      sx={{
        backgroundColor: level % 2 === 0 ? "#FAFAFA" : "#F5F5F5",
        borderRadius: 2,
        p: 1,
        my: 0.5,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", ml: level * 2 }}>
        {isObject && (
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        )}
        <Typography
          variant="body2"
          sx={{
            fontWeight: "bold",
            color: "#1565C0",
            fontFamily: "monospace",
            mr: 1,
          }}
        >
          {keyName}:
        </Typography>
        {isObject ? (
          <Collapse in={expanded} sx={{ ml: 1 }}>
            <JsonViewer data={value} level={level + 1} />
          </Collapse>
        ) : (
          <Typography
            variant="body2"
            sx={{
              ml: 1,
              color: "#D32F2F",
              fontFamily: "monospace",
            }}
          >
            {typeof value === "string" ? `"${value}"` : String(value)}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

export default JsonViewer;
