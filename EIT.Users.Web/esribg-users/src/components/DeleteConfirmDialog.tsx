import React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    Typography,
    IconButton,
    Button,
    CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

interface DeleteConfirmDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void> | void;
    itemName?: string;
    isDeleting?: boolean;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
    open,
    onClose,
    onConfirm,
    itemName = "",
    isDeleting = false,
}) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: { xs: "95%", sm: "90%", md: "600px" },
                    maxWidth: "600px",
                    borderRadius: 2,
                    overflow: "hidden",
                },
            }}
        >
            <DialogTitle
                sx={{
                    backgroundColor: "#ff6666",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    py: 1.5,
                    pr: 2,
                }}
            >
                <Typography variant="h6" sx={{ fontWeight: 500 }}>
                    Изтриване на елемент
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

            <DialogContent
                dividers
                sx={{
                    textAlign: "center",
                    pt: 3,
                    pb: 2,
                }}
            >
                <Typography variant="body1" sx={{ mb: 3 }}>
                    Сигурни ли сте, че искате да изтриете{" "}
                    <strong style={{ color: "#ff6666" }}>{itemName}</strong>?
                    <br />
                    Това действие е необратимо.
                </Typography>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "1rem",
                        marginTop: "1rem",
                    }}
                >
                    <Button
                        variant="outlined"
                        color="inherit"
                        size="small"
                        onClick={onClose}
                        disabled={isDeleting}
                    >
                        Назад
                    </Button>

                    <Button
                        variant="contained"
                        size="small"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        sx={{
                            backgroundColor: "#ffb366",
                            color: "white",
                            fontWeight: 600,
                            "&:hover": {
                                backgroundColor: "#ff9933",
                            },
                        }}
                        startIcon={
                            isDeleting ? <CircularProgress size={16} color="inherit" /> : null
                        }
                    >
                        ИЗТРИЙ
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};