import Player, { WALK_DIRECTIONS } from './Player'

const START_DISTANCE = 44
const STOP_DISTANCE = 40
const FACING_MARGIN = 0.25

export default class Pet extends Player {
    private moving = false

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
        super(scene, x, y, texture)
        this.speed = 2.3
        this.setCollidesWith(0)
    }

    setVisible(value: boolean) {
        super.setVisible(value)
        if (this.body && !value) this.setVelocity(0, 0)
        return this
    }

    protected pickFacing(angle: number) {
        const center = WALK_DIRECTIONS.indexOf(this.facing) * (Math.PI / 4)
        const off = Math.abs(Phaser.Math.Angle.Wrap(angle - center))
        return off > Math.PI / 8 + FACING_MARGIN ? super.pickFacing(angle) : this.facing
    }

    follow(target: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.Depth) {
        const distance = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y)
        this.moving = this.moving ? distance > STOP_DISTANCE : distance > START_DISTANCE
        const direction = new Phaser.Math.Vector2(target.x - this.x, target.y - this.y)
        this.move(this.moving ? direction.normalize() : direction.reset())
        this.setDepth(target.depth - 1)
    }
}
