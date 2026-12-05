import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin"
import Player from "../Entities/Player"
import Pet from "../Entities/Pet"
import Resource from "../Entities/Resource"
import Fisherman from "../Entities/Fisherman"
import KeyPrompt from "../Entities/KeyPrompt"
import Shop from "../Entities/Shop"
import SpeechBubble from "../Entities/SpeechBubble"
import type { ItemTypes, ShopTypes } from "../dataTypes"
import { resourcesData } from "./resourcesData"
import { shopInteriors } from "./shopInteriors"
import { useGameSession, useSessionId } from "../Hooks/store"

const UI_DEPTH = 100_000
// A bigger info board is drawn over the small one baked into a shop's art (the clothes shop has
// none yet). x/y is the bottom-centre of that board in the shop texture's own pixels.
const INFO_BOARDS: Record<string, { x: number; y: number }> = {
  arcade_shop: { x: 37, y: 166 },
  pet_shop: { x: 21, y: 174 },
  clothes_shop: { x: 42, y: 162 },
}
// House pieces redrawn as standalone images (straight coffee table, armchair facing west)
const FURNITURE = ["my-house-coffee-table-straight", "my-house-armchair-west"]
const GUIDEPOST_REACH = 60
// boards that should catch the player from further away than the default reach
const GUIDEPOST_REACH_OVERRIDES: Record<string, number> = { pet_shop: 110 }
const WELCOME_TEXT =
  "Hey welcome to MeoPortfolious. This is my portfolio built with care and coffee, make yourself at home, wander around, peek inside the houses and have fun!"
const WELCOME_DELAY_MS = 400

type ShopEntry = {
  shop: Shop
  data: ShopTypes
  // shops with an info board are entered from its panel instead, so they have no prompt
  prompt: KeyPrompt | null
  touched: boolean
}

export default class MainScene extends Phaser.Scene {
  matterCollision!: PhaserMatterCollisionPlugin
  resources: Resource[] = []
  player!: Player
  pet: Pet | null = null
  welcome: SpeechBubble | null = null
  guideposts: { x: number; y: number; shopKey: string }[] = []
  signPrompt!: KeyPrompt
  readingSign = false
  player2!: Player
  shops: ShopEntry[] = []
  map!: Phaser.Tilemaps.Tilemap
  inputKeys!: Record<string, Phaser.Input.Keyboard.Key>

  constructor() {
    super("MainScene")
  }

  preload() {
    this.load.on("progress", (value: number) =>
      this.game.events.emit("load-progress", value)
    )

    Player.preload(this)
    Shop.preload(this)
    Resource.preload(this)
    Fisherman.preload(this)
    Object.keys(INFO_BOARDS).forEach((key) =>
      this.load.image(`board-${key}`, `${import.meta.env.BASE_URL}boards/${key}.png`)
    )
    FURNITURE.forEach((key) =>
      this.load.image(key, `${import.meta.env.BASE_URL}furniture/${key}.png`)
    )
    this.load.image("info-badge", `${import.meta.env.BASE_URL}boards/info-badge.png`)
    this.load.image("concrete_grass", `${import.meta.env.VITE_ASSETS_URL}/Tiles/concrete_grass.png`)
    this.load.tilemapTiledJSON("map", `${import.meta.env.VITE_ASSETS_URL}/Map/map.tmj`)
  }

  create() {
    // map
    const map = this.make.tilemap({ key: "map" })
    this.map = map
    const concrete = map.addTilesetImage("concrete_grass", "concrete_grass")
    map.createLayer("Base", concrete!, 0, 0)

    // solid walls just outside the map, so the player can never leave it
    this.matter.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels, 64, true, true, true, true)

    // player
    this.player = new Player({
      scene: this,
      x: 480,
      y: 300,
      texture:
        useGameSession.getState().equipped_item_slug.length === 0
          ? this.registry.get("equippedItem").sprite_key
          : useGameSession.getState().equipped_item_slug,
      frame: "south_frame_000",
    })
    this.player.inputKeys = this.input.keyboard!.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    }) as Record<string, Phaser.Input.Keyboard.Key>

    // shops
    const shopsData: ShopTypes[] = this.registry.get("shops")
    this.shops = shopsData.map((shopData) => {
      const shop = new Shop({
        scene: this,
        x: shopData.position.x,
        y: shopData.position.y,
        shop: shopData,
      })
      const prompt = INFO_BOARDS[shopData.sprite_key]
        ? null
        : new KeyPrompt(this, "E", shopData.sprite_key === "my_house" ? "Enter house" : "Enter shop")
            .place(shop.anchor.x, shop.anchor.y + 8)
            .setDepth(UI_DEPTH)
      return { shop, data: shopData, prompt, touched: false }
    })

    // info boards: press O next to one to read what the shop is about
    this.guideposts = this.shops
      .filter(({ data }) => INFO_BOARDS[data.sprite_key])
      .map(({ shop, data }) => {
        const board = INFO_BOARDS[data.sprite_key]
        const x = shop.anchor.x + (board.x - shop.width / 2) * shop.scaleX
        const y = shop.anchor.y + (board.y - shop.height / 2) * shop.scaleY
        const image = this.add
          .image(x, y, `board-${data.sprite_key}`)
          .setOrigin(0.5, 1)
          .setDepth(shop.depth + 1)
        // a bobbing "i" above the board tells the player there is something to read
        const badge = this.add
          .image(x, y - image.displayHeight - 8, "info-badge")
          .setDepth(shop.depth + 2)
        this.tweens.add({
          targets: badge,
          y: badge.y - 5,
          duration: 700,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        })
        return { x, y, shopKey: data.sprite_key }
      })
    this.signPrompt = new KeyPrompt(this, "O", "Read the board").setDepth(UI_DEPTH)

    // resources
    this.resources = resourcesData.map(
      (resource) => new Resource({ scene: this, resource })
    )

    // old man fishing from a boat in the middle of the lake (decorative, not interactable)
    new Fisherman(this, 800, 500)

    // set bounds to camera and follows the sprite
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels)
    this.cameras.main.startFollow(this.player, true)
    this.fitCameraToScreen()
    this.scale.on("resize", this.fitCameraToScreen, this)
    this.events.once("shutdown", () =>
      this.scale.off("resize", this.fitCameraToScreen, this)
    )

    // player and shops collisions
    this.shops.forEach((entry) => {
      this.matterCollision?.addOnCollideStart({
        objectA: this.player.playerCollider,
        objectB: entry.shop,
        callback: () => {
          entry.touched = true
          entry.prompt?.setShown(true)
        },
      })

      this.matterCollision?.addOnCollideEnd({
        objectA: this.player.playerCollider,
        objectB: entry.shop,
        callback: () => {
          entry.touched = false
          entry.prompt?.setShown(false)
        },
      })
    })

    const enterShop = (entry: ShopEntry | undefined) => {
      if (!entry || !shopInteriors[entry.data.sprite_key]) return

      this.freezePlayer()
      this.cameras.main.fadeOut(250)
      this.cameras.main.once("camerafadeoutcomplete", () => {
        this.scene.sleep()
        this.scene.launch("StoreScene", { shop: entry.data })
      })
    }
    // E enters the shops that have a prompt; the ones with an info board are entered from its panel
    const enterTouchedShop = () => enterShop(this.shops.find((s) => s.touched && s.prompt))
    const enterFromPanel = (shopKey: string) => {
      this.readingSign = false
      enterShop(this.shops.find((s) => s.data.sprite_key === shopKey))
    }

    this.input.keyboard!.on("keydown-E", enterTouchedShop)
    this.game.events.on("enter-shop", enterFromPanel)

    const readSign = () => {
      const sign = this.nearestGuidepost()
      if (!sign || this.readingSign || !this.input.keyboard!.enabled) return
      this.readingSign = true
      this.freezePlayer()
      this.game.events.emit("open-guidepost", sign.shopKey)
    }
    const closeSign = () => {
      if (!this.readingSign) return
      this.readingSign = false
      this.unfreezePlayer()
    }
    this.input.keyboard!.on("keydown-O", readSign)
    this.game.events.on("close-guidepost", closeSign)

    // back from a shop interior: the camera is still faded out from going in
    this.events.on("wake", () => {
      this.cameras.main.fadeIn(250)
      this.unfreezePlayer()
      // a pet left at home in My House stays there; one called back rejoins the player
      const petAtHome = this.registry.get("petAtHome") === true
      this.pet?.setVisible(!petAtHome)
      if (!petAtHome) this.pet?.setPosition(this.player.x + 30, this.player.y)
    })

    this.game.events.on("pet-purchased", this.loadPet, this)
    this.game.events.on("pet-loaded", this.addPet, this)

    const ownedPet: ItemTypes | null = this.registry.get("ownedPet")
    if (ownedPet) this.loadPet(ownedPet)
    this.events.once("shutdown", () => {
      this.game.events.off("pet-purchased", this.loadPet, this)
      this.game.events.off("pet-loaded", this.addPet, this)
      this.input.keyboard!.off("keydown-E", enterTouchedShop)
      this.game.events.off("enter-shop", enterFromPanel)
      this.input.keyboard!.off("keydown-O", readSign)
      this.game.events.off("close-guidepost", closeSign)
    })

    // stay frozen behind the loading screen until React says it's gone
    this.freezePlayer()
    this.game.events.once("loading-done", this.unfreezePlayer, this)
    this.game.events.once("loading-done", this.showWelcome, this)
    this.events.once("shutdown", () => {
      this.game.events.off("loading-done", this.unfreezePlayer, this)
      this.game.events.off("loading-done", this.showWelcome, this)
    })

    this.game.events.emit("scene-ready")
  }

  nearestGuidepost() {
    const { x, y } = this.player
    return this.guideposts.find(
      (sign) => Phaser.Math.Distance.Between(x, y, sign.x, sign.y) <
        (GUIDEPOST_REACH_OVERRIDES[sign.shopKey] ?? GUIDEPOST_REACH)
    )
  }

  // greets the player once per game session, frozen in place until the balloon is gone
  showWelcome() {
    const { gameSessionId, welcomedSessionId, updateWelcomedSessionId } =
      useSessionId.getState()
    if (welcomedSessionId === gameSessionId) return
    updateWelcomedSessionId(gameSessionId)

    this.freezePlayer()
    this.time.delayedCall(WELCOME_DELAY_MS, () => {
      this.welcome = new SpeechBubble({
        scene: this,
        target: this.player,
        text: WELCOME_TEXT,
        depth: UI_DEPTH,
        onClose: () => {
          this.welcome = null
          this.unfreezePlayer()
        },
      })
    })
  }

  loadPet(pet: ItemTypes) {
    const loaded = () => this.game.events.emit("pet-loaded", pet)
    if (this.textures.exists(pet.sprite_key)) return loaded()
    this.load.atlas(pet.sprite_key, pet.textureURL, pet.atlasURL)
    this.load.once("complete", loaded)
    this.load.start()
  }

  addPet(pet: ItemTypes) {
    this.pet?.destroy()
    this.registry.set("petAtHome", false)
    this.pet = new Pet(this, this.player.x + 30, this.player.y, pet.sprite_key)
  }

  freezePlayer() {
    this.input.keyboard!.resetKeys()
    this.input.keyboard!.enabled = false
    this.input.keyboard!.disableGlobalCapture()
    this.player.setVelocity(0, 0)
    this.shops.forEach((entry) => entry.prompt?.setShown(false))
  }

  unfreezePlayer() {
    this.input.keyboard!.enabled = true
    this.input.keyboard!.enableGlobalCapture()
    this.shops.forEach((entry) => entry.prompt?.setShown(entry.touched))
  }

  fitCameraToScreen() {
    const { width, height } = this.scale.gameSize
    const zoom = Math.max(
      width / this.map.widthInPixels,
      height / this.map.heightInPixels
    )
    this.cameras.main.setZoom(zoom)
  }

  update() {
    this.player.update()
    if (this.registry.get("petAtHome") !== true) this.pet?.follow(this.player)
    this.welcome?.follow()

    const sign = this.input.keyboard!.enabled ? this.nearestGuidepost() : undefined
    if (sign) this.signPrompt.showAt(sign.x, sign.y)
    else this.signPrompt.hide()
  }
}
