const KEY = 'fisherman'

// Decorative old man fishing on the lake's dock. Plain sprite: no physics body and
// no input, so the player walks past it and can't interact with it.
export default class Fisherman extends Phaser.GameObjects.Sprite {
    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, KEY, 0)
        scene.add.existing(this)
        // draw just above the lake (depth = its y) so he sits on top of the dock
        this.setDepth(y + 1)

        if (!scene.anims.exists(KEY)) {
            scene.anims.create({
                key: KEY,
                frames: scene.anims.generateFrameNumbers(KEY, { start: 0, end: 8 }),
                frameRate: 4,
                repeat: -1
            })
        }
        this.play(KEY)
    }

    static preload(scene: Phaser.Scene) {
        scene.load.spritesheet(KEY, `${import.meta.env.BASE_URL}animations/fisherman.png`, { frameWidth: 64, frameHeight: 64 })
    }
}
