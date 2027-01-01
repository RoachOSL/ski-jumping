import { Color } from 'three'

const BRIGHTNESS_SHARE = { red: 0.2126, green: 0.7152, blue: 0.0722 }
const SCREEN_GLARE = 0.05

export const SMALLEST_READABLE_CONTRAST = 3

export function contrastBetween(color: number, otherColor: number): number {
  const brightness = brightnessOf(color)
  const otherBrightness = brightnessOf(otherColor)
  const lighter = Math.max(brightness, otherBrightness)
  const darker = Math.min(brightness, otherBrightness)
  return (lighter + SCREEN_GLARE) / (darker + SCREEN_GLARE)
}

function brightnessOf(color: number): number {
  const { r, g, b } = new Color(color)
  const { red, green, blue } = BRIGHTNESS_SHARE
  return r * red + g * green + b * blue
}
