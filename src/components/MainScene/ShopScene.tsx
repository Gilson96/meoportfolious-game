import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin"
import Player from "../Entities/Player"
import type MainScene from "./MainScene"
import Pet from "../Entities/Pet"
import type {
  InteriorInteractionTypes,
  ItemTypes,
  InteriorResourcesTypes,
  RectTypes,
  ShopInteriorTypes,
  ShopTypes,
} from "../dataTypes"
import { useSessionId } from "../Hooks/store"
import { interiorResourcesData } from "./resourcesData"
import { shopInteriors } from "./shopInteriors"

const FADE_MS = 250

export default class StoreScene extends Phaser.Scene {
  matterCollision!: PhaserMatterCollisionPlugin
  shop!: ShopTypes
  interior!: ShopInteriorTypes
  resources!: InteriorResourcesTypes
  player!: Player
  pet: Pet | null = null
  prompt!: Phaser.GameObjects.Text
  active: InteriorInteractionTypes | null = null
  state: "walking" | "panel" | "checkout" | "arcade" | "leaving" = "walking"
  checkoutPopup: Window | null = null

  constructor() {
    super("StoreScene")
  }

  init({ shop }: { shop: ShopTypes }) {
    this.shop = shop
    this.interior = shopInteriors[shop.sprite_key]
    this.resources = interiorResourcesData[shop.sprite_key]
    this.active = null
    this.state = "walking"
    this.checkoutPopup = null
    this.pet = null
  }

  create() {
    const { spawn, exit, interactions, walls } = this.interior
    const { room, items } = this.resources

    this.add.image(0, 0, "resources", room).setOrigin(0)
    items.forEach(({ frame, x, y, layer, collider }) => {
      this.add
        .image(x, y, "resources", frame)
        .setOrigin(0.5, 1)
        .setDepth(layer === "wall" ? 1 : layer === "floor" ? 2 : y)
      if (collider)
        this.addRect({
          x: x - collider.width / 2,
          y: y - collider.height,
          ...collider,
        })
    })
    walls.forEach((rect) => this.addRect(rect))

    this.player = new Player({
      scene: this,
      x: spawn.x,
      y: spawn.y,
      texture: this.registry.get("equippedItem").sprite_key,
      frame: "south_frame_000",
    })
    this.player.inputKeys = this.input.keyboard!.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    }) as Record<string, Phaser.Input.Keyboard.Key>
    this.setFrozen(false)

    const mainPet = (this.scene.get("MainScene") as MainScene).pet
    if (mainPet) this.addPet({ sprite_key: mainPet.texture.key } as ItemTypes)

    this.onOverlap(this.addRect(exit, true), () => this.leaveShop())

    this.prompt = this.add
      .text(0, 0, "", {
        fontSize: "12px",
        color: "#ffffff",
        backgroundColor: "#000000aa",
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(100_000)
      .setVisible(false)
    interactions.forEach((interaction) =>
      this.onOverlap(
        this.addRect(interaction.area, true),
        () => {
          this.active = interaction
          this.showPrompt()
        },
        () => {
          if (this.active === interaction) {
            this.active = null
            this.prompt.setVisible(false)
          }
        }
      )
    )
    this.input.keyboard!.on("keydown-O", this.interact, this)
    this.input.keyboard!.on("keydown-P", this.play, this)
    this.game.events.on("close-panel", this.closePanel, this)
    this.game.events.on("close-arcade", this.closeArcade, this)
    this.game.events.on("pet-loaded", this.addPet, this)
    this.game.events.on("close-checkout", this.returnFromCheckout, this)

    if (interactions.some(({ kind }) => kind === "checkout")) {
      this.game.events.emit("open-shop-session", this.shop.id)
    }

    this.cameras.main.setBackgroundColor("#18171c")
    this.fitCameraToScreen()
    this.scale.on("resize", this.fitCameraToScreen, this)
    this.cameras.main.fadeIn(FADE_MS)

    window.addEventListener("focus", this.returnFromCheckout)

    this.events.once("shutdown", () => {
      this.scale.off("resize", this.fitCameraToScreen, this)
      this.game.events.off("close-panel", this.closePanel, this)
      this.game.events.off("close-arcade", this.closeArcade, this)
      this.game.events.off("pet-loaded", this.addPet, this)
      this.game.events.off("close-checkout", this.returnFromCheckout, this)
      window.removeEventListener("focus", this.returnFromCheckout)
      this.closeCheckout()
    })
  }

  addPet(pet: ItemTypes) {
    this.pet = new Pet(this, this.player.x + 30, this.player.y, pet.sprite_key)
  }

  closeCheckout = () => {
    if (!this.checkoutPopup) return
    this.checkoutPopup.close()
    this.checkoutPopup = null
    this.game.events.emit("checkout-closed")
  }

  returnFromCheckout = () => {
    if (this.state !== "checkout") return
    this.closeCheckout()
    this.state = "walking"
    this.setFrozen(false)
    this.showPrompt()
  }

  addRect(rect: RectTypes, isSensor = false) {
    return this.matter.add.rectangle(
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
      rect.width,
      rect.height,
      { isStatic: true, isSensor }
    )
  }

  onOverlap(zone: MatterJS.BodyType, onStart: () => void, onEnd?: () => void) {
    const pair = { objectA: this.player.playerCollider, objectB: zone }
    this.matterCollision.addOnCollideStart({ ...pair, callback: onStart })
    if (onEnd)
      this.matterCollision.addOnCollideEnd({ ...pair, callback: onEnd })
  }

  hasCredits() {
    return (this.registry.get("credits") ?? 0) > 0
  }

  showPrompt() {
    if (!this.active || this.state !== "walking") return
    const { kind, prompt } = this.active
    const text =
      kind === "checkout" && !this.hasCredits()
        ? "You have no credits to checkout"
        : prompt.text
    this.prompt.setPosition(prompt.x, prompt.y).setText(text).setVisible(true)
  }

  interact() {
    if (!this.active || this.state !== "walking") return
    const { kind } = this.active

    // arcade machines are started with P, not O
    if (kind === "play") return

    if (kind !== "checkout") {
      this.state = "panel"
      this.setFrozen(true)
      this.game.events.emit("open-panel", kind)
      return
    }

    if (!this.hasCredits()) return
    const sessionId = useSessionId.getState().shopSessionId
    if (!sessionId) {
      this.prompt.setText("Checkout is loading, try again")
      return
    }
    const { availWidth, availHeight } = window.screen
    this.checkoutPopup = window.open(
      `${this.shop.shop_link}?shop_session_id=${sessionId}`,
      `${this.shop.sprite_key}-checkout`,
      `popup,left=0,top=0,width=${availWidth},height=${availHeight}`
    )
    if (!this.checkoutPopup) return
    this.state = "checkout"
    this.setFrozen(true)
    this.game.events.emit("checkout-open")
  }

  play() {
    if (this.active?.kind !== "play" || this.state !== "walking") return
    this.state = "arcade"
    this.setFrozen(true)
    this.game.events.emit("arcade-play", this.active.game)
  }

  closeArcade() {
    if (this.state !== "arcade") return
    this.state = "walking"
    this.setFrozen(false)
    this.showPrompt()
  }

  closePanel() {
    if (this.state !== "panel") return
    this.state = "walking"
    this.setFrozen(false)
    this.showPrompt()
  }

  leaveShop() {
    if (this.state !== "walking") return
    this.state = "leaving"
    this.setFrozen(true)
    this.cameras.main.fadeOut(FADE_MS)
    this.cameras.main.once("camerafadeoutcomplete", () => {
      this.game.events.emit("close-shop-session")
      this.scene.wake("MainScene")
      this.scene.stop()
    })
  }

  setFrozen(frozen: boolean) {
    const keyboard = this.input.keyboard!
    if (frozen) {
      keyboard.resetKeys()
      keyboard.disableGlobalCapture()
      this.player.setVelocity(0, 0)
      this.prompt.setVisible(false)
    } else {
      keyboard.enableGlobalCapture()
    }
    keyboard.enabled = !frozen
  }

  fitCameraToScreen() {
    const camera = this.cameras.main
    const zoom = this.scene.get("MainScene").cameras.main.zoom
    const room = this.textures.getFrame("resources", this.resources.room)
    const viewWidth = this.scale.gameSize.width / zoom
    const viewHeight = this.scale.gameSize.height / zoom

    camera.setZoom(zoom)
    camera.setBounds(
      Math.min(0, (room.width - viewWidth) / 2),
      Math.min(0, (room.height - viewHeight) / 2),
      Math.max(room.width, viewWidth),
      Math.max(room.height, viewHeight)
    )
    camera.startFollow(this.player, true)
  }

  update() {
    if (this.state === "walking") this.player.update()
    this.pet?.follow(this.player)
  }
}
