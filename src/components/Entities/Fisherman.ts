const MAN = 'fisherman'
const BOAT = 'fisherman-boat'

// Decorative old man fishing from a little boat. Built from plain game objects (no physics
// body, no input), so the player can't bump into it or interact with it. The man is the same
// PixelLab style as the player, the sheet is generated in art-work/animations/fisherman-boat.
// rod tip per animation frame, in the man's 88x88 frame (found from the sheet's leftmost pixel)
const ROD_TIPS: [number, number][] = [[15, 26], [15, 27], [15, 26], [12, 27], [12, 29], [12, 30], [12, 30], [13, 30], [15, 28]]
const MAN_POS = { x: -2, y: -18 }
// where the bobber floats, in container coordinates
const BOBBER = { x: -64, y: 12 }

export default class Fisherman extends Phaser.GameObjects.Container {
    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y)
        scene.add.existing(this)
        // sit just above the lake (its depth is its y)
        this.setDepth(y + 1)

        const boat = scene.add.image(0, 0, BOAT)
        // man's sprite sits a little above the boat centre so his stool lands in the hull
        const man = scene.add.sprite(MAN_POS.x, MAN_POS.y, MAN, 0)
        const line = scene.add.graphics()
        const bobber = scene.add.graphics()
        bobber.fillStyle(0xffffff, 1).fillCircle(0, 0, 2)
        bobber.fillStyle(0xd83a2e, 1).fillCircle(0, -1, 1.5)
        bobber.setPosition(BOBBER.x, BOBBER.y)
        this.add([boat, line, bobber, man])

        // thin line from the rod tip to the bobber, with a little slack
        const drawLine = (frame: number) => {
            const [tx, ty] = ROD_TIPS[frame] ?? ROD_TIPS[0]
            const x1 = MAN_POS.x + tx - 44
            const y1 = MAN_POS.y + ty - 44
            const curve = new Phaser.Curves.QuadraticBezier(
                new Phaser.Math.Vector2(x1, y1),
                new Phaser.Math.Vector2((x1 + BOBBER.x) / 2 - 2, (y1 + BOBBER.y) / 2 + 8),
                new Phaser.Math.Vector2(BOBBER.x, BOBBER.y - 1)
            )
            line.clear()
            line.lineStyle(1, 0xf2f2f2, 0.9)
            curve.draw(line, 24)
        }
        drawLine(0)
        man.on(Phaser.Animations.Events.ANIMATION_UPDATE, (_a: unknown, f: Phaser.Animations.AnimationFrame) =>
            drawLine(Number(f.textureFrame)))

        scene.tweens.add({ targets: bobber, y: BOBBER.y + 1.5, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

        if (!scene.anims.exists(MAN)) {
            scene.anims.create({
                key: MAN,
                frames: scene.anims.generateFrameNumbers(MAN, { start: 0, end: 8 }),
                frameRate: 4,
                repeat: -1
            })
        }
        man.play(MAN)

        // boat rocks gently on the water
        scene.tweens.add({
            targets: this,
            y: y + 2,
            angle: { from: -0.8, to: 0.8 },
            duration: 2400,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        })
    }

    static preload(scene: Phaser.Scene) {
        const base = import.meta.env.BASE_URL
        scene.load.image(BOAT, `${base}animations/fisherman-boat.png`)
        scene.load.spritesheet(MAN, `${base}animations/fisherman.png`, { frameWidth: 88, frameHeight: 88 })
    }
}
