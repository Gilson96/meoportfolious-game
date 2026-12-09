import type { SpeechBubbleOptionsTypes } from "../dataTypes"

const PADDING_X = 16
const PADDING_Y = 12
const TAIL = 10
const GAP = 34
const MAX_WIDTH = 280
const NARROW_SCREEN = 600
const EDGE_MARGIN = 8

export default class SpeechBubble extends Phaser.GameObjects.Container {
  private target: SpeechBubbleOptionsTypes["target"]
  private label: Phaser.GameObjects.Text
  private fullText: string
  private typed = 0
  private closing = false
  private onClose?: () => void
  private boxWidth = 0
  private boxHeight = 0
  private bubbleScale = 1

  constructor({ scene, target, text, depth, typeSpeed = 35, lingerMs = 2500, onClose }: SpeechBubbleOptionsTypes) {
    super(scene, 0, 0)
    this.target = target
    this.onClose = onClose
    this.fullText = text
    this.setDepth(depth).setAlpha(0)
    scene.add.existing(this)

    const { zoom } = scene.cameras.main
    const screenWidth = scene.scale.gameSize.width
    const narrow = screenWidth < NARROW_SCREEN
    // On phones the camera is zoomed in a lot, so size the bubble in screen pixels instead of world pixels.
    this.bubbleScale = narrow ? 1 / zoom : 1
    const maxWidth = narrow ? Math.min(MAX_WIDTH, Math.floor(screenWidth * 0.75) - PADDING_X * 2) : MAX_WIDTH
    this.setScale(this.bubbleScale)

    this.label = scene.add
      .text(0, 0, text, {
        fontFamily: '"Pixelify Sans Variable", monospace',
        fontSize: narrow ? "14px" : "16px",
        color: "#2b2118",
        align: "left",
        wordWrap: { width: maxWidth, useAdvancedWrap: true },
        lineSpacing: 4,
        resolution: Math.max(2, Math.ceil(scene.cameras.main.zoom)),
      })
      .setOrigin(0, 0)

    const width = this.label.width + PADDING_X * 2
    const height = this.label.height + PADDING_Y * 2
    this.boxWidth = width
    this.boxHeight = height + TAIL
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
    if (this.closing) return
    const view = this.scene.cameras.main.worldView
    const halfWidth = (this.boxWidth / 2) * this.bubbleScale + EDGE_MARGIN / this.scene.cameras.main.zoom
    const x = Phaser.Math.Clamp(this.target.x, view.x + halfWidth, view.right - halfWidth)
    const top = view.y + this.boxHeight * this.bubbleScale + EDGE_MARGIN / this.scene.cameras.main.zoom
    this.setPosition(x, Math.max(this.target.y - GAP * this.bubbleScale, top))
  }
}
