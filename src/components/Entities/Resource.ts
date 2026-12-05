import type { AnimationTypes, ResourceTypes } from "../dataTypes"

// A map decoration from World/layout.json: a plain sprite from the world atlas (its pivot is the
// frame's pivot), plus a static body when it is solid. Ground decor has no body at all.
export default function addResource(
  scene: Phaser.Scene,
  { frame, x, y, radius, collider, colliderOffsetY = 0, ground }: ResourceTypes,
  animation?: AnimationTypes
) {
  const sprite = scene.add.sprite(x, y, "world", animation ? `${frame}-0` : frame).setDepth(ground ? 0 : y)

  const bodyY = y - colliderOffsetY
  if (collider) scene.matter.add.rectangle(x, bodyY, collider.width, collider.height, { isStatic: true })
  else if (radius) scene.matter.add.circle(x, bodyY, radius, { isStatic: true })

  if (animation) animate(sprite, frame, animation)
}

// play once, rest on the first frame for a random while, repeat: keeps the scene calm and stops
// neighbouring resources from moving in lockstep
function animate(sprite: Phaser.GameObjects.Sprite, frame: string, { frames, frameRate, rest: [min, max], glow }: AnimationTypes) {
  const { anims, time } = sprite.scene
  if (!anims.exists(frame))
    anims.create({ key: frame, frames: anims.generateFrameNames("world", { prefix: `${frame}-`, end: frames - 1 }), frameRate })

  const rest = () => {
    sprite.setFrame(`${frame}-0`)
    time.delayedCall(Phaser.Math.Between(min, max), () => sprite.active && sprite.play(frame))
  }
  sprite.on(Phaser.Animations.Events.ANIMATION_COMPLETE, rest)
  rest()

  if (glow) addGlow(sprite)
}

// soft warm halo behind the lamp head that pulses and flickers
function addGlow(sprite: Phaser.GameObjects.Sprite) {
  const { scene } = sprite
  const glow = scene.add
    .image(sprite.x, sprite.getTopCenter().y + 10, "world", "lamp-glow")
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(sprite.depth + 1)
    .setAlpha(0.2)
  scene.tweens.add({
    targets: glow,
    alpha: { from: 0.15, to: 0.35 },
    scale: { from: 0.95, to: 1.15 },
    duration: Phaser.Math.Between(1600, 2400),
    delay: Phaser.Math.Between(0, 600),
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  })
}
