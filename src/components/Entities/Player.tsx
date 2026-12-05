import type { ItemTypes, PlayerTypes } from "../dataTypes"

export const WALK_DIRECTIONS = [
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
  "north",
  "north-east",
]

export function directionFromAngle(angle: number) {
  return WALK_DIRECTIONS[(Math.round(angle / (Math.PI / 4)) + 8) % 8]
}

export function createWalkAnimations(scene: Phaser.Scene, textureKey: string) {
  const frameNames = scene.textures.get(textureKey).getFrameNames()
  WALK_DIRECTIONS.forEach((direction) => {
    const key = `${textureKey}_${direction}_walk`
    if (scene.anims.exists(key)) return
    const frames = frameNames
      .filter((name) => name.startsWith(`${direction}_frame_`))
      .sort()
      .map((name) => ({ key: textureKey, frame: name }))
    if (frames.length === 0) return
    scene.anims.create({ key, frames, frameRate: 8, repeat: -1 })
  })
}

// Outfit atlases that ship with the walk cycle packed in (public/player, built by
// scripts/build-outfit-atlas.mjs). The hosted ones only hold one frame per direction, so those
// outfits would stand still while moving. Matched by the hosted texture's file name.
const OUTFITS_WITH_WALK = [
  "casual_hoodie_set",
  "summer_dress_set",
  "winter_coat_set",
  "sporty_tracksuit_set",
  "formal_suit_set",
  "denim_set",
  "rain_gear_set",
  "festival_set",
]
const fileKey = (url: string) => url.split("/").pop()?.split(".")[0] ?? ""

export default class Player extends Phaser.Physics.Matter.Sprite {
  inputKeys!: Record<string, Phaser.Input.Keyboard.Key>
  playerCollider!: MatterJS.BodyType
  textureKey: string
  facing = "south"
  protected speed = 2.5

  constructor(data: PlayerTypes) {
    const { scene, x, y, texture, frame, isStatic = false, colliderRadius = 12 } = data
    super(scene.matter.world, x, y, texture, frame)
    this.textureKey = texture
    this.scene.add.existing(this)
    createWalkAnimations(scene, texture)

    // @ts-ignore
    const { Body, Bodies } = Phaser.Physics.Matter.Matter
    this.playerCollider = Bodies.circle(x, y, colliderRadius, {
      isSensor: false,
      label: "playerCollider",
    })
    const compoundBody = Body.create({
      parts: [this.playerCollider],
      frictionAir: 0.35,
    })
    this.setExistingBody(compoundBody)
    this.setFixedRotation()
    this.setStatic(isStatic)
  }

  static preload(scene: Phaser.Scene) {
    const item: ItemTypes = scene.registry.get("equippedItem")
    const key = [item.sprite_key, fileKey(item.textureURL)].find((k) => OUTFITS_WITH_WALK.includes(k))
    if (key) {
      const base = `${import.meta.env.BASE_URL}player/${key}`
      scene.load.atlas(item.sprite_key, `${base}.png`, `${base}_atlas.json`)
      return
    }
    scene.load.atlas(item.sprite_key, item.textureURL, item.atlasURL)
  }

  // keyboard direction, as a vector the length of which is 0 (standing) or 1
  protected readInput() {
    const direction = new Phaser.Math.Vector2()
    if (this.inputKeys.left.isDown) {
      direction.x = -1
    } else if (this.inputKeys.right.isDown) {
      direction.x = 1
    }
    if (this.inputKeys.up.isDown) {
      direction.y = -1
    } else if (this.inputKeys.down.isDown) {
      direction.y = 1
    }
    return direction
  }

  update() {
    this.move(this.readInput())
  }

  // Everything that makes a character walk: velocity, depth, facing and the walk cycle. The
  // keyboard drives it for the player and Pet drives it toward the player, so both move and
  // animate exactly the same way.
  protected move(direction: Phaser.Math.Vector2) {
    const isMoving = direction.lengthSq() > 0
    const velocity = direction.clone().normalize().scale(this.speed)
    this.setVelocity(velocity.x, velocity.y)
    this.setDepth(this.y)

    if (isMoving) {
      this.facing = this.pickFacing(Math.atan2(velocity.y, velocity.x))
      this.playWalk()
    } else {
      this.anims.stop()
      this.setFrame(`${this.facing}_frame_000`)
    }
  }

  protected pickFacing(angle: number) {
    return directionFromAngle(angle)
  }

  private playWalk() {
    const key = `${this.textureKey}_${this.facing}_walk`
    const animation = this.scene.anims.get(key)
    if (!animation) return
    if (this.anims.isPlaying && this.anims.currentAnim?.key === key) return
    // keep the same point in the cycle when the facing changes, so turning doesn't restart it
    const frame = this.anims.isPlaying && this.anims.currentFrame ? this.anims.currentFrame.index - 1 : 0
    this.anims.play({ key, startFrame: Math.min(frame, animation.frames.length - 1) })
  }
}
