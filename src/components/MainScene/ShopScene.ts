import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin"
import Player from "../Entities/Player"
import type MainScene from "./MainScene"
import Pet from "../Entities/Pet"
import KeyPrompt, { promptMeta } from "../Entities/KeyPrompt"
import type { InteriorInteractionTypes, InteriorLayoutTypes, ItemTypes, ShopTypes } from "../dataTypes"
import { useSessionId } from "../Hooks/store"
import { addInfoBadge, addStaticRect, ASSETS_URL, FADE_MS, setFrozen, UI_DEPTH } from "./sceneUtils"

type State = "walking" | "panel" | "checkout" | "arcade" | "leaving"

// A shop's inside: Interiors/<shop>.png holds the room (wall and floor decor baked in) and the
// furniture; Interiors/layout.json says where everything goes. Loaded the first time it is entered.
export default class StoreScene extends Phaser.Scene {
  matterCollision!: PhaserMatterCollisionPlugin
  shop!: ShopTypes
  layout!: InteriorLayoutTypes
  texture!: string
  player!: Player
  pet: Pet | null = null
  // a pet left at home lies in My House instead of following the player
  petResting = false
  leavePetPrompt: KeyPrompt | null = null
  callPetPrompt: KeyPrompt | null = null
  // plain text for the status messages (no credits, checkout loading)
  message!: Phaser.GameObjects.Text
  keyPrompts = new Map<InteriorInteractionTypes, KeyPrompt>()
  active: InteriorInteractionTypes | null = null
  state: State = "walking"
  checkoutPopup: Window | null = null

  constructor() {
    super("StoreScene")
  }

  init({ shop }: { shop: ShopTypes }) {
    this.shop = shop
    this.layout = this.cache.json.get("interiors")[shop.sprite_key]
    this.texture = `interior-${shop.sprite_key}`
    this.active = null
    this.state = "walking"
    this.checkoutPopup = null
    this.pet = null
    this.petResting = false
    this.leavePetPrompt = null
    this.callPetPrompt = null
    this.keyPrompts = new Map()
  }

  preload() {
    const file = `${ASSETS_URL}/Interiors/${this.shop.sprite_key}`
    if (!this.textures.exists(this.texture)) this.load.atlas(this.texture, `${file}.png`, `${file}_atlas.json`)
  }

  create() {
    const { spawn, exit, walls, interactions, furniture, badge, petRest, petPrompt } = this.layout

    this.add.image(0, 0, this.texture, "room")
    furniture.forEach(({ frame, x, y, collider }) => {
      this.add.image(x, y, this.texture, frame).setDepth(y)
      if (collider) addStaticRect(this, { x: x - collider.width / 2, y: y - collider.height, ...collider })
    })
    walls.forEach((rect) => addStaticRect(this, rect))
    if (badge) addInfoBadge(this, badge.x, badge.y, UI_DEPTH - 1)

    this.player = new Player(this, spawn.x, spawn.y, this.registry.get("equippedItem").sprite_key)
    setFrozen(this, this.player, false)

    // A pet left at home only shows up in My House (the room with a petRest), where it can be called
    // back with L. In every other shop it stays home.
    const mainPet = (this.scene.get("MainScene") as MainScene).pet
    const petAtHome = this.registry.get("petAtHome") === true
    if (mainPet && (!petAtHome || petRest)) {
      this.addPet(mainPet.texture.key)
      if (petAtHome) this.restPet()
    }
    if (mainPet && petRest && petPrompt) {
      this.leavePetPrompt = new KeyPrompt(this, "leave-pet").place(petPrompt.x, petPrompt.y).setDepth(UI_DEPTH)
      this.callPetPrompt = new KeyPrompt(this, "call-pet").place(petPrompt.x, petPrompt.y).setDepth(UI_DEPTH)
      this.input.keyboard!.on("keydown-L", this.togglePetAtHome, this)
    }

    this.onOverlap(addStaticRect(this, exit, true), () => this.leaveShop())

    this.message = this.add
      .text(0, 0, "", { fontSize: "12px", color: "#ffffff", backgroundColor: "#000000aa", padding: { x: 6, y: 4 } })
      .setOrigin(0.5)
      .setDepth(UI_DEPTH)
      .setVisible(false)
    interactions.forEach((interaction) => {
      const { hint, prompt, area } = interaction
      this.keyPrompts.set(interaction, new KeyPrompt(this, hint).place(prompt.x, prompt.y).setDepth(UI_DEPTH))
      this.onOverlap(
        addStaticRect(this, area, true),
        () => {
          this.active = interaction
          this.showPrompt()
        },
        () => {
          if (this.active !== interaction) return
          this.active = null
          this.hidePrompts()
        }
      )
    })
    this.input.keyboard!.on("keydown", this.interact, this)
    this.game.events.on("close-panel", this.closePanel, this)
    this.game.events.on("close-arcade", this.closeArcade, this)
    this.game.events.on("close-checkout", this.returnFromCheckout, this)
    // a pet bought from the pet shop joins the player right here
    this.game.events.on("pet-loaded", this.onPetLoaded, this)

    if (interactions.some(({ kind }) => kind === "checkout")) this.game.events.emit("open-shop-session", this.shop.id)

    this.cameras.main.setBackgroundColor("#18171c")
    this.fitCameraToScreen()
    this.scale.on("resize", this.fitCameraToScreen, this)
    this.cameras.main.fadeIn(FADE_MS)

    window.addEventListener("focus", this.returnFromCheckout)

    this.events.once("shutdown", () => {
      this.scale.off("resize", this.fitCameraToScreen, this)
      this.game.events.off("close-panel", this.closePanel, this)
      this.game.events.off("close-arcade", this.closeArcade, this)
      this.game.events.off("close-checkout", this.returnFromCheckout, this)
      this.game.events.off("pet-loaded", this.onPetLoaded, this)
      window.removeEventListener("focus", this.returnFromCheckout)
      this.closeCheckout()
    })
  }

  addPet(texture: string) {
    this.pet = new Pet(this, this.player.x + 30, this.player.y, texture)
  }

  onPetLoaded(pet: ItemTypes) {
    this.addPet(pet.sprite_key)
  }

  restPet() {
    const { petRest } = this.layout
    if (!petRest) return
    this.petResting = true
    this.pet?.setPosition(petRest.x, petRest.y)
  }

  // L inside My House: leave the pet resting here, or call it back to follow the player
  togglePetAtHome() {
    if (this.state !== "walking" || !this.pet) return
    const petAtHome = this.registry.get("petAtHome") !== true
    this.registry.set("petAtHome", petAtHome)
    if (petAtHome) this.restPet()
    else {
      this.petResting = false
      this.pet.setPosition(this.player.x + 30, this.player.y)
    }
  }

  onOverlap(zone: MatterJS.BodyType, onStart: () => void, onEnd?: () => void) {
    const pair = { objectA: this.player.playerCollider, objectB: zone }
    this.matterCollision.addOnCollideStart({ ...pair, callback: onStart })
    if (onEnd) this.matterCollision.addOnCollideEnd({ ...pair, callback: onEnd })
  }

  hasCredits() {
    return (this.registry.get("credits") ?? 0) > 0
  }

  showPrompt() {
    if (!this.active || this.state !== "walking") return
    if (this.active.kind === "checkout" && !this.hasCredits()) return this.showMessage("You have no credits to checkout")
    this.keyPrompts.get(this.active)?.showAt(this.active.prompt.x, this.active.prompt.y)
  }

  showMessage(text: string) {
    if (!this.active) return
    this.keyPrompts.get(this.active)?.hide()
    const { x, y } = this.active.prompt
    this.message.setPosition(x, y).setText(text).setVisible(true)
  }

  hidePrompts() {
    this.message.setVisible(false)
    this.keyPrompts.forEach((keyPrompt) => keyPrompt.hide())
  }

  // the key on the active interaction's prompt: play a machine, open a panel or start checkout
  interact(event: KeyboardEvent) {
    if (!this.active || this.state !== "walking" || event.key.toUpperCase() !== promptMeta(this).keys[this.active.hint]) return
    const { kind, game } = this.active

    if (kind === "play") {
      this.pause("arcade")
      this.game.events.emit("arcade-play", game)
      return
    }
    if (kind !== "checkout") {
      this.pause("panel")
      this.game.events.emit("open-panel", kind)
      return
    }

    if (!this.hasCredits()) return
    const sessionId = useSessionId.getState().shopSessionId
    if (!sessionId) return this.showMessage("Checkout is loading, try again")
    const { availWidth, availHeight } = window.screen
    this.checkoutPopup = window.open(
      `${this.shop.shop_link}?shop_session_id=${sessionId}`,
      `${this.shop.sprite_key}-checkout`,
      `popup,left=0,top=0,width=${availWidth},height=${availHeight}`
    )
    if (!this.checkoutPopup) return
    this.pause("checkout")
    this.game.events.emit("checkout-open")
  }

  pause(state: State) {
    this.state = state
    setFrozen(this, this.player, true)
    this.hidePrompts()
  }

  resume(from: State) {
    if (this.state !== from) return
    this.state = "walking"
    setFrozen(this, this.player, false)
    this.showPrompt()
  }

  closePanel() {
    this.resume("panel")
  }

  closeArcade() {
    this.resume("arcade")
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
    this.resume("checkout")
  }

  leaveShop() {
    if (this.state !== "walking") return
    this.pause("leaving")
    this.cameras.main.fadeOut(FADE_MS)
    this.cameras.main.once("camerafadeoutcomplete", () => {
      this.game.events.emit("close-shop-session")
      this.scene.wake("MainScene")
      this.scene.stop()
    })
  }

  fitCameraToScreen() {
    const camera = this.cameras.main
    const zoom = this.scene.get("MainScene").cameras.main.zoom
    const room = this.textures.getFrame(this.texture, "room")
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
