import React from "react";
import {
  Breadcrumbs,
  Link as MUILink,
  Typography,
  Box,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import HomeIcon from "@mui/icons-material/Home";

export interface BreadcrumbItem {
  label: string;
  icon?: React.ReactNode;
  to?: string;
}

interface BreadcrumbsWithIconsProps {
  items: BreadcrumbItem[];
}

const BreadcrumbsWithIcons: React.FC<BreadcrumbsWithIconsProps> = ({ items }) => {
  return (
    <Box sx={{ mb: 2, mt:2 }}>
      <Breadcrumbs
        aria-label="breadcrumb"
        separator={<NavigateNextIcon fontSize="small" />}
        sx={{ fontSize: "0.95rem" }}
      >
        <MUILink
          component={RouterLink}
          to="/"
          underline="hover"
          color="inherit"
          sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
        >
          <HomeIcon fontSize="small" />
          Начало
        </MUILink>

        {items.map((item, index) =>
          item.to ? (
            <MUILink
              key={index}
              component={RouterLink}
              to={item.to}
              underline="hover"
              color="inherit"
              sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
            >
              {item.icon}
              {item.label}
            </MUILink>
          ) : (
            <Typography
              key={index}
              color="text.primary"
              sx={{ display: "flex", alignItems: "center", gap: 0.5, fontWeight: 500 }}
            >
              {item.icon}
              {item.label}
            </Typography>
          )
        )}
      </Breadcrumbs>
    </Box>
  );
};

export default BreadcrumbsWithIcons;