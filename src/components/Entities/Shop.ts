import type { ShopLayoutTypes, ShopTypes } from "../dataTypes"

export default class Shop extends Phaser.Physics.Matter.Sprite {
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
    this.setExistingBody(scene.matter.bodies.circle(x + door.x, y + door.y, door.radius, { isStatic: true }))
    this.setOrigin(0.5 + door.x / this.width, 0.5 + door.y / this.height)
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
