import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItemText,
  Grid,
  Paper,
  Typography,
  CircularProgress,
  TextField,
  Snackbar,
  Alert,
  ListItemButton,
  ListItemIcon,
  Checkbox,
  Divider,
  IconButton,
} from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Role, User } from "../types/users";

interface UserRolesDialogProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  allRoles: Role[];
  onSave: (roleIds: string[]) => Promise<void>;
}

function not(a: Role[], b: Role[]): Role[] {
  return a.filter((value) => !b.some((x) => x.id === value.id));
}

function intersection(a: Role[], b: Role[]): Role[] {
  return a.filter((value) => b.some((x) => x.id === value.id));
}

export default function UserRolesDialog({
  open,
  onClose,
  user,
  allRoles,
  onSave,
}: UserRolesDialogProps) {
  const [left, setLeft] = useState<Role[]>([]);
  const [right, setRight] = useState<Role[]>([]);
  const [checked, setChecked] = useState<Role[]>([]);
  const [saving, setSaving] = useState(false);
  const [leftFilter, setLeftFilter] = useState("");
  const [rightFilter, setRightFilter] = useState("");
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    severity: "success" | "error";
    message: string;
  }>({
    open: false,
    severity: "success",
    message: "",
  });

  useEffect(() => {
    if (user) {
      const assigned = user.roles || [];
      const available = allRoles.filter(
        (r) => !assigned.some((ar) => ar.id === r.id)
      );
      setRight(assigned);
      setLeft(available);
      setChecked([]);
    }
  }, [user, allRoles]);

  const leftChecked = intersection(checked, left);
  const rightChecked = intersection(checked, right);

  const handleToggle = (value: Role) => () => {
    const exists = checked.some((c) => c.id === value.id);
    const newChecked = exists
      ? checked.filter((c) => c.id !== value.id)
      : [...checked, value];
    setChecked(newChecked);
  };

  const handleCheckedRight = () => {
    setRight(right.concat(leftChecked));
    setLeft(not(left, leftChecked));
    setChecked(not(checked, leftChecked));
  };

  const handleCheckedLeft = () => {
    setLeft(left.concat(rightChecked));
    setRight(not(right, rightChecked));
    setChecked(not(checked, rightChecked));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const roleIds = right.map((r) => r.id);
      await onSave(roleIds);
      setSnackbar({
        open: true,
        severity: "success",
        message: "Ролите бяха запазени успешно",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        severity: "error",
        message: "Грешка при запазване на ролите",
      });
    } finally {
      setSaving(false);
    }
  };

  const customList = (
    title: string,
    items: Role[],
    filterValue: string,
    onFilterChange: (value: string) => void
  ) => {
    const filteredItems = items.filter((i) =>
      i.name.toLowerCase().includes(filterValue.toLowerCase())
    );

    return (
      <Paper
        sx={{
          width: 350,
          height: 400,
          display: "flex",
          flexDirection: "column",
          boxShadow: 3,
          borderRadius: "4px",
          overflow: "hidden",
        }}
      >
        <Typography
          variant="subtitle2"
          align="center"
          sx={{
            bgcolor: (theme) => theme.palette.primary.main,
            color: "white",
            py: 1,
            fontWeight: 600,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          {title} ({items.length})
        </Typography>

        <Divider />
        <TextField
          size="small"
          placeholder="Търси..."
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          sx={{ m: 1 }}
        />

        <List dense component="div" role="list" sx={{ overflow: "auto", flex: 1 }}>
          {filteredItems.map((role, idx) => {
            const labelId = `transfer-list-item-${role.id}-label`;
            return (
              <ListItemButton
                key={role.id}
                role="listitem"
                onClick={handleToggle(role)}
                sx={{
                  bgcolor: idx % 2 === 0 ? "grey.50" : "background.paper",
                  py: 0.5,
                  px: 1,
                  color: (theme) => theme.palette.primary.main,
                }}
              >
                <ListItemIcon sx={{ color: (theme) => theme.palette.primary.main }}>
                  <Checkbox
                    checked={checked.some((c) => c.id === role.id)}
                    tabIndex={-1}
                    disableRipple
                    inputProps={{ "aria-labelledby": labelId }}
                    sx={{
                      color: (theme) => theme.palette.primary.main,
                      "&.Mui-checked": {
                        color: (theme) => theme.palette.primary.main,
                      },
                    }}
                  />
                </ListItemIcon>
                <ListItemText id={labelId} primary={role.name} />
              </ListItemButton>
            );
          })}
        </List>
      </Paper>
    );
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        PaperProps={{
          sx: {
            width: { xs: "95%", sm: "90%", md: "1000px" },
            maxWidth: "1000px",
          },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: (theme) => theme.palette.primary.main,
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            py: 1.5,
            pr: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 500 }}>
            Роли на потребител: <strong>{user?.username}</strong>
          </Typography>
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{ color: "white" }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ pt: 3, pb: 2 }}>
          <Grid container spacing={3} justifyContent="center" alignItems="center">
            <Grid item>
              {customList("НАЛИЧНИ", left, leftFilter, setLeftFilter)}
            </Grid>
            <Grid item>
              <Grid container direction="column" alignItems="center">
                <Button
                  variant="outlined"
                  color="primary"
                  size="small"
                  onClick={handleCheckedRight}
                  disabled={leftChecked.length === 0}
                  sx={{ my: 1, minWidth: 40, fontWeight: "bold" }}
                >
                  <ChevronRight />
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  size="small"
                  onClick={handleCheckedLeft}
                  disabled={rightChecked.length === 0}
                  sx={{ my: 1, minWidth: 40, fontWeight: "bold" }}
                >
                  <ChevronLeft />
                </Button>
              </Grid>
            </Grid>
            <Grid item>
              {customList("ИЗБРАНИ", right, rightFilter, setRightFilter)}
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions
          sx={{
            borderTop: "none",
            justifyContent: "center",
            pb: 2,
          }}
        >
          <Button onClick={onClose} size="small" variant="outlined" color="inherit">
            Назад
          </Button>
          <Button
            size="small"
            variant="contained"
            color="primary"
            onClick={handleSave}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{ ml: 2 }}
          >
            {saving ? "Запазване..." : "Запази"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
