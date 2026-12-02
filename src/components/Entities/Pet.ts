import { createWalkAnimations, directionFromAngle } from './Player'

export default class Pet extends Phaser.GameObjects.Sprite {
    textureKey: string;
    facing = 'south';

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
        super(scene, x, y, texture, 'south_frame_000')
        this.textureKey = texture
        scene.add.existing(this)
        createWalkAnimations(scene, texture)
    }

    follow(target: Phaser.GameObjects.Components.Transform) {
        const distance = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y)
        if (distance > 40) {
            const angle = Phaser.Math.Angle.Between(this.x, this.y, target.x, target.y)
            this.x += Math.cos(angle) * 2.3
            this.y += Math.sin(angle) * 2.3
            this.facing = directionFromAngle(angle)
            this.anims.play(`${this.textureKey}_${this.facing}_walk`, true)
        } else {
            this.anims.stop()
            this.setFrame(`${this.facing}_frame_000`)
        }
        this.setDepth(this.y)
    }
}
