import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

type HousePanelProps = {
  title: string
  onClose: () => void
  children: ReactNode
  // the panel's width; the about page is wider than the form
  size?: 'md' | 'lg'
}

// A wooden board over the game, the same look as the loading panel, with a parchment
// page inside. Esc, the X and a click outside all close it.
export function HousePanel({ title, onClose, children, size = 'md' }: HousePanelProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18171c]/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className={`flex max-h-[calc(100svh-2rem)] w-full ${size === 'lg' ? 'max-w-2xl' : 'max-w-md'} animate-pop-in flex-col rounded-lg border-4 border-[#2b1a10] bg-[#7a4a2a] p-3 shadow-[inset_0_0_0_3px_#a8693c,0_6px_0_#2b1a10] motion-reduce:animate-none sm:p-4`}
      >
        <header className="flex items-center justify-between gap-3 px-1 pb-3">
          {/* the pixel font closes its C at bold weight; medium keeps "Contact" readable */}
          <h2 className="pixel-title text-xl font-medium! sm:text-2xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 shrink-0 place-items-center rounded border-2 border-[#2b1a10] bg-[#a8693c] text-[#f6e7c8] shadow-[0_2px_0_#2b1a10] hover:bg-[#b97a48] focus-visible:ring-2 focus-visible:ring-[#f6c445] focus-visible:outline-none active:translate-y-px"
          >
            <X className="size-4" strokeWidth={3} />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto rounded border-2 border-[#2b1a10] bg-[#f3e2c0] text-[#3a2416] shadow-[inset_0_0_0_2px_#e2c99a]">
          {children}
        </div>
      </section>
    </div>
  )
}

export default HousePanel
