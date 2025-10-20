import { RolesDto } from "./roles";
import { TaskDto } from "./tasks";

export interface UserDto {
  id: number;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  tasks?: TaskDto[];
  roles?: RolesDto[];
}
