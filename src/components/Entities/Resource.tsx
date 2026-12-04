import type { ResourceTypes } from "../dataTypes";

type ResourceData = {
    scene: Phaser.Scene;
    resource: ResourceTypes;
};

export default class Resource extends Phaser.Physics.Matter.Sprite {
    constructor(data: ResourceData) {
        const { scene, resource } = data
        const { frame, x, y, radius = null, colliderOffsetY = 0, collider, ground = false, scale = 1 } = resource
        super(scene.matter.world, x, y, 'resources', frame)
        this.scene.add.existing(this)
        this.setScale(scale)

        // @ts-ignore
        const { Bodies } = Phaser.Physics.Matter.Matter
        // The sprite follows its body, so a raised body is paired with a lowered origin below
        // to keep the sprite drawn where it was.
        const bodyY = y - colliderOffsetY
        const body = collider
            ? Bodies.rectangle(x, bodyY, collider.width, collider.height, { label: 'resourceCollider' })
            : Bodies.circle(x, bodyY, radius, { label: 'resourceCollider' })
        this.setExistingBody(body)
        this.setStatic(true)
        this.setSensor(ground)

        const { customPivot, pivotX, pivotY } = this.frame
        this.setOrigin(
            customPivot ? pivotX : 0.5,
            (customPivot ? pivotY : 0.5) - colliderOffsetY / (this.height * scale)
        )
        this.setDepth(ground ? 0 : y)
    }

    static preload(scene: Phaser.Scene) {
        scene.load.atlas('resources', `${import.meta.env.VITE_ASSETS_URL}/Resources/resources_packed.png`, `${import.meta.env.VITE_ASSETS_URL}/Resources/resources_atlas.json`)
    }
}
