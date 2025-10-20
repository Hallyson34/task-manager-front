export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";

export interface TaskDto {
  id: number;
  name: string;
  priority: TaskPriority;
  finished: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTaskDto {
  name: string;
  priority: TaskPriority;
  finished?: boolean;
}

export interface UpdateTaskDto {
  name?: string;
  priority?: TaskPriority;
  finished?: boolean;
}
