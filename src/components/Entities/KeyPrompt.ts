const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif'

// "[ O ] Read the board" style hint: a rounded dark pill with a keycap that presses
// down and up. Pops in/out instead of just toggling visibility.
export default class KeyPrompt extends Phaser.GameObjects.Container {
    private shown = false
    private keycap: Phaser.GameObjects.Container

    constructor(scene: Phaser.Scene, key: string, label: string) {
        super(scene, 0, 0)
        scene.add.existing(this)

        const padX = 8
        const height = 24
        const cap = 16
        const text = scene.add.text(0, 0, label, {
            fontFamily: FONT, fontSize: '11px', fontStyle: '600', color: '#f6efe0', resolution: 3,
        }).setOrigin(0, 0.5)
        const keyText = scene.add.text(0, -1, key.toUpperCase(), {
            fontFamily: FONT, fontSize: '11px', fontStyle: '700', color: '#3a2a14', resolution: 3,
        }).setOrigin(0.5)

        const width = padX + cap + 6 + text.width + padX + 2
        const left = -width / 2

        const bg = scene.add.graphics()
        bg.fillStyle(0x000000, 0.25).fillRoundedRect(left, -height / 2 + 2, width, height, height / 2)
        bg.fillStyle(0x2b2118, 0.94).fillRoundedRect(left, -height / 2, width, height, height / 2)
        bg.lineStyle(1.5, 0xe8b84a, 1).strokeRoundedRect(left, -height / 2, width, height, height / 2)
        // little tail pointing at the board above
        bg.fillStyle(0x2b2118, 0.94).fillTriangle(-4, -height / 2 + 0.5, 4, -height / 2 + 0.5, 0, -height / 2 - 4)
        bg.lineStyle(1.5, 0xe8b84a, 1).lineBetween(-4, -height / 2, 0, -height / 2 - 4).lineBetween(4, -height / 2, 0, -height / 2 - 4)

        const capX = left + padX + cap / 2 + 1
        const capGfx = scene.add.graphics()
        capGfx.fillStyle(0x9a6b1f, 1).fillRoundedRect(-cap / 2, -cap / 2 + 2, cap, cap, 4)
        capGfx.fillStyle(0xf3d98a, 1).fillRoundedRect(-cap / 2, -cap / 2, cap, cap - 1, 4)
        this.keycap = scene.add.container(capX, 0, [capGfx, keyText])
        text.setPosition(capX + cap / 2 + 6, 0)

        this.add([bg, this.keycap, text])
        this.setAlpha(0).setScale(0.8).setVisible(false)

        scene.tweens.add({
            targets: this.keycap, y: 1.5, duration: 450, yoyo: true, repeat: -1,
            hold: 350, repeatDelay: 350, ease: 'Sine.easeInOut',
        })
    }

    // (x, y) is the point just under the thing the tail points up at
    showAt(x: number, y: number) {
        this.setPosition(x, y + 12)
        this.show()
    }

    // for prompts that stay in one place: set it once, then toggle
    place(x: number, y: number) {
        this.setPosition(x, y + 12)
        return this
    }

    setShown(visible: boolean) {
        if (visible) this.show()
        else this.hide()
    }

    private show() {
        if (this.shown) return
        this.shown = true
        this.scene.tweens.killTweensOf(this)
        this.setVisible(true)
        this.scene.tweens.add({ targets: this, alpha: 1, scale: 1, duration: 160, ease: 'Back.easeOut' })
    }

    hide() {
        if (!this.shown) return
        this.shown = false
        this.scene.tweens.killTweensOf(this)
        this.scene.tweens.add({
            targets: this, alpha: 0, scale: 0.8, duration: 120,
            onComplete: () => { if (!this.shown) this.setVisible(false) },
        })
    }
}
