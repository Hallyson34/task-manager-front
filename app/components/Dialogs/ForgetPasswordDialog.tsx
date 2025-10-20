"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Stack,
  Box,
} from "@mui/material";
import MailOutlineIcon from "@mui/icons-material/MailOutline";

interface ForgetPasswordDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ForgetPasswordDialog({
  open,
  onClose,
}: ForgetPasswordDialogProps) {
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
            p: 2,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          textAlign: "center",
          fontWeight: 700,
          fontSize: "1.25rem",
          pb: 1,
        }}
      >
        Esqueceu sua senha?
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: "divider", pt: 3, pb: 2 }}>
        <Stack spacing={3} alignItems="center" textAlign="center">
          <Box
            sx={{
              bgcolor: "primary.main",
              color: "white",
              borderRadius: "50%",
              width: 60,
              height: 60,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 1,
            }}
          >
            <MailOutlineIcon fontSize="large" />
          </Box>

          <Typography
            variant="body1"
            color="text.primary"
            sx={{ lineHeight: 1.6 }}
          >
            Para redefinir sua senha, envie um e-mail para:
          </Typography>

          <Typography
            variant="subtitle1"
            color="white"
            fontWeight={700}
            sx={{
              bgcolor: "primary.light",
              px: 1.5,
              py: 0.6,
              borderRadius: 2,
              fontSize: "0.95rem",
              userSelect: "all",
            }}
          >
            hallysonnobres@gmail.com
          </Typography>

          <Box sx={{ textAlign: "left", width: "100%", mt: 1 }}>
            <Typography
              variant="body2"
              color="text.primary"
              sx={{ mb: 1, fontWeight: 500 }}
            >
              Inclua as seguintes informações:
            </Typography>
            <Stack component="ul" spacing={0.5} sx={{ pl: 3, m: 0 }}>
              <Typography component="li" variant="body2">
                Nome completo
              </Typography>
              <Typography component="li" variant="body2">
                E-mail cadastrado no sistema
              </Typography>
              <Typography component="li" variant="body2">
                Telefone para contato
              </Typography>
            </Stack>
          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1.5, fontSize: "0.9rem", lineHeight: 1.6 }}
          >
            Assim que recebermos seu e-mail, nossa equipe entrará em contato o
            mais breve possível para ajudar você a recuperar o acesso à sua
            conta.
          </Typography>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ py: 2.5, px: 2 }}>
        <Button
          variant="contained"
          fullWidth
          onClick={onClose}
          sx={{
            fontWeight: 600,
            textTransform: "none",
            py: 1.2,
          }}
        >
          Entendido
        </Button>
      </DialogActions>
    </Dialog>
  );
}
