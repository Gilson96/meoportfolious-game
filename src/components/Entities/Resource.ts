import type { AnimationTypes, ResourceTypes } from "../dataTypes"

// A map decoration from World/layout.json (trees, flowers, the lake, the fisherman...): a plain
// sprite from the world atlas (its pivot is the frame's pivot), plus a static body when it is
// solid. Ground decor has no body at all.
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

// creates (once) an animation over world atlas frames `${name}-<index>`
export function addAnimation(scene: Phaser.Scene, name: string, indexes: number[], frameRate: number, loop: boolean) {
  if (!scene.anims.exists(name))
    scene.anims.create({
      key: name,
      frames: indexes.map((i) => ({ key: "world", frame: `${name}-${i}` })),
      frameRate,
      repeat: loop ? -1 : 0,
    })
}

// A looping animation just plays. The others play once, then rest on the first frame for a random
// while, and repeat: keeps the scene calm and stops neighbours from moving in lockstep.
function animate(sprite: Phaser.GameObjects.Sprite, frame: string, { frames, frameRate, loop = false, rest: [min, max] = [0, 0], glow }: AnimationTypes) {
  addAnimation(sprite.scene, frame, [...Array(frames).keys()], frameRate, loop)
  if (glow) addGlow(sprite)
  if (loop) {
    sprite.play(frame)
    return
  }

  const { time } = sprite.scene
  const rest = () => {
    sprite.setFrame(`${frame}-0`)
    time.delayedCall(Phaser.Math.Between(min, max), () => sprite.active && sprite.play(frame))
  }
  sprite.on(Phaser.Animations.Events.ANIMATION_COMPLETE, rest)
  rest()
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
