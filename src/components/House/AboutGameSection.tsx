import { Smartphone } from "lucide-react"
import type { AboutMeTypes } from "../dataTypes"
import { asset } from "../MainScene/sceneUtils"

type AboutGameSectionPropsTypes = {
  data: AboutMeTypes["about_the_game"]
  sectionTitle: string
}

const tileClass =
  "aspect-square w-full rounded-lg border-2 border-[#2b1a10] bg-[#fff8e8] object-cover"

export function AboutGameSection({
  data,
  sectionTitle,
}: AboutGameSectionPropsTypes) {
  const { intro, sections, outro } = data

  return (
    <section className="flex flex-col gap-4">
      <h4 className={sectionTitle}>About the game</h4>
      <p className="max-w-prose text-sm leading-relaxed">{intro}</p>

      {sections.map(({ title, items }) => (
        <div key={title} className="flex flex-col gap-2">
          <h5 className="font-pixel text-base font-bold text-[#7a4a2a]">
            {title}
          </h5>
          <ul className="flex gap-3 overflow-x-auto pb-2">
            {items.map(({ name, description, url, icon }) => {
              const content = (
                <>
                  <img
                    src={asset(`UI/about-game/${icon}.png`)}
                    alt=""
                    className={tileClass}
                  />
                  <span className="text-sm font-bold">{name}</span>
                  <span className="text-xs leading-snug">{description}</span>
                </>
              )
              return (
                <li key={name} className="w-36 shrink-0">
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full flex-col gap-2 focus-visible:ring-2 focus-visible:ring-[#f6c445] focus-visible:outline-none"
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="flex h-full flex-col gap-2">{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}

      {outro && (
        <p className="flex max-w-prose items-center gap-3 rounded border-2 border-[#2b1a10] bg-[#fff8e8] p-3 text-sm leading-relaxed font-medium shadow-[0_3px_0_#2b1a10]">
          <Smartphone
            className="size-6 shrink-0 text-[#4a8a57]"
            strokeWidth={2.5}
            aria-hidden
          />
          {outro}
        </p>
      )}
    </section>
  )
}
