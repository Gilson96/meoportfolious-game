import { memo } from "react"

// Hidden up to tablet size: phones and tablets use the joystick.
export const ControlsHint = memo(function ControlsHint() {
  return (
    <p className="pointer-events-none fixed bottom-4 left-1/2 z-40 hidden -translate-x-1/2 rounded-md border-[3px] border-[#2b1a10] bg-[#c48a55]/85 px-3 py-1 font-pixel text-base text-[#2b1a10] shadow-[inset_0_0_0_2px_#e0aa72,0_3px_0_#2b1a10] select-none lg:block">
      WASD to move · E to enter
    </p>
  )
})
