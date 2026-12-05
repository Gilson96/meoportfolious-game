import type { SkillIconKeys } from "./skillIcons"

export type ShopInfoTypes = {
  title: string
  tagline: string
  // what it is
  pitch: string
  // why it was built (optional)
  why?: string
  built: { name: string; icon: SkillIconKeys }[]
  // short skill tags shown as text under the icons (optional)
  skills?: string[]
}

// What each guidepost says, keyed by the shop's sprite_key. Keep it short: the icons do the talking.
export const shopInfo: Record<string, ShopInfoTypes> = {
  my_house: {
    title: "My House",
    tagline: "Meet the developer",
    pitch:
      "Step inside to find out who built this world, and what I can build for you.",
    built: [
      { name: "React", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Laravel", icon: "laravel" },
      { name: "MySQL", icon: "mysql" },
      { name: "Git", icon: "git" },
    ],
  },
  clothes_shop: {
    title: "Clothes Store",
    tagline: "Where the game meets real e-commerce",
    pitch:
      "A working Shopify store inside the game. Pick an outfit, check out in a real checkout, and your character wears it right away.",
    why: "I wanted to show I can connect a game to a real payment flow and keep both in sync, not just build screens.",
    built: [
      { name: "Shopify", icon: "shopify" },
      { name: "Laravel", icon: "laravel" },
      { name: "React", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
    ],
    skills: [
      "E-commerce integration",
      "Custom Shopify theme",
      "Real-time updates",
      "API design",
    ],
  },
  pet_shop: {
    title: "Pet Shop",
    tagline: "Adopt a friend, live",
    pitch:
      "Buy a pet and it trots up beside you instantly. Live, connected experiences are my thing.",
    built: [
      { name: "Laravel", icon: "laravel" },
      { name: "PHP", icon: "php" },
      { name: "MySQL", icon: "mysql" },
      { name: "Pusher", icon: "pusher" },
      { name: "React", icon: "react" },
    ],
  },
  arcade_shop: {
    title: "Arcade",
    tagline: "Play, don't just read",
    pitch:
      "Snake, Tic-Tac-Toe and Memory, built from scratch. Little touches of play make a site unforgettable.",
    built: [
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
      { name: "HTML5", icon: "html5" },
      { name: "React", icon: "react" },
    ],
  },
}
