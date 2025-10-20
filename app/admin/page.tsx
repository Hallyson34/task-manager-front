"use client";

import { TaskDto } from "@/types/tasks";
import { UserDto } from "@/types/users";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import {
  Backdrop,
  Box,
  CircularProgress,
  Collapse,
  Container,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import { useEffect, useState } from "react";
import Header from "../components/Header";
import { getUsers } from "../services/users.service";
import React from "react";

export default function AdminPage() {
  const theme = useTheme();

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<UserDto[]>([]);
  const [openUserId, setOpenUserId] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    getUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase().trim())
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f9fafc",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Header
        title="Admin Panel"
        search={search}
        setSearch={setSearch}
        placeholder="Buscar usuário..."
      />

      <Container maxWidth="lg" sx={{ py: 6, flex: 1 }}>
        <Typography
          variant="h5"
          sx={{ fontWeight: 600, color: theme.palette.primary.main, mb: 3 }}
        >
          Usuários e Tarefas
        </Typography>

        <TableContainer
          component={Paper}
          elevation={6}
          sx={{
            borderRadius: 3,
            boxShadow: "0 3px 8px rgba(0,0,0,0.05)",
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: theme.palette.primary.main }}>
                <TableCell />
                <TableCell>
                  <b className="text-white">Usuário</b>
                </TableCell>
                <TableCell>
                  <b className="text-white">E-mail</b>
                </TableCell>
                <TableCell>
                  <b className="text-white">Qtd. Tarefas</b>
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <React.Fragment key={user.id}>
                    <TableRow>
                      <TableCell>
                        <IconButton
                          onClick={() =>
                            setOpenUserId(
                              openUserId === user.id ? null : user.id
                            )
                          }
                        >
                          {openUserId === user.id ? (
                            <KeyboardArrowUpIcon />
                          ) : (
                            <KeyboardArrowDownIcon />
                          )}
                        </IconButton>
                      </TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.tasks?.length || 0}</TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell
                        style={{ paddingBottom: 0, paddingTop: 0 }}
                        colSpan={4}
                      >
                        <Collapse
                          in={openUserId === user.id}
                          timeout="auto"
                          unmountOnExit
                        >
                          <Box sx={{ margin: 2 }}>
                            <Typography
                              variant="subtitle1"
                              sx={{
                                fontWeight: 600,
                                mb: 1,
                                color: theme.palette.primary.main,
                              }}
                            >
                              Tarefas de {user.name}
                            </Typography>

                            <Table size="small">
                              <TableHead>
                                <TableRow
                                  sx={{ bgcolor: theme.palette.primary.main }}
                                >
                                  <TableCell>
                                    <b className="text-white">Nome</b>
                                  </TableCell>
                                  <TableCell>
                                    <b className="text-white">Prioridade</b>
                                  </TableCell>
                                  <TableCell>
                                    <b className="text-white">Finalizada</b>
                                  </TableCell>
                                </TableRow>
                              </TableHead>

                              <TableBody>
                                {user.tasks && user.tasks.length > 0 ? (
                                  user.tasks.map((task: TaskDto) => (
                                    <TableRow
                                      key={task.id}
                                      hover
                                      sx={{
                                        bgcolor: task.finished
                                          ? "#f8f8f8"
                                          : "white",
                                      }}
                                    >
                                      <TableCell> {task.name}</TableCell>
                                      <TableCell>
                                        <Typography
                                          fontSize={"0.95rem"}
                                          color={
                                            task.priority === "HIGH"
                                              ? theme.palette.error.main
                                              : task.priority === "MEDIUM"
                                                ? theme.palette.warning.main
                                                : theme.palette.success.main
                                          }
                                          fontWeight={600}
                                        >
                                          {task.priority === "HIGH"
                                            ? "Alta"
                                            : task.priority === "MEDIUM"
                                              ? "Média"
                                              : "Baixa"}
                                        </Typography>
                                      </TableCell>
                                      <TableCell>
                                        {task.finished ? "✅ Sim" : "❌ Não"}
                                      </TableCell>
                                    </TableRow>
                                  ))
                                ) : (
                                  <TableRow>
                                    <TableCell
                                      colSpan={3}
                                      align="center"
                                      sx={{ py: 2 }}
                                    >
                                      Nenhuma tarefa cadastrada.
                                    </TableCell>
                                  </TableRow>
                                )}
                              </TableBody>
                            </Table>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>

      <Backdrop
        open={loading}
        sx={{
          color: "#fff",
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </Box>
  );
}
