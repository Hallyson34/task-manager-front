"use client";

import { CreateTaskDto, TaskPriority } from "@/types/tasks";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
  CircularProgress,
} from "@mui/material";
import { useState } from "react";

interface TaskDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  form: CreateTaskDto;
  setForm: React.Dispatch<React.SetStateAction<CreateTaskDto>>;
  isEditing?: boolean;
  loading: boolean;
}

export default function TaskDialog({
  open,
  onClose,
  onSave,
  form,
  setForm,
  isEditing = false,
  loading = false,
}: TaskDialogProps) {
  const [clicked, setClicked] = useState(false);

  const handleSave = async () => {
    if (clicked) return;
    setClicked(true);
    try {
      await onSave();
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
      <DialogTitle sx={{ fontWeight: 600 }}>
        {isEditing ? "Editar Tarefa" : "Nova Tarefa"}
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={4} my={2}>
          <TextField
            label="Nome da Tarefa"
            fullWidth
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />

          <TextField
            label="Prioridade"
            select
            fullWidth
            value={form.priority}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                priority: e.target.value as TaskPriority,
              }))
            }
          >
            <MenuItem value="HIGH">Alta</MenuItem>
            <MenuItem value="MEDIUM">Média</MenuItem>
            <MenuItem value="LOW">Baixa</MenuItem>
          </TextField>
        </Stack>
      </DialogContent>

      <DialogActions
        sx={{
          py: 2.5,
          px: 2,
        }}
      >
        <Button disabled={loading || clicked} onClick={onClose} sx={{ mr: 1 }}>
          Cancelar
        </Button>
        <Button
          disabled={loading || clicked}
          variant="contained"
          onClick={handleSave}
        >
          {loading ? <CircularProgress size={22} color="inherit" /> : "Salvar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
