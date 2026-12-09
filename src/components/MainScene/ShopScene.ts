import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin"
import Player from "../Entities/Player"
import type MainScene from "./MainScene"
import Pet from "../Entities/Pet"
import type { InteriorInteractionTypes, InteriorLayoutTypes, ItemTypes, ShopSceneDataTypes, ShopSceneStateTypes, ShopTypes } from "../dataTypes"
import { useSessionId } from "../Hooks/store"
import { addInfoBadge, addPrompt, addStaticRect, asset, FADE_MS, setFrozen, setPromptShown, uiMeta, UI_DEPTH } from "./sceneUtils"

const PET_SHOP = "pet_shop"
const PET_WAIT_MS = 5000
const PET_FADE_MS = 500

export default class StoreScene extends Phaser.Scene {
  matterCollision!: PhaserMatterCollisionPlugin
  shop!: ShopTypes
  layout!: InteriorLayoutTypes
  texture!: string
  player!: Player
  pet: Pet | null = null
  petResting = false
  leavePetPrompt: Phaser.GameObjects.Sprite | null = null
  callPetPrompt: Phaser.GameObjects.Sprite | null = null
  message!: Phaser.GameObjects.Text
  keyPrompts = new Map<InteriorInteractionTypes, Phaser.GameObjects.Sprite>()
  active: InteriorInteractionTypes | null = null
  state: ShopSceneStateTypes = "walking"
  checkoutPopup: Window | null = null
  petArrived = false
  purchaseSeen = false
  petWait: Phaser.Time.TimerEvent | null = null

  constructor() {
    super("StoreScene")
  }

  init({ shop }: ShopSceneDataTypes) {
    this.shop = shop
    this.layout = this.cache.json.get("interiors")[shop.sprite_key]
    this.texture = `interior-${shop.sprite_key}`
    this.active = null
    this.state = "walking"
    this.checkoutPopup = null
    this.petArrived = false
    this.purchaseSeen = false
    this.petWait = null
    this.pet = null
    this.petResting = false
    this.leavePetPrompt = null
    this.callPetPrompt = null
    this.keyPrompts = new Map()
  }

  preload() {
    const file = `Interiors/${this.shop.sprite_key}`
    if (!this.textures.exists(this.texture)) this.load.atlas(this.texture, asset(`${file}.png`), asset(`${file}_atlas.json`))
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

    const mainPet = (this.scene.get("MainScene") as MainScene).pet
    const petAtHome = this.registry.get("petAtHome") === true
    if (mainPet && (!petAtHome || petRest)) {
      this.addPet(mainPet.texture.key)
      if (petAtHome) this.restPet()
    }
    if (mainPet && petRest && petPrompt) {
      this.leavePetPrompt = addPrompt(this, "leave-pet", petPrompt.x, petPrompt.y, () => this.togglePetAtHome())
      this.callPetPrompt = addPrompt(this, "call-pet", petPrompt.x, petPrompt.y, () => this.togglePetAtHome())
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
      const onTap = () => {
        if (this.active === interaction) this.activate()
      }
      this.keyPrompts.set(interaction, addPrompt(this, hint, prompt.x, prompt.y, onTap))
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
    this.game.events.on("about-opened", this.openAbout, this)
    this.game.events.on("close-arcade", this.closeArcade, this)
    this.game.events.on("close-checkout", this.returnFromCheckout, this)
    this.game.events.on("skip-checkout-wait", this.finishCheckout, this)
    this.game.events.on("pet-loaded", this.onPetLoaded, this)
    this.game.events.on("pet-purchased", this.onPurchaseSeen, this)

    if (interactions.some(({ kind }) => kind === "checkout")) this.game.events.emit("open-shop-session", this.shop.id)

    this.cameras.main.setBackgroundColor("#18171c")
    this.fitCameraToScreen()
    this.scale.on("resize", this.fitCameraToScreen, this)
    this.cameras.main.fadeIn(FADE_MS)

    window.addEventListener("focus", this.returnFromCheckout)
    window.addEventListener("message", this.onCheckoutMessage)

    this.events.once("shutdown", () => {
      this.scale.off("resize", this.fitCameraToScreen, this)
      this.game.events.off("close-panel", this.closePanel, this)
      this.game.events.off("about-opened", this.openAbout, this)
      this.game.events.off("close-arcade", this.closeArcade, this)
      this.game.events.off("close-checkout", this.returnFromCheckout, this)
      this.game.events.off("skip-checkout-wait", this.finishCheckout, this)
      this.game.events.off("pet-loaded", this.onPetLoaded, this)
      this.game.events.off("pet-purchased", this.onPurchaseSeen, this)
      window.removeEventListener("focus", this.returnFromCheckout)
      window.removeEventListener("message", this.onCheckoutMessage)
      this.closeCheckout()
    })
  }

  addPet(texture: string) {
    this.pet = new Pet(this, this.player.x + 30, this.player.y, texture)
  }

  onPurchaseSeen() {
    this.purchaseSeen = true
  }

  onCheckoutMessage = (event: MessageEvent) => {
    if (this.checkoutPopup && event.source === this.checkoutPopup && event.data?.type === "item-purchased") this.purchaseSeen = true
  }

  onPetLoaded(pet: ItemTypes) {
    this.pet?.destroy()
    this.petResting = false
    this.registry.set("petAtHome", false)
    this.addPet(pet.sprite_key)
    this.pet!.setAlpha(0)
    this.tweens.add({ targets: this.pet, alpha: 1, duration: PET_FADE_MS, delay: FADE_MS })
    this.petArrived = true
    if (this.state === "receiving") this.finishCheckout()
  }

  restPet() {
    const { petRest } = this.layout
    if (!petRest) return
    this.petResting = true
    this.pet?.setPosition(petRest.x, petRest.y)
  }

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
    setPromptShown(this.keyPrompts.get(this.active), true)
  }

  showMessage(text: string) {
    if (!this.active) return
    setPromptShown(this.keyPrompts.get(this.active), false)
    const { x, y } = this.active.prompt
    this.message.setPosition(x, y).setText(text).setVisible(true)
  }

  hidePrompts() {
    this.message.setVisible(false)
    this.keyPrompts.forEach((keyPrompt) => setPromptShown(keyPrompt, false))
  }

  interact(event: KeyboardEvent) {
    if (!this.active || event.key.toUpperCase() !== uiMeta(this).promptKeys[this.active.hint]) return
    this.activate()
  }

  activate() {
    if (!this.active || this.state !== "walking") return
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
    const { shopSessionId: sessionId, shopPurchaseToken } = useSessionId.getState()
    if (!sessionId) return this.showMessage("Checkout is loading, try again")
    const tokenHash = shopPurchaseToken ? `#purchase_token=${shopPurchaseToken}` : ""
    const { availWidth, availHeight } = window.screen
    this.checkoutPopup = window.open(
      `${this.shop.shop_link}?shop_session_id=${sessionId}${tokenHash}`,
      `${this.shop.sprite_key}-checkout`,
      `popup,left=0,top=0,width=${availWidth},height=${availHeight}`
    )
    if (!this.checkoutPopup) return
    this.petArrived = false
    this.purchaseSeen = false
    this.pause("checkout")
    this.game.events.emit("checkout-open")
  }

  pause(state: ShopSceneStateTypes) {
    this.state = state
    setFrozen(this, this.player, true)
    this.hidePrompts()
  }

  resume(from: ShopSceneStateTypes) {
    if (this.state !== from) return
    this.state = "walking"
    setFrozen(this, this.player, false)
    this.showPrompt()
  }

  openAbout() {
    if (this.state === "walking") this.pause("panel")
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
    if (this.shop.sprite_key !== PET_SHOP || this.petArrived || !this.purchaseSeen) {
      this.closeCheckout()
      return this.resume("checkout")
    }
    this.checkoutPopup?.close()
    this.checkoutPopup = null
    this.state = "receiving"
    this.game.events.emit("checkout-receiving")
    this.petWait = this.time.delayedCall(PET_WAIT_MS, this.finishCheckout)
  }

  finishCheckout = () => {
    if (this.state !== "receiving") return
    this.petWait?.remove()
    this.petWait = null
    this.game.events.emit("checkout-closed")
    this.resume("receiving")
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
    setPromptShown(this.leavePetPrompt, canToggle && !petAtHome)
    setPromptShown(this.callPetPrompt, canToggle && petAtHome)
  }
}
