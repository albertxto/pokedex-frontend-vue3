export interface User {
  email: string
  id: string
  isEmailVerified: boolean
  name: string
  role: string
}

export type CurrentUser = Pick<User, 'email' | 'id' | 'name' | 'role'>

export interface Tokens {
  access: { token: string }
  refresh: { token: string }
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  tokens?: Tokens
  user?: User
}

export interface RegisterPayload extends LoginPayload {
  name: string
}

export interface RegisterResponse {
  user?: User
}

export interface AddUserPayload extends RegisterPayload {
  role: string
}

export interface ChangePasswordPayload {
  id: string
  password: string
}

export type EditUserPayload = Pick<User, 'email' | 'id' | 'name'>

export interface CountResponse {
  totalResults?: number
}

export interface PaginatedResponse<T> {
  results: T[]
}

export interface JwtPayload {
  email: string
  name: string
  role: string
  sub: string
}
