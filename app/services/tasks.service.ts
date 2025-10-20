import { api } from "@/lib/axios";
import { TaskDto, CreateTaskDto, UpdateTaskDto } from "@/types/tasks";

const BASE_URL = "/tasks";

export async function getTasks(): Promise<TaskDto[]> {
  const { data } = await api.get<TaskDto[]>(BASE_URL);
  return data;
}

export async function createTask(task: CreateTaskDto): Promise<TaskDto> {
  const { data } = await api.post<TaskDto>(BASE_URL, task);
  return data;
}

export async function updateTask(
  id: number,
  task: UpdateTaskDto
): Promise<TaskDto> {
  const { data } = await api.patch<TaskDto>(`${BASE_URL}/${id}`, task);
  return data;
}

export async function deleteTask(id: number): Promise<void> {
  await api.delete(`${BASE_URL}/${id}`);
}
