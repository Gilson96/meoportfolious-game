import type { ShopTypes } from "../dataTypes"

const SHOP_SCALE = 0.9

type ShopData = {
  scene: Phaser.Scene
  x: number
  y: number
  shop: ShopTypes
  isStatic?: boolean
}

const DOOR_COLLIDERS: Record<
  ShopTypes["sprite_key"],
  { offsetX: number; offsetY: number; radius: number }
> = {
  my_house: { offsetX: 0, offsetY: 38, radius: 20 },
}

const WING_COLLIDERS: Record<ShopTypes["sprite_key"], { width: number; top: number; offsetY: number }> = {
  my_house: { width: 0.35, top: 0.20, offsetY: -30 },
}

// Shops whose art has the small baked-in info board removed (it is replaced by the bigger board
// drawn in MainScene). Same size as the originals, so the atlas json still fits.
const PATCHED_TEXTURES = ["pet_shop", "arcade_shop"]

export default class Shop extends Phaser.Physics.Matter.Sprite {
  // where the shop sprite is centred, which is not where the body is for door colliders
  anchor: { x: number; y: number }

  constructor(data: ShopData) {
    const { scene, x, y, shop, isStatic = true } = data
    super(scene.matter.world, x, y, shop.sprite_key, shop.sprite_key)
    this.anchor = { x, y }
    this.scene.add.existing(this)
    this.setScale(SHOP_SCALE)

    const door = DOOR_COLLIDERS[shop.sprite_key]
    if (door) {
      const width = this.width * SHOP_SCALE
      const height = this.height * SHOP_SCALE
      const offsetX = door.offsetX * SHOP_SCALE
      const offsetY = door.offsetY * SHOP_SCALE
      // @ts-ignore
      const { Bodies } = Phaser.Physics.Matter.Matter
      // The sprite is drawn at its body's position, so the origin moves the art back over (x, y).
      this.setExistingBody(
        Bodies.circle(x + offsetX, y + offsetY, door.radius * SHOP_SCALE, {
          label: "shopDoorCollider",
        })
      )
      this.setStatic(isStatic)
      this.setOrigin(0.5 + offsetX / width, 0.5 + offsetY / height)
      // below every y-sorted object, so the player and the stairs' visitors stay on top
      this.setDepth(1)

      const wing = WING_COLLIDERS[shop.sprite_key]
      if (wing) {
        const wingWidth = width * wing.width
        const wingHeight = height * (1 - wing.top)
        const wingY = y - height / 2 + height * wing.top + wingHeight / 2 + wing.offsetY
        ;[-1, 1].forEach((side) => {
          const wingX = x + side * (width / 2 - wingWidth / 2)
          scene.matter.add.rectangle(wingX, wingY, wingWidth, wingHeight, {
            isStatic: true,
            label: "shopWingCollider",
          })
        })
      }
      return
    }

    this.setStatic(isStatic)
    this.setDepth(this.getBottomCenter().y!)
  }

  static preload(scene: Phaser.Scene) {
    const shops: ShopTypes[] = scene.registry.get("shops")
    shops.forEach((shop) =>
      scene.load.atlas(
        shop.sprite_key,
        PATCHED_TEXTURES.includes(shop.sprite_key)
          ? `${import.meta.env.BASE_URL}shops/${shop.sprite_key}.png`
          : shop.textureURL,
        shop.atlasURL
      )
    )
  }
}
