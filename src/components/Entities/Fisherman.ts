// Decorative old man fishing from a little boat in the lake: his animation (boat, line and bobber
// included) is baked into the world atlas. No physics body and no input, so the player can't bump
// into it or interact with it.
export default function addFisherman(scene: Phaser.Scene, x: number, y: number) {
  const { frames, frameRate } = (scene.textures.get("world").customData as { fisherman: { frames: number; frameRate: number } }).fisherman
  if (!scene.anims.exists("fisherman"))
    scene.anims.create({
      key: "fisherman",
      frames: scene.anims.generateFrameNames("world", { prefix: "fisherman-", end: frames - 1 }),
      frameRate,
      repeat: -1,
    })
  // just above the lake (its depth is its y)
  const boat = scene.add.sprite(x, y, "world", "fisherman-0").setDepth(y + 1).play("fisherman")
  // the boat rocks gently on the water
  scene.tweens.add({ targets: boat, y: y + 2, angle: { from: -0.8, to: 0.8 }, duration: 2400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" })
}
