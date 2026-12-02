// What the diary in my_house shows. Edit this file to change the "About me" page.
// Taken from wheretoknowaboutme.netlify.app (the link my_house had before it had an interior).

export type AboutMeTypes = {
  name: string
  role: string
  tagline: string
  about: string[]
  stats: { value: string, label: string }[]
  skills: { name: string, level: number }[] // level: 0 to 100
  experience: { period: string, title: string, place: string, summary: string }[]
  projects: { name: string, kind: string, url?: string }[]
  // a link to the CV file; the download button only shows when this is set
  cvUrl: string | null
}

export const aboutMe: AboutMeTypes = {
  name: 'Alex Carter',
  role: 'Frontend Developer',
  tagline: 'I build modern, responsive and user-friendly web experiences. Passionate about clean code, beautiful design and turning ideas into real products.',
  about: [
    "I'm a frontend developer with a passion for building beautiful and functional websites.",
    'I enjoy solving problems, learning new technologies and creating smooth user experiences that make an impact.',
  ],
  stats: [
    { value: '2+', label: 'Years' },
    { value: '20+', label: 'Projects' },
    { value: '100%', label: 'Dedication' },
  ],
  skills: [
    { name: 'React.js', level: 95 },
    { name: 'JavaScript', level: 92 },
    { name: 'Tailwind CSS', level: 90 },
    { name: 'Next.js', level: 87 },
    { name: 'TypeScript', level: 85 },
    { name: 'Git & GitHub', level: 80 },
  ],
  // shown as a timeline on the page once it has entries
  experience: [],
  projects: [
    { name: 'TaskFlow', kind: 'Productivity App UI' },
    { name: 'Nexora', kind: 'Admin Dashboard' },
    { name: 'TravelEase', kind: 'Travel Website' },
    { name: 'FitLife', kind: 'Fitness App' },
  ],
  // the site's /cv.pdf link is a 404 at the moment
  cvUrl: null,
}
