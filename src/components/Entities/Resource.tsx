import type { ResourceTypes } from "../dataTypes";
import { animKey, resourceAnimations } from "./resourceAnimations";

const GLOW_TEXTURE = 'lamp-glow'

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

        this.startAnimation(frame)
    }

    private startAnimation(frame: string) {
        const config = resourceAnimations[frame]
        const key = animKey(frame)
        if (!config || !this.scene.textures.exists(key)) return

        const { anims } = this.scene
        if (!anims.exists(key)) {
            anims.create({
                key,
                frames: anims.generateFrameNumbers(key, { start: 0, end: config.frameCount - 1 }),
                frameRate: config.frameRate,
                repeat: 0
            })
        }
        // play once, rest on the original frame for a random while, repeat: keeps the scene
        // calm and stops neighbouring resources from moving in lockstep
        const [restMin, restMax] = config.rest
        const rest = () => {
            // setTexture, not setFrame: the sprite starts on the atlas texture, where frame 0 is some other sprite
            this.setTexture(key, 0)
            this.scene.time.delayedCall(Phaser.Math.Between(restMin, restMax), () => {
                if (this.active) this.play(key)
            })
        }
        this.on(Phaser.Animations.Events.ANIMATION_COMPLETE, rest)
        rest()

        if (config.glow) this.addGlow()
    }

    // soft warm halo behind the lamp head that pulses and flickers
    private addGlow() {
        const { scene } = this
        if (!scene.textures.exists(GLOW_TEXTURE)) {
            const size = 64
            const canvas = scene.textures.createCanvas(GLOW_TEXTURE, size, size)
            if (!canvas) return
            const ctx = canvas.getContext()
            const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
            gradient.addColorStop(0, 'rgba(255, 214, 120, 1)')
            gradient.addColorStop(0.4, 'rgba(255, 170, 60, 0.45)')
            gradient.addColorStop(1, 'rgba(255, 140, 40, 0)')
            ctx.fillStyle = gradient
            ctx.fillRect(0, 0, size, size)
            canvas.refresh()
        }
        const glow = scene.add.image(this.x, this.getTopCenter().y + 10, GLOW_TEXTURE)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDepth(this.depth + 1)
            .setAlpha(0.2)
            .setScale(1)
        scene.tweens.add({
            targets: glow,
            alpha: { from: 0.15, to: 0.35 },
            scale: { from: 0.95, to: 1.15 },
            duration: Phaser.Math.Between(1600, 2400),
            delay: Phaser.Math.Between(0, 600),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        })
        this.once(Phaser.GameObjects.Events.DESTROY, () => glow.destroy())
    }

    static preload(scene: Phaser.Scene) {
        scene.load.atlas('resources', `${import.meta.env.VITE_ASSETS_URL}/Resources/resources_packed.png`, `${import.meta.env.VITE_ASSETS_URL}/Resources/resources_atlas.json`)
        for (const [frame, { file, frameWidth, frameHeight }] of Object.entries(resourceAnimations)) {
            scene.load.spritesheet(animKey(frame), `${import.meta.env.BASE_URL}animations/${file}`, { frameWidth, frameHeight })
        }
    }
}
