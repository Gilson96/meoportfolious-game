import { Download } from "lucide-react"
import { HousePanel } from "./HousePanel"
import { aboutMe } from "./aboutMe"

const sectionTitle =
  "font-pixel text-lg font-medium uppercase tracking-wide text-[#7a4a2a]"

export function AboutPanel({ onClose }: { onClose: () => void }) {
  const {
    name,
    role,
    tagline,
    about,
    stats,
    skills,
    experience,
    projects,
    cvUrl,
  } = aboutMe

  return (
    <HousePanel title="My diary" onClose={onClose} size="lg">
      <article className="flex flex-col gap-7 p-5 sm:p-7">
        <header className="flex flex-col gap-2">
          <p className="font-pixel text-sm font-bold text-[#7a4a2a] uppercase">
            Hi, I'm
          </p>
          <h3 className="font-pixel text-3xl leading-none font-medium sm:text-4xl">
            {name}
          </h3>
          <p className="font-pixel text-lg">{role}</p>
          <p className="max-w-prose text-sm leading-relaxed">{tagline}</p>
        </header>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>About me</h4>
          {about.map((paragraph) => (
            <p key={paragraph} className="max-w-prose text-sm leading-relaxed">
              {paragraph}
            </p>
          ))}
          <dl className="grid grid-cols-3 gap-2">
            {stats.map(({ value, label }) => (
              <div
                key={label}
                className="flex flex-col items-center rounded border-2 border-[#2b1a10] bg-[#fff8e8] px-2 py-3"
              >
                <dt className="order-2 text-xs uppercase">{label}</dt>
                <dd className="order-1 font-pixel text-2xl font-medium tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>Skills</h4>
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {skills.map(({ name: skill, level }) => (
              <li key={skill} className="flex flex-col gap-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{skill}</span>
                  <span className="tabular-nums">{level}%</span>
                </div>
                <div
                  className="flex gap-0.5 rounded-sm border-2 border-[#2b1a10] bg-[#e2c99a] p-0.5"
                  aria-hidden
                >
                  {Array.from({ length: 10 }, (_, i) => (
                    <span
                      key={i}
                      className={`h-2.5 flex-1 ${i < Math.round(level / 10) ? "bg-[#4a8a57]" : "bg-transparent"}`}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {experience.length > 0 && (
          <section className="flex flex-col gap-3">
            <h4 className={sectionTitle}>Experience</h4>
            <ol className="flex flex-col gap-4 border-l-2 border-[#7a4a2a] pl-4">
              {experience.map(({ period, title, place, summary }) => (
                <li
                  key={`${period}-${title}`}
                  className="flex flex-col gap-0.5"
                >
                  <span className="text-xs text-[#7a4a2a] uppercase">
                    {period}
                  </span>
                  <span className="font-medium">
                    {title} · {place}
                  </span>
                  <p className="text-sm leading-relaxed">{summary}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="flex flex-col gap-3">
          <h4 className={sectionTitle}>Projects</h4>
          <ul className="grid gap-2 sm:grid-cols-2">
            {projects.map(({ name: project, kind, url }) => (
              <li
                key={project}
                className="rounded border-2 border-[#2b1a10] bg-[#fff8e8] px-3 py-2"
              >
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium underline underline-offset-2"
                  >
                    {project}
                  </a>
                ) : (
                  <span className="font-medium">{project}</span>
                )}
                <p className="text-xs text-[#6b5040]">{kind}</p>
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
            <p className="text-sm">
              My CV is on its way. Until then, the desk by the door is the
              quickest way to reach me.
            </p>
          )}
        </section>

        <p className="border-t-2 border-dashed border-[#c9ab7f] pt-4 text-center text-sm">
          Want to work together? Leave me a note at the{" "}
          <strong>Contact me</strong> desk by the door.
        </p>
      </article>
    </HousePanel>
  )
}

export default AboutPanel
