export type User = {
  id: string
  email: string
  display_name: string
  avatar_url: string | null
}

export type UserInput = {
  display_name?: string
  avatar_url?: string | null
}

export type PasswordInput = {
  current_password: string
  new_password: string
}
