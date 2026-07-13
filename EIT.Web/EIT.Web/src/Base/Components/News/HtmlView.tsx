import * as React from "react";
import { Box, SxProps } from "@mui/material";
import DOMPurify from "dompurify";
import "quill/dist/quill.snow.css";

type HtmlViewProps = {
  html: string;
  styleProps?: SxProps;
};

const defaultSxProps: SxProps = {
  "& img": { maxWidth: "100%", height: "auto" },
  "& ol, & ul": { paddingLeft: 3, marginTop: 0, marginBottom: 0 },
  "& p": { margin: 0 },
  "& .ql-ui": { display: "none" },
}

export default function HtmlView({ html, styleProps }: HtmlViewProps) {
  const clean = React.useMemo(
    () => DOMPurify.sanitize(html, { USE_PROFILES: { html: true } }),
    [html]
  );

  const _sxProps = styleProps? { ...defaultSxProps, ...(styleProps as Record<string, any> ?? {}) } : { ...defaultSxProps };

  return (
    <Box
      className="ql-editor"
      sx={_sxProps }
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}