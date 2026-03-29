/**
 * Cores do select do formulário de carro (admin) — forma feminina onde aplica.
 */
export const CAR_FORM_COLORS = [
  "Branca",
  "Preta",
  "Prata",
  "Cinza",
  "Vermelha",
  "Azul",
  "Verde",
  "Laranja",
  "Amarela",
  "Marrom",
  "Rosa",
  "Roxa",
  "Grafite",
  "Outra",
] as const;

export type CarFormColor = (typeof CAR_FORM_COLORS)[number];
