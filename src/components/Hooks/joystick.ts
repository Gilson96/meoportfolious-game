import type { JoystickDirectionTypes } from "../dataTypes"

export const joystickDirection: JoystickDirectionTypes = { x: 0, y: 0 }

export const setJoystickDirection = (x: number, y: number) => {
  joystickDirection.x = x
  joystickDirection.y = y
}
