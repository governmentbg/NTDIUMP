import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Paper,
  Typography,
  CircularProgress,
  Snackbar,
  Alert,
  Grid,
  IconButton,
  Divider,
  Chip,
  Tooltip,
  List,
  ListItemButton,
  ListItemText,
  TextField,
  Box,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import { Permission, User } from "../types/users";

interface Props {
  open: boolean;
  onClose: () => void;
  user: User | null;
  allPermissions: Permission[];
  onSave: (data: { newlyGranted: string[]; newlyRevoked: string[]; individualAdded: string[]; revokedFromRole: string[] }) => Promise<void>;
}

function DroppableArea({ id, children }: { id: string; children: React.ReactNode }) {
  const { isOver, setNodeRef } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        position: "relative",
        borderRadius: 8,
        background: isOver ? "rgba(25,118,210,0.05)" : undefined,
        outline: isOver ? "2px dashed rgba(25,118,210,0.4)" : undefined,
        minHeight: 300,
        padding: 12,
        transition: "background 0.2s ease",
      }}
    >
      {children}
    </div>
  );
}

function PermissionItem({ perm, inRevoked }: { perm: Permission; inRevoked?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: perm.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    padding: "8px 10px",
    borderRadius: 6,
    border: "1px solid rgba(0,0,0,0.1)",
    marginBottom: 8,
    background: inRevoked ? "#fff5f5" : "#fff",
    cursor: "grab",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    borderColor: inRevoked ? "#d32f2f55" : undefined,
    opacity: inRevoked ? 0.95 : 1,
  };

  let chipColor: "default" | "primary" | "success" | "error" = "default";
  let chipLabel = "";

  if (!inRevoked) {
    if (perm.source === "role") {
      chipLabel = "Роля";
      chipColor = "primary";
    } else if (perm.source === "individual") {
      chipLabel = "Индивидуално";
      chipColor = "success";
    }
  } else {
    if (perm.source === "role") {
      chipLabel = "Забранено (от роля)";
      chipColor = "error";
    } else if (perm.source === "individual") {
      chipLabel = "Забранено (индивидуално)";
      chipColor = "error";
    } else {
      chipLabel = "Забранено";
      chipColor = "error";
    }
  }

  return (
    <Tooltip title={perm.description || ""} arrow>
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <DragIndicatorIcon fontSize="small" sx={{ color: "text.secondary" }} />
          <Typography fontSize={14} fontWeight={500}>
            {perm.name}
          </Typography>
        </div>
        <Chip
          size="small"
          label={chipLabel}
          color={chipColor}
          variant="outlined"
          sx={{
            fontSize: 11,
            fontWeight: 600,
            borderRadius: "6px",
            borderWidth: 1.2,
          }}
        />
      </div>
    </Tooltip>
  );
}

function PermissionColumn({
  title,
  color,
  items,
  containerId,
  inRevoked,
}: {
  title: string;
  color: string;
  items: Permission[];
  containerId: string;
  inRevoked?: boolean;
}) {
  return (
    <Paper
      elevation={3}
      sx={{
        width: 380,
        minHeight: 440,
        borderTop: `4px solid ${color}`,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography
        sx={{
          background: color,
          color: "white",
          textAlign: "center",
          py: 1,
          fontWeight: 700,
        }}
      >
        {title} ({items.length})
      </Typography>
      <Divider />
      <DroppableArea id={containerId}>
        <Box sx={{
          maxHeight: 360,
          overflowY: "auto",
          pr: 1,
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-thumb': { backgroundColor: '#bbb', borderRadius: 3 },
          '&:hover::-webkit-scrollbar-thumb': { backgroundColor: '#888' },
        }}>
          <SortableContext items={items.map((p) => p.id)} strategy={rectSortingStrategy}>
            {items.length ? (
              items.map((perm) => <PermissionItem key={perm.id} perm={perm} inRevoked={inRevoked} />)
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textAlign: "center", mt: 4 }}
              >
                Няма записи
              </Typography>
            )}
          </SortableContext>
        </Box>
      </DroppableArea>
    </Paper>
  );
}

function AddPermissionDialog({
  open,
  onClose,
  onAdd,
  candidates,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (perm: Permission) => void;
  candidates: Permission[];
}) {
  const [query, setQuery] = useState("");
  const filtered = candidates.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Добави индивидуално право</DialogTitle>
      <DialogContent
        dividers
        sx={{
          maxHeight: 400,
          overflowY: "auto",
          pr: 1,
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#bbb',
            borderRadius: 3,
          },
          '&:hover::-webkit-scrollbar-thumb': {
            backgroundColor: '#888',
          },
        }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Търси по име..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ mb: 2 }}
        />
        <List dense>
          {filtered.map((p) => (
            <ListItemButton key={p.id} onClick={() => onAdd(p)}>
              <ListItemText primary={p.name} secondary={p.description} />
            </ListItemButton>
          ))}
          {filtered.length === 0 && (
            <Typography variant="body2">Няма намерени права.</Typography>
          )}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Затвори</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function UserPermissionsDialog({
  open,
  onClose,
  user,
  allPermissions,
  onSave,
}: Props) {
  const [initialCurrent, setInitialCurrent] = useState<Permission[]>([]);
  const [initialRevoked, setInitialRevoked] = useState<Permission[]>([]);

  const [current, setCurrent] = useState<Permission[]>([]);
  const [revoked, setRevoked] = useState<Permission[]>([]);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; msg: string; severity: any }>({
    open: false,
    msg: "",
    severity: "success",
  });
  const [addOpen, setAddOpen] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    const rolePerms = (user?.roles || []).flatMap((r) => r.permissions || []);
    const indivPerms = user?.permissions || [];
    const revokedPerms = user?.revokedPermissions || [];

    const currentPerms = [...rolePerms, ...indivPerms];
    setCurrent(currentPerms);
    setRevoked(revokedPerms);

    setInitialCurrent(currentPerms);
    setInitialRevoked(revokedPerms);
  }, [user]);

  const findContainer = (id: string) => {
    if (current.some((p) => p.id === id)) return "current";
    if (revoked.some((p) => p.id === id)) return "revoked";
    return null;
  };

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!active || !over) return;

    const from = findContainer(active.id as string);
    const to = ["current", "revoked"].includes(over.id as string)
      ? over.id
      : findContainer(over.id as string);

    if (!from || !to || from === to) return;

    const moved =
      current.find((p) => p.id === active.id) ||
      revoked.find((p) => p.id === active.id);
    if (!moved) return;

    if (from === "current" && to === "revoked") {
      setCurrent((p) => p.filter((x) => x.id !== moved.id));
      setRevoked((p) => (p.some(x => x.id === moved.id) ? p : [...p, moved]));
    } else if (from === "revoked" && to === "current") {
      setRevoked((p) => p.filter((x) => x.id !== moved.id));
      setCurrent((p) => {
        const exists = p.some(x => x.id === moved.id);
        if (exists) return p;
        return [...p, { ...moved, source: moved.source ?? "individual" }];
      });
    }
  };


  const handleAdd = (perm: Permission) => {
    setCurrent((prev) => {
      if (prev.some(p => p.id === perm.id)) return prev;
      return [...prev, { ...perm, source: perm.source ?? "individual" }];
    });
    setAddOpen(false);
  };

  const handleSave = async () => {
    setSaving(true);

    const currentIds = new Set(current.map(p => p.id));
    const revokedIds = new Set(revoked.map(p => p.id));
    const initialCurrentIds = new Set(initialCurrent.map(p => p.id));
    const initialRevokedIds = new Set(initialRevoked.map(p => p.id));

    const newlyGranted = current
      .filter(p => initialRevokedIds.has(p.id))
      .map(p => p.id);

    const revokedFromRole = revoked
      .filter(p => p.source === "role" && !initialRevokedIds.has(p.id))
      .map(p => p.id);

    const newlyRevoked = revoked
      .filter(p => !initialRevokedIds.has(p.id) && p.source !== "role")
      .map(p => p.id);

    const individualAdded = current
      .filter(p => p.source === "individual" && !initialCurrentIds.has(p.id))
      .map(p => p.id);

    await onSave({ newlyGranted, newlyRevoked, individualAdded, revokedFromRole });

    setInitialCurrent(current);
    setInitialRevoked(revoked);
    setSaving(false);
    setSnackbar({ open: true, msg: "Запазено успешно!", severity: "success" });
  };

  const usedIds = new Set([...current, ...revoked].map((p) => p.id));
  const candidates = allPermissions.filter((p) => !usedIds.has(p.id));

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <Typography variant="h6">
              Редакция на привилегии на потребител: <strong>{user?.username ?? "-//-//-"}</strong>
            </Typography>
          </div>
          <div>
            <Tooltip title="Затвори">
              <IconButton onClick={onClose} size="small">
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </div>
        </DialogTitle>
        <DialogContent dividers>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <Grid container spacing={3} justifyContent="center">
              <Grid item>
                <Paper
                  elevation={3}
                  sx={{
                    width: 380,
                    minHeight: 440,
                    borderTop: `4px solid #388e3c`,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Typography
                    sx={{
                      background: "#388e3c",
                      color: "white",
                      textAlign: "center",
                      py: 1,
                      fontWeight: 700,
                    }}
                  >
                    Текущи привилегии ({current.length})
                  </Typography>
                  <Divider />
                  <Box sx={{ p: 1, display: "flex", justifyContent: "flex-end" }}>
                    <Tooltip title="Добави индивидуално право">
                      <IconButton onClick={() => setAddOpen(true)} size="small">
                        <AddIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                  <DroppableArea id="current">
                    <Box sx={{
                      maxHeight: 360,
                      overflowY: "auto",
                      pr: 1,
                      '&::-webkit-scrollbar': { width: 6 },
                      '&::-webkit-scrollbar-thumb': { backgroundColor: '#bbb', borderRadius: 3 },
                      '&:hover::-webkit-scrollbar-thumb': { backgroundColor: '#888' },
                    }}>
                      <SortableContext items={current.map((p) => p.id)} strategy={rectSortingStrategy}>
                        {current.length ? (
                          current.map((perm) => <PermissionItem key={perm.id} perm={perm} />)
                        ) : (
                          <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", mt: 4 }}>
                            Няма записи
                          </Typography>
                        )}
                      </SortableContext>
                    </Box>
                  </DroppableArea>
                </Paper>
              </Grid>
              <Grid item>
                <PermissionColumn
                  title="Забранени"
                  color="#d32f2f"
                  items={revoked}
                  containerId="revoked"
                  inRevoked
                />
              </Grid>
            </Grid>
          </DndContext>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Отказ</Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? <CircularProgress size={18} color="inherit" /> : "Запази"}
          </Button>
        </DialogActions>
      </Dialog>
      <AddPermissionDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={handleAdd}
        candidates={candidates}
      />
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity={snackbar.severity}>{snackbar.msg}</Alert>
      </Snackbar>
    </>
  );
}