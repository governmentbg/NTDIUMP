import { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";

export interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

export type SelectOpt = {
  functionalityId?: string | null;
  applicationId?: string | null;
  moduleId?: string | null;
  value: string;
  label: string;
  color?: string;
};
