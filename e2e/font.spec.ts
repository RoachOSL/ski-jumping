import { expect, test } from './gameTest.ts'

const FONT_FOLDER = '/fonts/barlow-condensed'

test('the game loads its own font', async ({ page }) => {
  const fontAnswer = page.waitForResponse(`**${FONT_FOLDER}/*.ttf`)
  await page.goto('/')
  expect((await fontAnswer).headers()['content-type']).toContain('font')
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.fonts].some((font) => font.status === 'loaded'),
      ),
    )
    .toBe(true)
})

test('the licence of the font is shipped with the game', async ({
  request,
}) => {
  const licence = await request.get(`${FONT_FOLDER}/OFL.txt`)
  expect(await licence.text()).toContain('SIL OPEN FONT LICENSE Version 1.1')
})
