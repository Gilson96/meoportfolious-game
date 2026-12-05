import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin"
import Player from "../Entities/Player"
import type MainScene from "./MainScene"
import Pet from "../Entities/Pet"
import KeyPrompt from "../Entities/KeyPrompt"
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
// A bobbing "i" above something the player can read: the desk in My House
const INFO_BADGES: Record<string, { x: number; y: number }> = {
  my_house: { x: 56, y: 255 },
}
// where a pet left at home rests inside My House, next to the bed
const PET_REST = { x: 365, y: 232 }

export default class StoreScene extends Phaser.Scene {
  matterCollision!: PhaserMatterCollisionPlugin
  shop!: ShopTypes
  interior!: ShopInteriorTypes
  resources!: InteriorResourcesTypes
  player!: Player
  pet: Pet | null = null
  // a pet left at home lies in My House instead of following the player
  petResting = false
  leavePetPrompt: KeyPrompt | null = null
  callPetPrompt: KeyPrompt | null = null
  // plain text is kept only for the status messages (no credits, checkout loading)
  prompt!: Phaser.GameObjects.Text
  keyPrompts = new Map<InteriorInteractionTypes, KeyPrompt>()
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
    this.petResting = false
    this.leavePetPrompt = null
    this.callPetPrompt = null
    this.keyPrompts = new Map()
  }

  create() {
    const { spawn, exit, interactions, walls } = this.interior
    const { room, items } = this.resources

    this.add.image(0, 0, "resources", room).setOrigin(0)
    items.forEach(({ frame, x, y, layer, collider }) => {
      // a few pieces are standalone images (see FURNITURE in MainScene) instead of atlas frames
      const standalone = this.textures.exists(frame)
      this.add
        .image(x, y, standalone ? frame : "resources", standalone ? undefined : frame)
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

    const badge = INFO_BADGES[this.shop.sprite_key]
    if (badge) {
      const icon = this.add.image(badge.x, badge.y, "info-badge").setDepth(99_999)
      this.tweens.add({
        targets: icon,
        y: icon.y - 5,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      })
    }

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

    // A pet left at home only shows up in My House, where it can be called back with L. In every
    // other shop it stays home.
    const mainPet = (this.scene.get("MainScene") as MainScene).pet
    const isHouse = this.shop.sprite_key === "my_house"
    const petAtHome = this.registry.get("petAtHome") === true
    if (mainPet && (!petAtHome || isHouse)) {
      this.addPet({ sprite_key: mainPet.texture.key } as ItemTypes)
      if (petAtHome) this.restPet()
    }
    if (mainPet && isHouse) {
      this.leavePetPrompt = new KeyPrompt(this, "L", "Leave pet at home").place(256, 316).setDepth(100_000)
      this.callPetPrompt = new KeyPrompt(this, "L", "Call pet back").place(256, 316).setDepth(100_000)
      this.input.keyboard!.on("keydown-L", this.togglePetAtHome, this)
    }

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
    interactions.forEach((interaction) => {
      // "Press O to read about me" becomes a keycap prompt like the ones outside
      const [, key, action] = interaction.prompt.text.match(/^Press (\S+) to (.+)$/)!
      const label = action.charAt(0).toUpperCase() + action.slice(1)
      this.keyPrompts.set(
        interaction,
        new KeyPrompt(this, key, label)
          .place(interaction.prompt.x, interaction.prompt.y)
          .setDepth(100_000)
      )
      this.onOverlap(
        this.addRect(interaction.area, true),
        () => {
          this.active = interaction
          this.showPrompt()
        },
        () => {
          if (this.active === interaction) {
            this.active = null
            this.hidePrompts()
          }
        }
      )
    })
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

  restPet() {
    this.petResting = true
    this.pet?.setPosition(PET_REST.x, PET_REST.y)
  }

  // L inside My House: leave the pet resting here, or call it back to follow the player
  togglePetAtHome() {
    if (this.state !== "walking" || !this.pet) return
    const petAtHome = !(this.registry.get("petAtHome") === true)
    this.registry.set("petAtHome", petAtHome)
    if (petAtHome) this.restPet()
    else {
      this.petResting = false
      this.pet.setPosition(this.player.x + 30, this.player.y)
    }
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
    if (this.active.kind === "checkout" && !this.hasCredits()) {
      this.showMessage("You have no credits to checkout")
      return
    }
    this.keyPrompts.get(this.active)?.showAt(this.active.prompt.x, this.active.prompt.y)
  }

  showMessage(text: string) {
    if (!this.active) return
    this.keyPrompts.get(this.active)?.hide()
    const { x, y } = this.active.prompt
    this.prompt.setPosition(x, y).setText(text).setVisible(true)
  }

  hidePrompts() {
    this.prompt.setVisible(false)
    this.keyPrompts.forEach((keyPrompt) => keyPrompt.hide())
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
      this.showMessage("Checkout is loading, try again")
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
      this.hidePrompts()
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
    if (!this.petResting) this.pet?.follow(this.player)

    const petAtHome = this.registry.get("petAtHome") === true
    const canToggle = this.state === "walking"
    this.leavePetPrompt?.setShown(canToggle && !petAtHome)
    this.callPetPrompt?.setShown(canToggle && petAtHome)
  }
}
