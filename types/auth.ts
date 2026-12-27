import type { User } from '@/types/users'

export type LoginInput = {
  email: string
  password: string
}

export type RegisterInput = LoginInput & {
  display_name: string
}

export type Tokens = {
  access_token: string
  refresh_token: string
}

export type Session = Tokens & {
  user: User
}
