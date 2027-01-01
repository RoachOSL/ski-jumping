import { useTranslation } from 'react-i18next'
import type { PathPoint } from '@/simulation/jump/explainJump.ts'
import { heightAtDistance } from './jumpProfile.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'

type HeightTableProps = {
  path: PathPoint[]
  bestPath: PathPoint[]
  longestDistance: number
}

const ROW_STEP = 20

export function HeightTable({
  path,
  bestPath,
  longestDistance,
}: HeightTableProps) {
  const { t, i18n } = useTranslation()
  const heightFormat = createOneDecimalFormat(i18n.language)
  const heightText = (flight: PathPoint[], distance: number) => {
    const height = heightAtDistance(flight, distance)
    return height === null
      ? t('graph.landed')
      : t('result.length', { metres: heightFormat.format(height) })
  }

  return (
    <div className="sr-only">
      <table>
        <caption>{t('graph.heights')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('graph.distance')}</th>
            <th scope="col">{t('graph.yours')}</th>
            <th scope="col">{t('graph.best')}</th>
          </tr>
        </thead>
        <tbody>
          {rowDistances(longestDistance).map((distance) => (
            <tr key={distance}>
              <th scope="row">{t('result.length', { metres: distance })}</th>
              <td>{heightText(path, distance)}</td>
              <td>{heightText(bestPath, distance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function rowDistances(longestDistance: number): number[] {
  const rowCount = Math.floor(longestDistance / ROW_STEP)
  return Array.from({ length: rowCount }, (_, row) => (row + 1) * ROW_STEP)
}
