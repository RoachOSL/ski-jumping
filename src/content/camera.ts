export type CameraView = {
  distance: number
  height: number
  lookAhead: number
  lookHeight: number
  fieldOfView: number
}

export type CameraViewName = 'inrun' | 'flight' | 'beforeLanding' | 'landing'

export type CameraSettings = Record<CameraViewName, CameraView> & {
  smoothing: number
}

export const CAMERA_SETTINGS: CameraSettings = {
  inrun: {
    distance: 4.2,
    height: 1.5,
    lookAhead: 14,
    lookHeight: 0.4,
    fieldOfView: 55,
  },
  flight: {
    distance: 7,
    height: 2.8,
    lookAhead: 14,
    lookHeight: -1.6,
    fieldOfView: 62,
  },
  beforeLanding: {
    distance: 5.5,
    height: 2.4,
    lookAhead: 12,
    lookHeight: -0.8,
    fieldOfView: 60,
  },
  landing: {
    distance: 6.5,
    height: 2.3,
    lookAhead: 12,
    lookHeight: 0.5,
    fieldOfView: 58,
  },
  smoothing: 3,
}

export const LANDING_IS_NEAR = {
  metresFromTakeOff: { from: 30, to: 60 },
  metresAboveSnow: { from: 7, to: 2 },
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
