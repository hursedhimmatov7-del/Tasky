const count = 6

// Цвет человека и проекта считается из имени, поэтому он всегда один и тот же
export function getTone(seed: string) {
  const number = [...seed].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 0) % count + 1
  return `var(--tone-${number})`
}
