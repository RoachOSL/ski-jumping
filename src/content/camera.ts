export type CameraView = {
  distance: number
  height: number
  lookAhead: number
  lookHeight: number
  fieldOfView: number
}

export type CameraViewName = 'inrun' | 'flight' | 'landing'

export type CameraSettings = Record<CameraViewName, CameraView> & {
  smoothing: number
}

export const CAMERA_SETTINGS: CameraSettings = {
  inrun: {
    distance: 5,
    height: 1.7,
    lookAhead: 14,
    lookHeight: 0.4,
    fieldOfView: 55,
  },
  flight: {
    distance: 7.5,
    height: 3,
    lookAhead: 14,
    lookHeight: -1.5,
    fieldOfView: 62,
  },
  landing: {
    distance: 8,
    height: 2.6,
    lookAhead: 12,
    lookHeight: 0.5,
    fieldOfView: 58,
  },
  smoothing: 3,
}

export function changeCameraView(
  view: CameraViewName,
  field: keyof CameraView,
  value: number,
) {
  CAMERA_SETTINGS[view][field] = value
}

export function changeCameraSmoothing(value: number) {
  CAMERA_SETTINGS.smoothing = value
}
