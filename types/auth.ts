export type RoleType = "ADMIN" | "BASIC_USER";

export interface AuthUserDto {
  id: number;
  name: string;
  email: string;
  roles: RoleType[];
}

export interface AuthDto {
  accessToken: string;
  user: AuthUserDto;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}
