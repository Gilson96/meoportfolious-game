import type Player from "../Entities/Player"

export const asset = (path: string) => `${import.meta.env.VITE_ASSETS_URL}/${path}?v=${__BUILD_ID__}`
export const UI_DEPTH = 100_000
export const FADE_MS = 250

export const addInfoBadge = (scene: Phaser.Scene, x: number, y: number, depth: number) => {
  const badge = scene.add.image(x, y, "world", "info-badge").setDepth(depth)
  scene.tweens.add({ targets: badge, y: y - 5, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" })
}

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

type UiMeta = { scale: number; promptKeys: Record<string, string> }
export const uiMeta = (scene: Phaser.Scene) => (scene.textures.get("world").customData as { ui: UiMeta }).ui

export const addPrompt = (scene: Phaser.Scene, id: string, x = 0, y = 0) => {
  const name = `prompt-${id}`
  return scene.add.sprite(x, y, "world", `${name}-0`).setName(name).setScale(uiMeta(scene).scale).setDepth(UI_DEPTH).setVisible(false)
}

export const setPromptShown = (prompt: Phaser.GameObjects.Sprite | null | undefined, shown: boolean) => {
  if (!prompt || prompt.visible === shown) return
  prompt.setVisible(shown)
  if (shown) prompt.play(`${prompt.name}-in`).chain(prompt.name)
}
