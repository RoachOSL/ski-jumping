export const PI = 3.141592653589793
export const DEGREE = PI / 180
export const KILOMETRES_PER_HOUR = 3.6
const TWO_PI = 2 * PI
const HALF_PI = PI / 2
const SINE_TERMS = 9

export function sine(angle: number): number {
  let reduced = angle - TWO_PI * Math.floor(angle / TWO_PI + 0.5)
  if (reduced > HALF_PI) {
    reduced = PI - reduced
  } else if (reduced < -HALF_PI) {
    reduced = -PI - reduced
  }
  const square = reduced * reduced
  let term = reduced
  let sum = reduced
  for (let index = 1; index < SINE_TERMS; index++) {
    term *= -square / (2 * index * (2 * index + 1))
    sum += term
  }
  return sum
}

export function cosine(angle: number): number {
  return sine(angle + HALF_PI)
}

export function tangent(angle: number): number {
  return sine(angle) / cosine(angle)
}

export function vectorLength(x: number, y: number): number {
  return Math.sqrt(x * x + y * y)
}

export function speedIntoSlope(
  velocityX: number,
  velocityY: number,
  slope: number,
): number {
  return (velocityX * slope - velocityY) / vectorLength(1, slope)
}

export function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

export function shareBetween(from: number, to: number, value: number): number {
  return clamp((value - from) / (to - from), 0, 1)
}

export function clamp(value: number, lowest: number, highest: number): number {
  return Math.min(highest, Math.max(lowest, value))
}
