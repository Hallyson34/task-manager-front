"use client";

import type { RegisterDto } from "@/types/auth";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useSnackbar } from "notistack";
import { useState } from "react";
import { registerUser } from "../services/auth.service";

export default function CreateUser() {
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<RegisterDto>({
    name: "",
    email: "",
    password: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChangeForm = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validations = {
    length: form.password.length >= 6,
    number: /\d/.test(form.password),
    letter: /[A-Za-z]/.test(form.password),
    special: /[!@#$%^&*()_\-+=.,;:/?<>[\]{}|~`]/.test(form.password),
  };

  const allValid = Object.values(validations).every(Boolean);
  const passwordsMatch =
    form.password.length > 0 && confirmPassword === form.password;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!allValid) {
      enqueueSnackbar("A senha deve atender a todos os requisitos listados.", {
        variant: "warning",
      });
      return;
    }

    if (!passwordsMatch) {
      enqueueSnackbar("As senhas não coincidem.", { variant: "warning" });
      return;
    }

    setLoading(true);
    try {
      await registerUser(form);
      enqueueSnackbar("Conta criada com sucesso! Faça o login.", {
        variant: "success",
      });
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100vh",
        bgcolor: "primary.main",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: "100%",
          maxWidth: 420,
          p: { xs: 4, md: 6 },
          borderRadius: 3,
        }}
      >
        <Typography
          variant="h5"
          align="center"
          fontWeight="600"
          color="primary"
          mb={4}
        >
          Criar Conta
        </Typography>

        <Stack component="form" spacing={3} onSubmit={handleSubmit}>
          <TextField
            label="Nome Completo"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChangeForm}
            fullWidth
            required
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChangeForm}
            fullWidth
            required
          />
          <Stack spacing={1}>
            {/* Campo Senha */}
            <TextField
              label="Senha"
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChangeForm}
              fullWidth
              required
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword((p) => !p)}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            {/* Lista de validações */}
            {form.password.length > 0 && (
              <Stack spacing={0.4} mt={1}>
                <PasswordRequirement
                  label="Possuir no mínimo 6 caracteres"
                  valid={validations.length}
                />
                <PasswordRequirement
                  label="Possuir pelo menos um número"
                  valid={validations.number}
                />
                <PasswordRequirement
                  label="Possuir pelo menos uma letra"
                  valid={validations.letter}
                />
                <PasswordRequirement
                  label="Possuir pelo menos um caractere especial (. - / , etc)"
                  valid={validations.special}
                />
              </Stack>
            )}
          </Stack>

          {/* Campo Confirmar Senha */}
          <TextField
            label="Confirmar Senha"
            type={showConfirm ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            fullWidth
            required
            error={confirmPassword.length > 0 && !passwordsMatch}
            helperText={
              confirmPassword.length > 0 && !passwordsMatch
                ? "As senhas não coincidem."
                : " "
            }
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowConfirm((p) => !p)}>
                      {showConfirm ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            disabled={loading}
            sx={{ textTransform: "uppercase", fontWeight: 600 }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : "Criar"}
          </Button>
        </Stack>

        <Typography
          variant="body2"
          color="text.secondary"
          align="center"
          mt={3}
        >
          Já possui uma conta?{" "}
          <Link href="/" underline="hover" color="primary">
            Faça o login
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}

function PasswordRequirement({
  label,
  valid,
}: {
  label: string;
  valid: boolean;
}) {
  return (
    <Stack direction="row" alignItems="center" spacing={1}>
      {valid ? (
        <CheckCircleIcon sx={{ color: "success.main", fontSize: 18 }} />
      ) : (
        <CancelIcon sx={{ color: "error.main", fontSize: 18 }} />
      )}
      <Typography
        variant="caption"
        sx={{
          color: valid ? "success.main" : "error.main",
          transition: "color 0.2s ease",
        }}
      >
        {label}
      </Typography>
    </Stack>
  );
}
