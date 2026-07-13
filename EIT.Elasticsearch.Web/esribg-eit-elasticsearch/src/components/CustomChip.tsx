import React from "react";
import { Chip, ChipProps } from "@mui/material";

interface CustomChipProps extends Omit<ChipProps, "color"> {
  textColor?: string;
  bgColor?: string;
  borderColor?: string;
  hoverTextColor?: string;
  hoverBgColor?: string;
  fontWeight?: number | string;
  borderRadius?: number | string;
}

const CustomChip: React.FC<CustomChipProps> = ({
  textColor = "#ffffff",
  bgColor = "#00bfa5",
  borderColor = "#00bfa5",
  hoverTextColor = "#ffffff",
  hoverBgColor = "#009e88",
  fontWeight = "bold",
  borderRadius = 8,
  sx,
  ...rest
}) => {
  return (
    <Chip
      sx={{
        color: textColor,
        backgroundColor: bgColor,
        borderColor: borderColor,
        borderWidth: 1,
        borderStyle: "solid",
        fontWeight,
        borderRadius,
        transition: "all 0.2s ease-in-out",
        "&:hover": {
          backgroundColor: hoverBgColor,
          color: hoverTextColor,
          cursor: "pointer",
        },
        ...sx,
      }}
      {...rest}
    />
  );
};

export default CustomChip;
