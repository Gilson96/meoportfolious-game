import Player, { WALK_DIRECTIONS } from './Player'

const PET_SCALE = 0.7
// before scaling: the body ends up PET_COLLIDER_RADIUS * PET_SCALE (~20px) wide, so the player keeps clear of the pet
const PET_COLLIDER_RADIUS = 28

// the pet starts walking once the player is this far away, and stops when it is this close
const START_DISTANCE = 44
const STOP_DISTANCE = 40
// the facing only changes once the heading is this far (radians) past the edge of its sector,
// so a pet trailing the player along a sector boundary doesn't flip direction every frame
const FACING_MARGIN = 0.25

// A pet is a Player that nobody steers: same body, collider, walk cycle and movement code, with
// follow() standing in for the keyboard.
export default class Pet extends Player {
    private moving = false

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
        super({ scene, x, y, texture, frame: 'south_frame_000', colliderRadius: PET_COLLIDER_RADIUS })
        // a little slower than the player so it trails behind
        this.speed = 2.3
        // pets read bigger than the player, so shrink the sprite (and its collider with it)
        this.setScale(PET_SCALE)
        // after setScale: scaling a body recomputes its mass
        // very heavy: the player can't push or slide the pet, but it still moves by velocity (like
        // the player, so it keeps pace at any frame rate) and is stopped by walls and furniture
        this.setMass(100_000)
    }

    // a hidden pet (left at home while the player is outside) must not block anything
    setVisible(value: boolean) {
        super.setVisible(value)
        if (this.body) {
            this.setSensor(!value)
            if (!value) this.setVelocity(0, 0)
        }
        return this
    }

    protected pickFacing(angle: number) {
        const center = WALK_DIRECTIONS.indexOf(this.facing) * (Math.PI / 4)
        const off = Math.abs(Phaser.Math.Angle.Wrap(angle - center))
        return off > Math.PI / 8 + FACING_MARGIN ? super.pickFacing(angle) : this.facing
    }

    follow(target: Phaser.GameObjects.Components.Transform) {
        const distance = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y)
        this.moving = this.moving ? distance > STOP_DISTANCE : distance > START_DISTANCE
        const direction = new Phaser.Math.Vector2(target.x - this.x, target.y - this.y)
        this.move(this.moving ? direction.normalize() : direction.reset())
    }
}
