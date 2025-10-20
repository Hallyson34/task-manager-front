"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Paper,
  Typography,
  Stack,
  TextField,
  Box,
  Button,
  Link,
  CircularProgress,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { VisibilityOff, Visibility } from "@mui/icons-material";
import ForgetPasswordDialog from "./components/Dialogs/ForgetPasswordDialog";
import { enqueueSnackbar } from "notistack";
import { LoginDto, AuthDto } from "@/types/auth";
import { loginUser } from "./services/auth.service";
import Cookies from "js-cookie";

export default function Login() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [openForgetDialog, setOpenForgetDialog] = useState(false);
  const [form, setForm] = useState<LoginDto>({ email: "", password: "" });

  const handleTogglePassword = () => setShowPassword((prev) => !prev);

  const handleChangeForm = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result: AuthDto = await loginUser(form);

      Cookies.set("accessToken", result.accessToken, { expires: 1 });
      Cookies.set("roles", JSON.stringify(result.user.roles), { expires: 1 });

      enqueueSnackbar(`Bem-vindo de volta, ${result.user.name}!`, {
        variant: "success",
      });

      router.push("/tasks");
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
          Acessar Conta
        </Typography>

        <Stack component="form" spacing={3} onSubmit={handleSubmit}>
          <TextField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChangeForm}
            fullWidth
            required
          />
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
                    <IconButton onClick={handleTogglePassword} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Box display="flex" justifyContent="flex-end">
            <Link
              onClick={() => setOpenForgetDialog(true)}
              underline="hover"
              color="primary"
              sx={{ cursor: "pointer" }}
            >
              Esqueceu a senha?
            </Link>
          </Box>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            sx={{ textTransform: "uppercase", fontWeight: 500 }}
            fullWidth
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={26} color="inherit" />
            ) : (
              "Entrar"
            )}
          </Button>
        </Stack>

        <Typography
          variant="body2"
          color="text.secondary"
          align="center"
          mt={3}
        >
          Não tem uma conta ainda?{" "}
          <Link href="/create-user" underline="hover" color="primary">
            Cadastre-se
          </Link>
        </Typography>
      </Paper>

      <ForgetPasswordDialog
        open={openForgetDialog}
        onClose={() => setOpenForgetDialog(false)}
      />
    </Box>
  );
}
