import { createWalkAnimations, directionFromAngle } from './Player'

export default class Pet extends Phaser.GameObjects.Sprite {
    textureKey: string;
    facing = 'south';

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
        super(scene, x, y, texture)
        this.textureKey = texture
        this.setFrame(this.idleFrame())
        scene.add.existing(this)
        createWalkAnimations(scene, texture)
    }

    // Pets with walk-cycle art name their frames `<direction>_frame_000`. Pets that only ship one
    // still per direction (like the golden retriever) name them `<direction>`.
    idleFrame() {
        const frames = this.texture
        return frames.has(`${this.facing}_frame_000`) ? `${this.facing}_frame_000` : this.facing
    }

    follow(target: Phaser.GameObjects.Components.Transform) {
        const distance = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y)
        if (distance > 40) {
            const angle = Phaser.Math.Angle.Between(this.x, this.y, target.x, target.y)
            this.x += Math.cos(angle) * 2.3
            this.y += Math.sin(angle) * 2.3
            this.facing = directionFromAngle(angle)
            const walkKey = `${this.textureKey}_${this.facing}_walk`
            const walkAnimation = this.scene.anims.get(walkKey)
            if (walkAnimation && walkAnimation.frames.length > 1) {
                this.anims.play(walkKey, true)
            } else {
                // No walk cycle (at most one frame per direction): face the direction of travel and bob up and down instead.
                this.anims.stop()
                this.setFrame(this.idleFrame())
                this.setOrigin(0.5, 0.5 + Math.sin(this.scene.time.now / 60) * 0.06)
            }
        } else {
            this.anims.stop()
            this.setFrame(this.idleFrame())
            this.setOrigin(0.5, 0.5)
        }
        this.setDepth(this.y)
    }
}
