import React, { useEffect, useMemo } from "react";
import BusinessIcon from '@mui/icons-material/Business';
import {
  Typography,
  Divider,
  Box
} from "@mui/material";
import dayjs from "dayjs";
import "dayjs/locale/bg";

dayjs.locale("bg");

const NAPDashboardPage = () => {

  useEffect(() => {
  }, []);

  return (
    <div>
      <Typography
        variant="h6"
        component="h1"
        gutterBottom
        sx={{
          display: "flex",
          alignItems: "center",
          textAlign: "left",
          fontWeight: "bold",
          mt: 1,
        }}
      >
        <BusinessIcon />
        &nbsp;
      </Typography>
      <Divider />
      <Box
        sx={{
          marginTop: "16px",
          pb: 6,
        }}
      >

      </Box>
    </div>
  );
};

export default NAPDashboardPage;