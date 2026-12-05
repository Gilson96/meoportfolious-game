import Player, { WALK_DIRECTIONS } from './Player'

const PET_SCALE = 0.7

// the pet starts walking once the player is this far away, and stops when it is this close
const START_DISTANCE = 44
const STOP_DISTANCE = 40
// the facing only changes once the heading is this far (radians) past the edge of its sector,
// so a pet trailing the player along a sector boundary doesn't flip direction every frame
const FACING_MARGIN = 0.25

// A pet is a Player that nobody steers: same body, walk cycle and movement code (but no collisions), with
// follow() standing in for the keyboard.
export default class Pet extends Player {
    private moving = false

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
        super({ scene, x, y, texture, frame: 'south_frame_000' })
        // a little slower than the player so it trails behind
        this.speed = 2.3
        // pets read bigger than the player, so shrink the sprite (and its collider with it)
        this.setScale(PET_SCALE)
        // after setScale: scaling a body recomputes its mass
        // no collider: the pet collides with nothing (player, walls, furniture, shop zones). It still
        // moves by velocity, like the player, so it keeps pace at any frame rate
        this.setCollidesWith(0)
    }

    // a hidden pet (left at home while the player is outside) just stops moving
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
        // always drawn just behind the player, whichever of them is further down the screen
        this.setDepth(target.depth - 1)
    }
}
