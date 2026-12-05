type PromptMeta = { scale: number; durations: number[]; keys: Record<string, string> }

// what the world atlas says about its prompts (World/world_atlas.json "prompts")
export const promptMeta = (scene: Phaser.Scene): PromptMeta => (scene.textures.get("world").customData as { prompts: PromptMeta }).prompts

// "[ O ] Read the board" hint from the world atlas (Source/prompts.json in meoportfolious-assets):
// its keycap presses down and up, and it pops in/out instead of just toggling visibility.
export default class KeyPrompt extends Phaser.GameObjects.Sprite {
  private shown = false
  private size: number

  constructor(scene: Phaser.Scene, id: string) {
    const key = `prompt-${id}`
    super(scene, 0, 0, "world", `${key}-0`)
    scene.add.existing(this)
    const { scale, durations } = promptMeta(scene)
    this.size = scale
    if (!scene.anims.exists(key))
      scene.anims.create({
        key,
        frames: durations.map((duration, i) => ({ key: "world", frame: `${key}-${i}`, duration })),
        frameRate: 1000,
        repeat: -1,
      })
    this.play(key).setAlpha(0).setScale(scale * 0.8).setVisible(false)
  }

  // (x, y) is the point just under the thing the tail points up at
  showAt(x: number, y: number) {
    this.place(x, y)
    this.setShown(true)
  }

  // for prompts that stay in one place: set it once, then toggle
  place(x: number, y: number) {
    return this.setPosition(x, y + 12)
  }

  setShown(visible: boolean) {
    if (visible === this.shown) return
    this.shown = visible
    this.scene.tweens.killTweensOf(this)
    if (visible) this.setVisible(true)
    this.scene.tweens.add({
      targets: this,
      alpha: visible ? 1 : 0,
      scale: this.size * (visible ? 1 : 0.8),
      duration: visible ? 160 : 120,
      ease: visible ? "Back.easeOut" : "Linear",
      onComplete: () => this.setVisible(this.shown),
    })
  }

  hide() {
    this.setShown(false)
  }
}
