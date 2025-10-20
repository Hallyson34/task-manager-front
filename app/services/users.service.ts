import { api } from "@/lib/axios";
import { UserDto } from "@/types/users";

export async function getUsers(): Promise<UserDto[]> {
  const { data } = await api.get("/user");
  return data;
}
