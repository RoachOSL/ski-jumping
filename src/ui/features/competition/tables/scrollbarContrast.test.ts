import { expect, test } from 'vitest'
import {
  contrastBetween,
  SMALLEST_READABLE_CONTRAST,
} from '@/test/utils/contrast.ts'
import { backgroundNameOf, colorOf } from '@/test/utils/styleColors.ts'

test('the scrollbar of the standings stands out from its track', () => {
  const thumb = colorOf(backgroundNameOf('scrollbar-thumb'))
  const track = colorOf(backgroundNameOf('scrollbar-track'))

  expect(contrastBetween(thumb, track)).toBeGreaterThanOrEqual(
    SMALLEST_READABLE_CONTRAST,
  )
})
