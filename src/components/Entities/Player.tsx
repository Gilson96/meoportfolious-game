import type { ItemTypes, PlayerTypes } from "../dataTypes";

export const WALK_DIRECTIONS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']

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

export default class Player extends Phaser.Physics.Matter.Sprite {
    inputKeys!: Record<string, Phaser.Input.Keyboard.Key>;
    playerCollider!: MatterJS.BodyType;
    textureKey: string;
    facing = 'south';

    constructor(data: PlayerTypes) {
        const { scene, x, y, texture, frame, isStatic = false } = data
        super(scene.matter.world, x, y, texture, frame)
        this.textureKey = texture
        this.scene.add.existing(this)
        createWalkAnimations(scene, texture)

        // @ts-ignore
        const { Body, Bodies } = Phaser.Physics.Matter.Matter
        this.playerCollider = Bodies.circle(x, y, 12, { isSensor: false, label: 'playerCollider' })
        const compoundBody = Body.create({
            parts: [this.playerCollider],
            frictionAir: 0.35
        })
        this.setExistingBody(compoundBody)
        this.setFixedRotation()
        this.setStatic(isStatic)
    }

    static preload(scene: Phaser.Scene) {
        const item: ItemTypes = scene.registry.get('equippedItem')
        scene.load.atlas(item.sprite_key, item.textureURL, item.atlasURL)
    }

    update() {

        const speed = 2.5
        let playerVelocity = new Phaser.Math.Vector2();

        if (this.inputKeys.left.isDown) {
            playerVelocity.x = -1
        } else if (this.inputKeys.right.isDown) {
            playerVelocity.x = 1
        }
        if (this.inputKeys.up.isDown) {
            playerVelocity.y = -1
        } else if (this.inputKeys.down.isDown) {
            playerVelocity.y = 1
        }

        const isMoving = playerVelocity.lengthSq() > 0
        playerVelocity.normalize();
        playerVelocity.scale(speed)
        this.setVelocity(playerVelocity.x, playerVelocity.y)
        // sort against resources by where the collider is, the same point they sort by
        this.setDepth(this.y)

        if (isMoving) {
            this.facing = directionFromAngle(Math.atan2(playerVelocity.y, playerVelocity.x))
            this.anims.play(`${this.textureKey}_${this.facing}_walk`, true)
        } else {
            this.anims.stop()
            this.setFrame(`${this.facing}_frame_000`)
        }
    }
}
