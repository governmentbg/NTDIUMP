import React, { useState } from "react";
import { TextField, IconButton, InputAdornment, Tooltip } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

export default function CopyTextField({ value, label = "Text" }: { value: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <TextField
      className={"textFieldMultilineCreatePanel" }
      InputLabelProps={{ className: "labelCreatePanel" }}
      fullWidth
      multiline
      rows={3}
      value={value}
      InputProps={{
        readOnly: true,
        endAdornment: (
          <InputAdornment position="end">
              <IconButton onClick={handleCopy}>
                <ContentCopyIcon />
              </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}