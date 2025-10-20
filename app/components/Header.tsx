"use client";

import {
  AppBar,
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import Cookies from "js-cookie";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import AssignmentIcon from "@mui/icons-material/Assignment";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";

interface HeaderProps {
  title: string;
  search: string;
  setSearch: (value: string) => void;
  placeholder?: string;
}

export default function Header({
  title,
  search,
  setSearch,
  placeholder = "Buscar...",
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useTheme();

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const roles = Cookies.get("roles");
    if (roles) {
      try {
        const parsed = JSON.parse(roles);
        setIsAdmin(parsed.includes("ADMIN"));
      } catch {
        setIsAdmin(false);
      }
    }
  }, []);

  const handleLogout = () => {
    Cookies.remove("accessToken");
    Cookies.remove("roles");
    router.replace("/");
  };

  const handleTogglePage = () => {
    if (pathname?.includes("/admin")) router.push("/tasks");
    else router.push("/admin");
  };

  return (
    <AppBar
      position="sticky"
      elevation={6}
      sx={{
        bgcolor: theme.palette.primary.main,
        py: { xs: 1.5, sm: 2 },
      }}
    >
      <Toolbar disableGutters sx={{ px: { xs: 2, sm: 4 } }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr auto", sm: "1fr 2fr 1fr" },
            alignItems: "center",
            gap: { xs: 1.5, sm: 2 },
            width: "100%",
          }}
        >
          <Typography
            variant="h5"
            sx={{
              order: { xs: 1, sm: 1 },
              fontWeight: 700,
              color: "white",
              cursor: "pointer",
              "&:hover": { opacity: 0.9 },
            }}
            onClick={() => router.push("/tasks")}
          >
            {title}
          </Typography>

          <Box
            sx={{
              order: { xs: 2, sm: 3 },
              justifySelf: "end",
              display: "flex",
              alignItems: "center",
              gap: 1.2,
            }}
          >
            {isAdmin && (
              <Tooltip
                title={
                  pathname === "/admin"
                    ? "Ir para tarefas"
                    : "Ir para painel admin"
                }
                arrow
              >
                <IconButton
                  onClick={handleTogglePage}
                  sx={{
                    color: "white",
                    transition: "all 0.25s ease",
                    "&:hover": { color: "#f5f5f5", transform: "scale(1.1)" },
                  }}
                >
                  {pathname?.includes("/admin") ? (
                    <AssignmentIcon fontSize="large" />
                  ) : (
                    <AdminPanelSettingsIcon fontSize="large" />
                  )}
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title="Sair" arrow>
              <IconButton
                onClick={handleLogout}
                sx={{
                  color: "white",
                  transition: "all 0.25s ease",
                  "&:hover": { color: "#f5f5f5", transform: "scale(1.1)" },
                }}
              >
                <LogoutIcon fontSize="large" />
              </IconButton>
            </Tooltip>
          </Box>

          <TextField
            placeholder={placeholder}
            variant="outlined"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton edge="end" disabled>
                      <SearchIcon color="action" />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              order: { xs: 3, sm: 2 },
              gridColumn: { xs: "1 / -1", sm: "auto" },
              justifySelf: { xs: "stretch", sm: "center" },
              bgcolor: "white",
              borderRadius: 4,
              width: "100%",
              maxWidth: 520,
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              transition: "all 0.25s ease",
              "&:hover": {
                boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                transform: "translateY(-1px)",
              },
              "& fieldset": { border: "none" },
              "& .MuiInputBase-input": { py: 1.4, fontSize: 15 },
            }}
          />
        </Box>
      </Toolbar>
    </AppBar>
  );
}
