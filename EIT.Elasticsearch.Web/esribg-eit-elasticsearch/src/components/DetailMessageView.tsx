import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Alert,
  Button,
  Modal,
  Box,
  Typography,
  TextField,
  IconButton,
  CircularProgress,
  Divider,
  Paper,
} from "@mui/material";
import FileCopyIcon from "@mui/icons-material/FileCopy";
import DownloadIcon from "@mui/icons-material/Download";
import { debounce } from "lodash";
import ClearIcon from "@mui/icons-material/Clear";
import { getFormattedDateNow } from "../utils/common";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CloseIcon from "@mui/icons-material/Close";

type Props = {
  message: string;
  maxLength?: number;
};

const modalStyle = {
  position: "absolute" as const,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "90%",
  height: "90vh",
  bgcolor: "background.paper",
  boxShadow: 24,
  borderRadius: 2,
  display: "flex",
  flexDirection: "row",
  p: 2,
};

const DetailMessageView: React.FC<Props> = ({
  message = "",
  maxLength = 300,
}) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const contentRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [visibleChunks, setVisibleChunks] = useState<Set<number>>(new Set());
  const [chunksToLoad, setChunksToLoad] = useState<number>(10);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<any | null>(null);

  const parsedChunks = useMemo(() => {
    if (!message?.trim()) return [];
    try {
      const json = JSON.parse(message);
      if (typeof json === "object" && json !== null) {
        return Object.entries(json).map(
          ([key, value]) =>
            `${key}: ${typeof value === "object"
              ? JSON.stringify(value, null, 2)
              : String(value)
            }`
        );
      }
    } catch (err) { }
    return [message];
  }, [message]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
    const target = e.target as HTMLDivElement;
    const bottom =
      target.scrollHeight === target.scrollTop + target.clientHeight;
    if (bottom) {
      setChunksToLoad((prev) => prev + 10);
    }
  };

  const allMatches = useMemo(() => {
    if (!debouncedSearchTerm || debouncedSearchTerm.length < 2) return [];

    const fullText = parsedChunks.join("\n");
    const regex = new RegExp(`(${debouncedSearchTerm})`, "gi");
    const matches: any[] = [];

    let match;
    while ((match = regex.exec(fullText)) !== null) {
      const matchStart = match.index;
      const matchEnd = match.index + match[0].length;

      const leftStartContext = Math.max(0, matchStart - 10);
      const leftEndContext = Math.min(fullText.length, matchEnd + 10);
      const leftContext = fullText.slice(leftStartContext, leftEndContext);

      const rightStartContext = Math.max(0, matchStart - 200);
      const rightEndContext = Math.min(fullText.length, matchEnd + 200);
      const rightContext = fullText.slice(rightStartContext, rightEndContext);

      matches.push({
        index: match.index,
        match: match[0],
        leftContext,
        rightContext,
      });
    }

    return matches;
  }, [parsedChunks, debouncedSearchTerm]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setSearchTerm("");
    setDebouncedSearchTerm("");
    setCurrentMatchIndex(0);
    setSelectedMatch(null);
  };

  const handleScrollTo = (index: number) => {
    const el = contentRefs.current[index];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const highlightText = useMemo(() => {
    return (text: string) => {
      if (!debouncedSearchTerm) return text;
      const parts = text.split(new RegExp(`(${debouncedSearchTerm})`, "gi"));
      return parts.map((part, i) =>
        part.toLowerCase() === debouncedSearchTerm.toLowerCase() ? (
          <mark key={i} style={{ backgroundColor: "#ffe600" }}>
            {part}
          </mark>
        ) : (
          part
        )
      );
    };
  }, [debouncedSearchTerm]);

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
  };

  const handleExport = () => {
    const blob = new Blob([message], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = getFormattedDateNow() + ".txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  const debouncedSearch = debounce((term: string) => {
    setDebouncedSearchTerm(term);
    setIsSearching(false);
  }, 500);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (value.length >= 2) {
      setIsSearching(true);
    } else {
      setDebouncedSearchTerm("");
      setSelectedMatch(null);
      setCurrentMatchIndex(0);
    }
  };

  useEffect(() => {
    if (searchTerm.length >= 2) {
      debouncedSearch(searchTerm);
    }
  }, [searchTerm]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = parseInt(
            entry.target.getAttribute("data-index") || "0",
            10
          );
          if (entry.isIntersecting) {
            setVisibleChunks((prev) => new Set(prev).add(index));
          } else {
            setVisibleChunks((prev) => {
              const newSet = new Set(prev);
              newSet.delete(index);
              return newSet;
            });
          }
        });
      },
      { threshold: 0.5 }
    );

    parsedChunks.forEach((_, idx) => {
      const element = contentRefs.current[idx];
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [parsedChunks]);

  if (!message?.trim()) return null;

  return (
    <>
      <Alert icon={false} color="info">
        {message.slice(0, maxLength)}...
        {message.length > maxLength && (
          <>
            &nbsp;
            <Button
              onClick={handleOpen}
              sx={{ textTransform: "none", height: 25 }}
              size="small"
              variant="contained"
            >
              <OpenInNewIcon fontSize="small" />
              &nbsp;Покажи
            </Button>
          </>
        )}
      </Alert>

      <Modal open={open} onClose={handleClose}>
        <Box>
          <Box sx={modalStyle}>
            <Box
              sx={{
                width: "30%",
                borderRight: "1px solid #ccc",
                p: 2,
                overflowY: "auto",
              }}
            >
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
              >
                <TextField
                  fullWidth
                  label="Търси"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  size="small"
                />
                <Button
                  variant="contained"
                  sx={{
                    textTransform: "none",
                    backgroundColor: "#ff9933",
                  }}
                  onClick={() => {
                    setSearchTerm("");
                    setDebouncedSearchTerm("");
                    setSelectedMatch(null);
                    setCurrentMatchIndex(0);
                  }}
                >
                  &nbsp;
                  <ClearIcon />
                  &nbsp;Изчисти&nbsp;
                </Button>
              </Box>

              {isSearching && (
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                  <CircularProgress size={24} />
                </Box>
              )}

              <Typography variant="caption" sx={{ mb: 1, display: "block" }}>
                Съвпадения: {allMatches.length}
              </Typography>

              <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
                {allMatches.map((m, i) => (
                  <Button
                    key={i}
                    fullWidth
                    sx={{
                      textAlign: "left",
                      justifyContent: "flex-start",
                      backgroundColor:
                        i === currentMatchIndex ? "#e3f2fd" : "inherit",
                      mb: 1,
                    }}
                    onClick={() => {
                      setCurrentMatchIndex(i);
                      setSelectedMatch(m);
                      handleScrollTo(m.index);
                    }}
                  >
                    ...{highlightText(m.leftContext)}...
                  </Button>
                ))}
              </Box>

              {allMatches.length > 0 && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: 2,
                  }}
                >
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={currentMatchIndex <= 0}
                    onClick={() => {
                      const newIndex = currentMatchIndex - 1;
                      setCurrentMatchIndex(newIndex);
                      setSelectedMatch(allMatches[newIndex]);
                      handleScrollTo(allMatches[newIndex]?.index);
                    }}
                  >
                    ⬅️ Предишен
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={currentMatchIndex >= allMatches.length - 1}
                    onClick={() => {
                      const newIndex = currentMatchIndex + 1;
                      setCurrentMatchIndex(newIndex);
                      setSelectedMatch(allMatches[newIndex]);
                      handleScrollTo(allMatches[newIndex]?.index);
                    }}
                  >
                    Следващ ➡️
                  </Button>
                </Box>
              )}
            </Box>

            <Box
              onScroll={handleScroll}
              sx={{
                width: "70%",
                overflowY: "auto",
                px: 3,
                pr: 6,
                borderLeft: "1px solid #ccc",
              }}
            >
              <Typography variant="h6" gutterBottom>
                Детайлна информация
              </Typography>
              <IconButton
                aria-label="close"
                onClick={handleClose}
                sx={(theme) => ({
                  position: "absolute",
                  right: 8,
                  top: 8,
                  color: theme.palette.grey[500],
                })}
              >
                <CloseIcon />
              </IconButton>
              <Divider sx={{ mb: 3 }} />
              <Box
                sx={{
                  display: "flex",
                  mt: 2,
                }}
              >
                <Button
                  onClick={handleCopy}
                  sx={{ textTransform: "none", height: 25 }}
                  size="small"
                  variant="contained"
                >
                  <FileCopyIcon fontSize="small" />
                  &nbsp;Copy
                </Button>
                &nbsp;
                <Button
                  onClick={handleExport}
                  sx={{ textTransform: "none", height: 25 }}
                  size="small"
                  variant="contained"
                >
                  <DownloadIcon fontSize="small" />
                  &nbsp;.txt
                </Button>
              </Box>
              <Paper elevation={3}>
                <Box sx={{ m: 2, minHeight: 100 }}>
                  {selectedMatch ? (
                    <Typography
                      variant="body1"
                      style={{ whiteSpace: "break-word" }}
                    >
                      <span style={{ color: "#858383", fontSize: "25px" }}>
                        ...
                      </span>
                      <br /> {highlightText(selectedMatch.rightContext)} <br />
                      <span style={{ color: "#858383", fontSize: "25px" }}>
                        ...
                      </span>
                    </Typography>
                  ) : (
                    <Typography
                      variant="body1"
                      style={{ wordWrap: "break-word" }}
                    >
                      {parsedChunks
                        .slice(0, chunksToLoad)
                        .map((chunk, index) => (
                          <div
                            key={index}
                            ref={(el) => {
                              contentRefs.current[index] = el;
                            }}
                            data-index={index}
                          >
                            {highlightText(chunk)}
                          </div>
                        ))}
                    </Typography>
                  )}
                </Box>
              </Paper>
            </Box>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default DetailMessageView;
