import type { ShopInfoPanelPropsTypes } from "../dataTypes"
import { useQuery } from "@tanstack/react-query"
import { DoorOpen } from "lucide-react"
import { memo, useEffect } from "react"
import { shopInfoQuery } from "../Hooks/useGetQueries"
import { HousePanel, PanelStatus } from "./HousePanel"
import { SkillIcon } from "./SkillIcon"

const sectionTitle =
  "font-pixel text-lg font-medium uppercase tracking-wide text-[#7a4a2a]"

export const ShopInfoPanel = memo(function ShopInfoPanel({
  shopKey,
  onClose,
  onEnter,
}: ShopInfoPanelPropsTypes) {
  const { data: shopInfo, isError } = useQuery(shopInfoQuery)
  const info = shopInfo?.[shopKey]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat) return
      if ((e.target as HTMLElement | null)?.closest("button, a")) return
      onEnter(shopKey)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onEnter, shopKey])

  if (!info)
    return (
      <HousePanel title="Info" onClose={onClose}>
        <PanelStatus failed={isError || !!shopInfo} />
      </HousePanel>
    )
  const { title, tagline, pitch, built, skills } = info

  return (
    <HousePanel title={title} onClose={onClose}>
      <article className="flex flex-col gap-5 p-5">
        <header className="flex flex-col gap-1">
          <p className="font-pixel text-sm font-bold text-[#7a4a2a] uppercase">
            {tagline}
          </p>
          <p className="text-sm leading-relaxed">{pitch}</p>
        </header>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>
            Built with
          </h4>
          <ul className="flex flex-wrap gap-3">
            {built.map(({ name, icon }) => (
              <li key={name} title={name} aria-label={name}>
                <SkillIcon
                  icon={icon}
                  className="size-14 bg-[#2b1a10] shadow-[0_3px_0_#a8693c]"
                />
              </li>
            ))}
          </ul>
        </section>

        {skills && (
          <section className="flex flex-col gap-3">
            <ul className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded border-2 border-[#2b1a10] bg-[#fff8e8] px-2 py-1 text-sm font-medium"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        <button
          type="button"
          onClick={() => onEnter(shopKey)}
          className="inline-flex w-max items-center gap-2 rounded border-2 border-[#2b1a10] bg-[#4a8a57] px-4 py-2 font-pixel text-sm font-bold text-[#f6e7c8] uppercase shadow-[0_3px_0_#2b1a10] hover:bg-[#559863] focus-visible:ring-2 focus-visible:ring-[#f6c445] focus-visible:outline-none active:translate-y-px"
        >
          <DoorOpen className="size-4" strokeWidth={2.5} /> Enter {title}
        </button>
      </article>
    </HousePanel>
  )
})
