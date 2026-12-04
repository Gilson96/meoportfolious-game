import { Download } from "lucide-react"
import { HousePanel } from "./HousePanel"
import { aboutMe } from "./aboutMe"
import { skillIcons } from "./skillIcons"

const sectionTitle =
  "font-pixel text-lg font-medium uppercase tracking-wide text-[#7a4a2a]"

export function AboutPanel({ onClose }: { onClose: () => void }) {
  const { name, role, about, skills, cvUrl } = aboutMe

  return (
    <HousePanel title="About Me" onClose={onClose} size="lg">
      <article className="flex flex-col gap-7 p-5 sm:p-7">
        <header className="flex flex-col gap-2">
          <p className="font-pixel text-sm font-bold text-[#7a4a2a] uppercase">
            Hi, I'm
          </p>
          <h3 className="font-pixel text-3xl leading-none font-medium sm:text-4xl">
            {name}
          </h3>
          <p className="font-pixel text-lg">{role}</p>
        </header>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>About me</h4>
          {about.map((paragraph) => (
            <p key={paragraph} className="max-w-prose text-sm leading-relaxed">
              {paragraph}
            </p>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>Skills</h4>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {skills.map(({ name: skill, icon }) => (
              <li
                key={skill}
                className="flex items-center gap-3 rounded border-2 border-[#2b1a10] bg-[#fff8e8] p-2"
              >
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-sm border-2 border-[#2b1a10] bg-[#2b1a10]"
                  aria-hidden
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-6"
                    fill={skillIcons[icon].color}
                  >
                    <path d={skillIcons[icon].path} />
                  </svg>
                </span>
                <span className="text-sm font-medium">{skill}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>CV</h4>
          {cvUrl ? (
            <a
              href={cvUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-max items-center gap-2 rounded border-2 border-[#2b1a10] bg-[#4a8a57] px-4 py-2 font-pixel text-sm font-bold text-[#f6e7c8] uppercase shadow-[0_3px_0_#2b1a10] hover:bg-[#559863] focus-visible:ring-2 focus-visible:ring-[#f6c445] focus-visible:outline-none"
            >
              <Download className="size-4" strokeWidth={2.5} /> Download CV
            </a>
          ) : (
            <div className="flex flex-col items-start gap-2">
              {/* placeholder until the new CV exists: set cvUrl in aboutMe.ts to turn it into a link */}
              <button
                type="button"
                disabled
                className="inline-flex w-max cursor-not-allowed items-center gap-2 rounded border-2 border-[#2b1a10] bg-[#4a8a57] px-4 py-2 font-pixel text-sm font-bold text-[#f6e7c8] uppercase opacity-50 shadow-[0_3px_0_#2b1a10]"
              >
                <Download className="size-4" strokeWidth={2.5} /> Download CV
              </button>
              <p className="text-xs text-[#6b5040]">
                Coming soon. I'm putting together a fresh one.
              </p>
            </div>
          )}
        </section>
      </article>
    </HousePanel>
  )
}

export default AboutPanel
