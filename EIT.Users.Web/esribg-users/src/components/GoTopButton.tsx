import React, { useEffect, useState } from "react";
import IconButton from "@mui/material/IconButton";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import { Grid2 } from "@mui/material";

const GoTopButton: React.FC = () => {
  const [showGoTop, setShowGoTop] = useState<boolean>(false);

  const handleVisibleButton = () => {
    setShowGoTop(window.pageYOffset > 400);
  };

  const handleScrollUp = () => {
    window.scrollTo({ left: 0, top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    window.addEventListener("scroll", handleVisibleButton);
    return () => {
      window.removeEventListener("scroll", handleVisibleButton);
    };
  }, []);

  return (
    <Grid2
      container
      justifyContent="center"
      alignItems="center"
      sx={{
        position: "fixed",
        bottom: 20,
        right: 20,
        backgroundColor: "#186db6",
        borderRadius: "50%",
        width: "40px",
        height: "40px",
        boxShadow: "0px 0px 10px 0px rgba(0, 0, 0, 0.25)",
        display: showGoTop ? "flex" : "none",
        cursor: "pointer",
        zIndex: "1000",
        transition: "opacity 0.2s ease-in-out",
        "&:hover": { opacity: 0.8 },
      }}
      aria-label="back-to-top"
      onClick={handleScrollUp}
    >
      <IconButton
        sx={{ color: "#fff", fontSize: "24px" }}
        aria-label="up-arrow"
      >
        <ArrowUpwardIcon />
      </IconButton>
    </Grid2>
  );
};

export default GoTopButton;
