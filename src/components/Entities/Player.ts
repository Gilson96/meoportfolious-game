import type { ItemTypes } from "../dataTypes"

export const WALK_DIRECTIONS = ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"]

const createWalkAnimations = (scene: Phaser.Scene, textureKey: string) => {
  const frameNames = scene.textures.get(textureKey).getFrameNames()
  WALK_DIRECTIONS.forEach((direction) => {
    const key = `${textureKey}_${direction}_walk`
    if (scene.anims.exists(key)) return
    const frames = frameNames
      .filter((name) => name.startsWith(`${direction}_frame_`))
      .sort()
      .map((frame) => ({ key: textureKey, frame }))
    if (frames.length) scene.anims.create({ key, frames, frameRate: 8, repeat: -1 })
  })
}

export default class Player extends Phaser.Physics.Matter.Sprite {
  inputKeys: Record<"up" | "down" | "left" | "right", Phaser.Input.Keyboard.Key>
  playerCollider: MatterJS.BodyType
  facing = "south"
  protected speed = 2.5

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene.matter.world, x, y, texture, "south_frame_000")
    scene.add.existing(this)
    createWalkAnimations(scene, texture)

    this.playerCollider = scene.matter.bodies.circle(x, y, 12, { label: "playerCollider" })
    this.setExistingBody(scene.matter.body.create({ parts: [this.playerCollider], frictionAir: 0.35 }))
    this.setFixedRotation()

    const { W, S, A, D } = Phaser.Input.Keyboard.KeyCodes
    this.inputKeys = scene.input.keyboard!.addKeys({ up: W, down: S, left: A, right: D }) as Player["inputKeys"]
  }

  static preload(scene: Phaser.Scene) {
    const item: ItemTypes = scene.registry.get("equippedItem")
    scene.load.atlas(item.sprite_key, item.textureURL, item.atlasURL)
  }

  update() {
    const { left, right, up, down } = this.inputKeys
    this.move(new Phaser.Math.Vector2(Number(right.isDown) - Number(left.isDown), Number(down.isDown) - Number(up.isDown)))
  }

  // Everything that makes a character walk: velocity, depth, facing and the walk cycle. The
  // keyboard drives it for the player and Pet drives it toward the player.
  protected move(direction: Phaser.Math.Vector2) {
    const velocity = direction.clone().normalize().scale(this.speed)
    this.setVelocity(velocity.x, velocity.y)
    this.setDepth(this.y)

    if (direction.lengthSq() > 0) {
      this.facing = this.pickFacing(Math.atan2(velocity.y, velocity.x))
      this.playWalk()
    } else {
      this.anims.stop()
      this.setFrame(`${this.facing}_frame_000`)
    }
  }

  protected pickFacing(angle: number) {
    return WALK_DIRECTIONS[(Math.round(angle / (Math.PI / 4)) + 8) % 8]
  }

  private playWalk() {
    const key = `${this.texture.key}_${this.facing}_walk`
    const animation = this.scene.anims.get(key)
    if (!animation || (this.anims.isPlaying && this.anims.currentAnim?.key === key)) return
    // keep the same point in the cycle when the facing changes, so turning doesn't restart it
    const frame = this.anims.isPlaying && this.anims.currentFrame ? this.anims.currentFrame.index - 1 : 0
    this.anims.play({ key, startFrame: Math.min(frame, animation.frames.length - 1) })
  }
}
