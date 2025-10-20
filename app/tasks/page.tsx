"use client";

import { CreateTaskDto, TaskDto } from "@/types/tasks";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import {
  Backdrop,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { enqueueSnackbar } from "notistack";
import { useEffect, useMemo, useState } from "react";
import DeleteDialog from "../components/Dialogs/DeleteDialog";
import TaskDialog from "../components/Dialogs/TaskDialog";
import Header from "../components/Header";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "../services/tasks.service";

export default function Tasks() {
  const theme = useTheme();
  const router = useRouter();

  const [tasks, setTasks] = useState<TaskDto[]>([]);
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  const [search, setSearch] = useState("");
  const [openTaskDialog, setOpenTaskDialog] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);
  const [editingTask, setEditingTask] = useState<TaskDto | null>(null);
  const [form, setForm] = useState<CreateTaskDto>({
    name: "",
    priority: "MEDIUM",
    finished: false,
  });
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    setLoading(true);
    getTasks()
      .then(setTasks)
      .finally(() => setLoading(false));
  }, [router]);

  const toggleComplete = async (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    setLoading(true);
    try {
      const updated = await updateTask(id, { finished: !task.finished });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (
    _: React.MouseEvent<HTMLElement>,
    newFilter: "all" | "completed" | "pending"
  ) => {
    if (newFilter) setFilter(newFilter);
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch = t.name
        .toLowerCase()
        .includes(search.toLowerCase().trim());
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "completed"
            ? t.finished
            : !t.finished;
      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  const handleChangePage = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => setPage(newPage);

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedTasks = filteredTasks.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleDeleteClick = (id: number) => {
    setTaskToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (taskToDelete === null) return;
    setLoading(true);

    try {
      await deleteTask(taskToDelete);
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete));
      enqueueSnackbar("Tarefa excluída com sucesso.", { variant: "success" });
    } finally {
      setDeleteDialogOpen(false);
      setLoading(false);
    }
  };

  const handleEdit = (task: TaskDto) => {
    setEditingTask(task);
    setForm({
      name: task.name,
      priority: task.priority,
      finished: task.finished,
    });
    setOpenTaskDialog(true);
  };

  const handleAdd = () => {
    setEditingTask(null);
    setForm({ name: "", priority: "MEDIUM", finished: false });
    setOpenTaskDialog(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      enqueueSnackbar("Informe um nome para a tarefa.", {
        variant: "warning",
      });
      return;
    }

    setLoading(true);
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, form);
        setTasks((prev) =>
          prev.map((t) => (t.id === editingTask.id ? updated : t))
        );
        enqueueSnackbar("Tarefa atualizada com sucesso.", {
          variant: "success",
        });
      } else {
        const created = await createTask({ ...form, finished: false });
        setTasks((prev) => [...prev, created]);
        enqueueSnackbar("Tarefa criada com sucesso.", { variant: "success" });
      }
      setOpenTaskDialog(false);
    } finally {
      setLoading(false);
    }
  };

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
        title="Task Manager"
        search={search}
        setSearch={setSearch}
        placeholder="Buscar tarefa..."
      />

      <Container maxWidth="lg" sx={{ flex: 1, py: { xs: 4, sm: 6 } }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent={{ xs: "flex-start", md: "space-between" }}
          alignItems={{ xs: "stretch", md: "center" }}
          spacing={2}
          mb={4}
          width="100%"
        >
          <Typography
            variant="h5"
            sx={{ fontWeight: 600, color: theme.palette.primary.main }}
          >
            Suas Tarefas
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "stretch", sm: "center" },
              gap: 2,
              width: { xs: "100%", md: "auto" },
            }}
          >
            <ToggleButtonGroup
              color="primary"
              exclusive
              value={filter}
              onChange={handleFilterChange}
              sx={{
                bgcolor: "white",
                borderRadius: 3,
                boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                width: { xs: "100%", sm: "auto" },
              }}
            >
              <ToggleButton value="all" sx={{ flex: 1 }}>
                Todas
              </ToggleButton>
              <ToggleButton value="completed" sx={{ flex: 1 }}>
                Completas
              </ToggleButton>
              <ToggleButton value="pending" sx={{ flex: 1 }}>
                Pendentes
              </ToggleButton>
            </ToggleButtonGroup>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAdd}
              fullWidth
              sx={{
                fontWeight: 600,
                fontSize: { xs: "1rem", sm: "1.05rem" },
                borderRadius: 3,
                px: { xs: 2.5, sm: 3 },
                py: { xs: 1.2, sm: 1.4 },
                textTransform: "none",
                boxShadow: "0 3px 6px rgba(0,0,0,0.1)",
                width: { xs: "100%", sm: "auto" },
              }}
            >
              Nova Tarefa
            </Button>
          </Box>
        </Stack>

        <TableContainer
          component={Paper}
          elevation={10}
          sx={{
            borderRadius: 3,
            boxShadow: "0 3px 8px rgba(0,0,0,0.05)",
            overflowX: "auto",
            marginTop: "40px",
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: theme.palette.primary.main }}>
                <TableCell />
                <TableCell>
                  <b className="text-white">Tarefa</b>
                </TableCell>
                <TableCell>
                  <b className="text-white">Prioridade</b>
                </TableCell>
                <TableCell align="center">
                  <b className="text-white">Ações</b>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedTasks.length > 0 ? (
                paginatedTasks.map((task) => (
                  <TableRow
                    key={task.id}
                    hover
                    sx={{
                      bgcolor: task.finished ? "#f8f8f8" : "white",
                    }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={task.finished}
                        onChange={() => toggleComplete(task.id)}
                        color="primary"
                      />
                    </TableCell>
                    <TableCell
                      sx={{
                        textDecoration: task.finished ? "line-through" : "none",
                        opacity: task.finished ? 0.6 : 1,
                      }}
                    >
                      {task.name}
                    </TableCell>
                    <TableCell>
                      <Typography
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
                    <TableCell align="center">
                      <Tooltip title="Editar">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleEdit(task)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Excluir">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(task.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    Nenhuma tarefa encontrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredTasks.length > 10 && (
          <TablePagination
            component="div"
            count={filteredTasks.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Tarefas por página:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}–${to} de ${count} tarefas`
            }
          />
        )}
      </Container>

      <TaskDialog
        open={openTaskDialog}
        onClose={() => setOpenTaskDialog(false)}
        onSave={handleSave}
        form={form}
        setForm={setForm}
        isEditing={!!editingTask}
        loading={loading}
      />

      <DeleteDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Tarefa"
        message="Tem certeza que deseja excluir esta tarefa? Essa ação não poderá ser desfeita."
        loading={loading}
      />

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
