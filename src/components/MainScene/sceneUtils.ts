import type Player from "../Entities/Player"
import { addAnimation } from "../Entities/Resource"

// every texture, atlas and layout comes from meoportfolious-assets. GitHub Pages lets browsers
// cache a file for 10 minutes, so each build asks for its own copy: a fresh deploy never meets a
// stale atlas or layout from before an assets change.
export const asset = (path: string) => `${import.meta.env.VITE_ASSETS_URL}/${path}?v=${__BUILD_ID__}`
export const UI_DEPTH = 100_000
export const FADE_MS = 250

// a bobbing "i" over something the player can read
export const addInfoBadge = (scene: Phaser.Scene, x: number, y: number, depth: number) => {
  const badge = scene.add.image(x, y, "world", "info-badge").setDepth(depth)
  scene.tweens.add({ targets: badge, y: y - 5, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" })
}

// stops the player and hands the keyboard to the page (panels, checkout, loading screen)
export const setFrozen = (scene: Phaser.Scene, player: Player, frozen: boolean) => {
  const keyboard = scene.input.keyboard!
  if (frozen) {
    keyboard.resetKeys()
    keyboard.disableGlobalCapture()
    player.setVelocity(0, 0)
  } else {
    keyboard.enableGlobalCapture()
  }
  keyboard.enabled = !frozen
}

export const addStaticRect = (scene: Phaser.Scene, { x, y, width, height }: { x: number; y: number; width: number; height: number }, isSensor = false) =>
  scene.matter.add.rectangle(x + width / 2, y + height / 2, width, height, { isStatic: true, isSensor })

type PromptMeta = {
  scale: number
  sequence: number[]
  frameRate: number
  popIn: { frames: number; frameRate: number }
  keys: Record<string, string>
}

// what the world atlas says about its key prompts (Source/prompts.json in meoportfolious-assets)
export const promptMeta = (scene: Phaser.Scene) => (scene.textures.get("world").customData as { prompts: PromptMeta }).prompts

// "[ O ] Read the board": a sprite from the world atlas, placed right under what it points at
export const addPrompt = (scene: Phaser.Scene, id: string, x = 0, y = 0) => {
  const name = `prompt-${id}`
  const { scale, sequence, frameRate, popIn } = promptMeta(scene)
  addAnimation(scene, name, sequence, frameRate, true)
  addAnimation(scene, `${name}-in`, [...Array(popIn.frames).keys()], popIn.frameRate, false)
  return scene.add.sprite(x, y, "world", `${name}-0`).setName(name).setScale(scale).setDepth(UI_DEPTH).setVisible(false)
}

// pops the prompt in (then its keycap keeps pressing), or hides it
export const setPromptShown = (prompt: Phaser.GameObjects.Sprite | null | undefined, shown: boolean) => {
  if (!prompt || prompt.visible === shown) return
  prompt.setVisible(shown)
  if (shown) prompt.play(`${prompt.name}-in`).chain(prompt.name)
}
