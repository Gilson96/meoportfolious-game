import type { AboutPanelPropsTypes } from "../dataTypes"
import { useQuery } from "@tanstack/react-query"
import { Download } from "lucide-react"
import { memo } from "react"
import { asset } from "../MainScene/sceneUtils"
import { aboutMeQuery } from "../Hooks/useGetQueries"
import { HousePanel, PanelStatus } from "./HousePanel"
import { aboutTheGame, moreAboutMe } from "./aboutContent"
import { SkillIcon } from "./SkillIcon"

const CV_PATH = "Documents/Gilson_de_Almeida_CV.pdf"

const sectionTitle =
  "font-pixel text-lg font-medium uppercase tracking-wide text-[#7a4a2a]"

export const AboutPanel = memo(function AboutPanel({ onClose }: AboutPanelPropsTypes) {
  const { data: aboutMe, isError } = useQuery(aboutMeQuery)
  if (!aboutMe)
    return (
      <HousePanel title="About Me" onClose={onClose}>
        <PanelStatus failed={isError} />
      </HousePanel>
    )
  const { name, role, about, skills } = aboutMe
  const cvUrl = aboutMe.cv_url ?? asset(CV_PATH)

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
          {[...about, ...moreAboutMe].map((paragraph) => (
            <p key={paragraph} className="max-w-prose text-sm leading-relaxed">
              {paragraph}
            </p>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>About the game</h4>
          {aboutTheGame.map((paragraph) => (
            <p key={paragraph} className="max-w-prose text-sm leading-relaxed">
              {paragraph}
            </p>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>Skills</h4>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
            {skills.map(({ name: skill, icon }) => (
              <li
                key={skill}
                className="flex min-w-0 items-center gap-2 rounded border-2 border-[#2b1a10] bg-[#fff8e8] p-2 sm:gap-3"
              >
                <SkillIcon icon={icon} className="size-8 sm:size-10" />
                <span className="min-w-0 text-sm font-medium break-words">{skill}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>CV</h4>
          <a
            href={cvUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-max items-center gap-2 rounded border-2 border-[#2b1a10] bg-[#4a8a57] px-4 py-2 font-pixel text-sm font-bold text-[#f6e7c8] uppercase shadow-[0_3px_0_#2b1a10] hover:bg-[#559863] focus-visible:ring-2 focus-visible:ring-[#f6c445] focus-visible:outline-none"
          >
            <Download className="size-4" strokeWidth={2.5} /> Download CV
          </a>
        </section>
      </article>
    </HousePanel>
  )
})
