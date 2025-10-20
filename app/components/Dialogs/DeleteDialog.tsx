"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Stack,
  CircularProgress,
} from "@mui/material";
import { useState } from "react";

interface DeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  loading: boolean;
}

export default function DeleteDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirmar exclusão",
  message = "Tem certeza que deseja excluir este item? Essa ação não pode ser desfeita.",
  loading = false,
}: DeleteDialogProps) {
  const [clicked, setClicked] = useState(false);

  const handleConfirm = async () => {
    if (clicked) return;
    setClicked(true);
    try {
      await onConfirm();
    } finally {
      setTimeout(() => setClicked(false), 1000);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            p: 1,
          },
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 600 }}>{title}</DialogTitle>

      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>

      <DialogActions>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ width: "100%", px: 1.5, pb: 1 }}
        >
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{ flex: 1, textTransform: "none" }}
            disabled={loading || clicked}
          >
            Cancelar
          </Button>

          <Button
            onClick={handleConfirm}
            variant="contained"
            color="error"
            sx={{
              flex: 1,
              textTransform: "none",
              fontWeight: 600,
            }}
            disabled={loading || clicked}
          >
            {loading ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              "Excluir"
            )}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
