import type { ShopLayoutTypes, ShopTypes } from "../dataTypes"

// A shop's art comes from its backend textureURL (meoportfolious-assets/Shop), drawn at scale 1 so
// its pixels sit on the player's grid. Its extras come from World/layout.json.
export default class Shop extends Phaser.Physics.Matter.Sprite {
  // where the art is centred, which is not where the body is for a door collider
  anchor: { x: number; y: number }

  constructor(scene: Phaser.Scene, data: ShopTypes, { offsetY = 0, door, wings }: ShopLayoutTypes) {
    const x = data.position.x
    const y = data.position.y + offsetY
    super(scene.matter.world, x, y, data.sprite_key, undefined, { isStatic: true })
    this.anchor = { x, y }
    scene.add.existing(this)

    if (!door) {
      this.setDepth(this.getBottomCenter().y)
      return
    }
    // only the door is solid: the sprite is drawn at its body, so the origin moves the art back over (x, y)
    this.setExistingBody(scene.matter.bodies.circle(x + door.x, y + door.y, door.radius, { isStatic: true }))
    this.setOrigin(0.5 + door.x / this.width, 0.5 + door.y / this.height)
    // below every y-sorted object, so the player and the stairs' visitors stay on top
    this.setDepth(1)
    wings?.forEach((wing) =>
      scene.matter.add.rectangle(x + wing.x + wing.width / 2, y + wing.y + wing.height / 2, wing.width, wing.height, { isStatic: true })
    )
  }

  static preload(scene: Phaser.Scene) {
    const shops: ShopTypes[] = scene.registry.get("shops")
    shops.forEach((shop) => scene.load.atlas(shop.sprite_key, shop.textureURL, shop.atlasURL))
  }
}
