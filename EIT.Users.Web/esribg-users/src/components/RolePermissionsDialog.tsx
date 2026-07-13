import { useState, useEffect } from "react";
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
import CloseIcon from "@mui/icons-material/Close";

export interface Permission {
  id: string;
  name: string;
}

export interface Role {
  id: string;
  name: string;
  permissions?: Permission[];
}

interface RolePermissionsDialogProps {
  open: boolean;
  onClose: () => void;
  role: Role | null;
  allPermissions: Permission[];
  onSave: (permissionIds: string[]) => Promise<void>;
}

function not(a: Permission[], b: Permission[]): Permission[] {
  return a.filter((value) => !b.some((x) => x.id === value.id));
}

function intersection(a: Permission[], b: Permission[]): Permission[] {
  return a.filter((value) => b.some((x) => x.id === value.id));
}

export default function RolePermissionsDialog({
  open,
  onClose,
  role,
  allPermissions,
  onSave,
}: RolePermissionsDialogProps) {
  const [left, setLeft] = useState<Permission[]>([]);
  const [right, setRight] = useState<Permission[]>([]);
  const [checked, setChecked] = useState<Permission[]>([]);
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
    if (role) {
      const assigned = role.permissions || [];
      const available = allPermissions.filter(
        (p) => !assigned.some((ap) => ap.id === p.id)
      );

      setRight(assigned);
      setLeft(available);
      setChecked([]);
    }
  }, [role, allPermissions]);

  const leftChecked = intersection(checked, left);
  const rightChecked = intersection(checked, right);

  const handleToggle = (value: Permission) => () => {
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
      const permissionIds = right.map((p) => p.id);
      await onSave(permissionIds);
      setSnackbar({
        open: true,
        severity: "success",
        message: "Правата бяха запазени успешно",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        severity: "error",
        message: "Грешка при запазване на правата",
      });
    } finally {
      setSaving(false);
    }
  };

  const customList = (
    title: string,
    items: Permission[],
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
          {filteredItems.map((perm, idx) => {
            const labelId = `transfer-list-item-${perm.id}-label`;
            return (
              <ListItemButton
                key={perm.id}
                role="listitem"
                onClick={handleToggle(perm)}
                sx={{
                  bgcolor: idx % 2 === 0 ? "grey.50" : "background.paper",
                  py: 0.5,
                  px: 1,
                  color: (theme) => theme.palette.primary.main, 
                }}
              >
                <ListItemIcon sx={{ color: (theme) => theme.palette.primary.main }}>
                  <Checkbox
                    checked={checked.some((c) => c.id === perm.id)}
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
                <ListItemText id={labelId} primary={perm.name} />
              </ListItemButton>
            );
          })}
        </List>
      </Paper>
    );
  };
  

  return (
    <>
      <Dialog open={open} onClose={onClose} 
      PaperProps={{
        sx: {
          width: { xs: "95%", sm: "90%", md: "1000px" },
          maxWidth: "1000px", 
        },
      }}>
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
      Управление на привилегии за роля:{" "}
      <strong>{role?.name}</strong>
    </Typography>

    <IconButton
      aria-label="close"
      onClick={onClose}
      sx={{
        color: "white",
      }}
      size="small"
    >
      <CloseIcon />
    </IconButton>
  </DialogTitle>

  <DialogContent dividers sx={{ pt: 3, pb: 2 }}>
    <Grid container spacing={3} justifyContent="center" alignItems="center">
      <Grid item>{customList("НАЛИЧНИ", left, leftFilter, setLeftFilter)}</Grid>
      <Grid item>
      <Grid container direction="column" alignItems="center">
  <Button
    variant="outlined"
    color="primary"
    size="small"
    onClick={handleCheckedRight}
    disabled={leftChecked.length === 0}
    sx={{
      my: 1,
      minWidth: 40,
      fontWeight: "bold",
    }}
  >
    &gt;
  </Button>
  <Button
    variant="outlined"
    color="primary"
    size="small"
    onClick={handleCheckedLeft}
    disabled={rightChecked.length === 0}
    sx={{
      my: 1,
      minWidth: 40,
      fontWeight: "bold",
    }}
  >
    &lt;
  </Button>
</Grid>

      </Grid>
      <Grid item>{customList("ИЗБРАНИ", right, rightFilter, setRightFilter)}</Grid>
    </Grid>
  </DialogContent>

  <DialogActions
    sx={{
      borderTop: "none",
      justifyContent: "center",
      pb: 2,
    }}
  >
    <Button
      onClick={onClose}
      size="small"
      variant="outlined"
      color="inherit"
    >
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
