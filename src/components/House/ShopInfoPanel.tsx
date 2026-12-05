import { HousePanel } from "./HousePanel"
import { SkillIcon } from "./SkillIcon"
import { shopInfo } from "./shopInfo"

const sectionTitle =
  "font-pixel text-lg font-medium uppercase tracking-wide text-[#7a4a2a]"

export function ShopInfoPanel({
  shopKey,
  onClose,
}: {
  shopKey: string
  onClose: () => void
}) {
  const info = shopInfo[shopKey]
  if (!info) return null
  const { title, tagline, pitch, why, built, skills } = info

  return (
    <HousePanel title={title} onClose={onClose}>
      <article className="flex flex-col gap-5 p-5">
        <header className="flex flex-col gap-1">
          <p className="font-pixel text-sm font-bold text-[#7a4a2a] uppercase">
            {tagline}
          </p>
          <p className="text-sm leading-relaxed">{pitch}</p>
        </header>

        {why && (
          <section className="flex flex-col gap-2">
            <h4 className={sectionTitle}>Why I built it</h4>
            <p className="text-sm leading-relaxed">{why}</p>
          </section>
        )}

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
            <h4 className={sectionTitle}>Skills shown</h4>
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
      </article>
    </HousePanel>
  )
}

export default ShopInfoPanel
