import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
  } from "@mui/material";
  
  interface ConfirmDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    action: 'block' | 'unblock' | null;
    username?: string;
  }
  
  export function ConfirmDialog({
    open,
    onClose,
    onConfirm,
    action,
    username,
  }: ConfirmDialogProps) {
    const isBlock = action === 'block';
  
    return (
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>
          {isBlock ? 'Блокиране на потребител' : 'Деблокиране на потребител'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Сигурни ли сте, че искате да {isBlock ? 'блокирате' : 'деблокирате'}{" "}
            потребителя <b>{username}</b>?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Отказ</Button>
          <Button
            onClick={onConfirm}
            color={isBlock ? 'error' : 'success'}
            variant="contained"
          >
            {isBlock ? 'Блокирай' : 'Деблокирай'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  }
  