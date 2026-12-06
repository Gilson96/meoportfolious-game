export const moreAboutMe = [
  "I'm based in Liverpool and work as a software engineer at Clearer.io (Reviews.io), building and fixing features across React, Node.js and Laravel in an Agile team. That covers everything from review widgets to REST APIs and shop integrations, always with careful testing before anything ships.",
  "I came into the industry through the Northcoders bootcamp and a lot of building on my own. This game is my way of showing what I can do: I wanted a portfolio people could explore instead of scroll.",
]

export const aboutTheGame = [
  "The world is drawn by Phaser 3, a WebGL game engine, and everything around it is React. Phaser owns the town, the shops, the characters and the collisions (using Matter physics). React owns everything you read and click, like this panel, and the two talk through game events, so a panel opens the moment you walk up to a building.",
  "To keep pixel art sharp at any screen size, I wrote a small custom shader that smooths texture edges as the camera zooms, and the canvas resizes with the window. Furniture and characters are sorted by their position, so you walk behind a table and in front of a chair.",
  "The art was made with PixelLab and packed into texture atlases, and the game loads behind a progress screen. Town layouts and speech lines live in JSON files rather than in the code, so changing the world is mostly editing data.",
  "State is kept with Zustand and server data with TanStack Query. You can play with the keyboard or the on-screen joystick, so it works on a phone too. It's written in TypeScript, styled with Tailwind CSS and shadcn/ui, built with Vite and hosted on Cloudflare Pages.",
]
