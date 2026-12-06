import { memo, useEffect, useRef, useState } from "react"
import type { PointerEvent } from "react"
import { setJoystickDirection } from "../Hooks/joystick"

const RADIUS = 44
const DEAD_ZONE = 0.25

export const VirtualJoystick = memo(function VirtualJoystick() {
  const baseRef = useRef<HTMLDivElement>(null)
  const pointerId = useRef<number | null>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  useEffect(() => () => setJoystickDirection(0, 0), [])

  const steer = (event: PointerEvent<HTMLDivElement>) => {
    const base = baseRef.current
    if (!base || event.pointerId !== pointerId.current) return
    const rect = base.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    const distance = Math.hypot(dx, dy)
    const clamped = Math.min(distance, RADIUS)
    const x = distance ? (dx / distance) * clamped : 0
    const y = distance ? (dy / distance) * clamped : 0
    setKnob({ x, y })
    if (clamped / RADIUS < DEAD_ZONE) setJoystickDirection(0, 0)
    else setJoystickDirection(x / RADIUS, y / RADIUS)
  }

  const start = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== null) return
    pointerId.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    steer(event)
  }

  const release = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== pointerId.current) return
    pointerId.current = null
    setKnob({ x: 0, y: 0 })
    setJoystickDirection(0, 0)
  }

  return (
    <div
      ref={baseRef}
      aria-hidden="true"
      onPointerDown={start}
      onPointerMove={steer}
      onPointerUp={release}
      onPointerCancel={release}
      className="fixed bottom-6 left-6 z-40 grid size-32 touch-none place-items-center rounded-full border-[3px] border-[#2b1a10] bg-[#c48a55]/60 shadow-[inset_0_0_0_2px_#e0aa72,0_3px_0_#2b1a10] select-none"
    >
      <div
        className="size-14 rounded-full border-[3px] border-[#2b1a10] bg-[#e0aa72] shadow-[0_3px_0_#2b1a10]"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  )
})
