import type { SpeechBubbleOptionsTypes } from "../dataTypes"

const PADDING_X = 16
const PADDING_Y = 12
const TAIL = 10
const GAP = 34
const MAX_WIDTH = 280

export default class SpeechBubble extends Phaser.GameObjects.Container {
  private target: SpeechBubbleOptionsTypes["target"]
  private label: Phaser.GameObjects.Text
  private fullText: string
  private typed = 0
  private closing = false
  private onClose?: () => void

  constructor({ scene, target, text, depth, typeSpeed = 35, lingerMs = 2500, onClose }: SpeechBubbleOptionsTypes) {
    super(scene, 0, 0)
    this.target = target
    this.onClose = onClose
    this.fullText = text
    this.setDepth(depth).setAlpha(0)
    scene.add.existing(this)

    this.label = scene.add
      .text(0, 0, text, {
        fontFamily: '"Pixelify Sans Variable", monospace',
        fontSize: "16px",
        color: "#2b2118",
        align: "left",
        wordWrap: { width: MAX_WIDTH, useAdvancedWrap: true },
        lineSpacing: 4,
        resolution: Math.max(2, Math.ceil(scene.cameras.main.zoom)),
      })
      .setOrigin(0, 0)

    const width = this.label.width + PADDING_X * 2
    const height = this.label.height + PADDING_Y * 2
    const box = scene.add.graphics()
    box.fillStyle(0x000000, 0.25).fillRoundedRect(-width / 2 + 3, -height - TAIL + 3, width, height, 8)
    box.fillStyle(0xfff6dc, 1).lineStyle(2, 0x2b2118, 1)
    box.fillRoundedRect(-width / 2, -height - TAIL, width, height, 8)
    box.strokeRoundedRect(-width / 2, -height - TAIL, width, height, 8)
    box.fillStyle(0xfff6dc, 1).fillTriangle(-TAIL, -TAIL - 1, TAIL, -TAIL - 1, 0, 0)
    box.lineStyle(2, 0x2b2118, 1).lineBetween(-TAIL, -TAIL, 0, 0).lineBetween(TAIL, -TAIL, 0, 0)
    box.fillStyle(0xfff6dc, 1).fillRect(-TAIL + 1, -TAIL - 3, TAIL * 2 - 2, 4)

    this.label.setPosition(-width / 2 + PADDING_X, -height - TAIL + PADDING_Y).setText("")
    this.add([box, this.label])

    scene.tweens.add({ targets: this, alpha: 1, duration: 250 })
    scene.time.addEvent({
      delay: typeSpeed,
      repeat: text.length - 1,
      callback: () => {
        this.label.setText(this.fullText.slice(0, ++this.typed))
        if (this.typed >= this.fullText.length) scene.time.delayedCall(lingerMs, () => this.close())
      },
    })
    this.follow()
  }

  close() {
    if (this.closing) return
    this.closing = true
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y - 8,
      duration: 300,
      onComplete: () => {
        this.destroy()
        this.onClose?.()
      },
    })
  }

  follow() {
    if (!this.closing) this.setPosition(this.target.x, this.target.y - GAP)
  }
}
