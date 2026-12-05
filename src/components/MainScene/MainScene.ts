import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin"
import Player from "../Entities/Player"
import Pet from "../Entities/Pet"
import Shop from "../Entities/Shop"
import type { ItemTypes, ShopTypes, WorldLayoutTypes } from "../dataTypes"
import { useSessionId } from "../Hooks/store"
import { addInfoBadge, addPrompt, asset, FADE_MS, setFrozen, setPromptShown, uiMeta, UI_DEPTH } from "./sceneUtils"

const WELCOME_DELAY_MS = 400
// about as long as the old balloon took to type its text out and linger
const WELCOME_SHOW_MS = 7000
// from the player's position up to the tip of the balloon's tail
const BALLOON_GAP = 34

type ShopEntry = {
  shop: Shop
  data: ShopTypes
  // shops with an info board are entered from its panel instead, so they have no prompt
  prompt: Phaser.GameObjects.Sprite | null
  touched: boolean
}

type Guidepost = { x: number; y: number; reach: number; shopKey: string }

export default class MainScene extends Phaser.Scene {
  matterCollision!: PhaserMatterCollisionPlugin
  player!: Player
  pet: Pet | null = null
  guideposts: Guidepost[] = []
  signPrompt!: Phaser.GameObjects.Sprite
  readingSign = false
  shops: ShopEntry[] = []
  // the map's size, from the baked ground image
  mapSize = { width: 0, height: 0 }

  constructor() {
    super("MainScene")
  }

  preload() {
    this.load.on("progress", (value: number) => this.game.events.emit("load-progress", value))
    Player.preload(this)
    Shop.preload(this)
    this.load.atlas("world", asset("World/world.png"), asset("World/world_atlas.json"))
    this.load.json("world-layout", asset("World/layout.json"))
    this.load.json("interiors", asset("Interiors/layout.json"))
    this.load.image("ground", asset("World/ground.webp"))
  }

  create() {
    const layout: WorldLayoutTypes = this.cache.json.get("world-layout")
    // every animation (trees, flowers, the fisherman, key prompts...) is defined in the world atlas
    this.anims.fromJSON((this.textures.get("world").customData as { anims: Phaser.Types.Animations.JSONAnimations }).anims)

    // the ground is Map/map.tmj's tiles baked into one image (one quad instead of one per tile)
    const ground = this.add.image(0, 0, "ground").setOrigin(0).setDepth(-1)
    const { width, height } = (this.mapSize = { width: ground.width, height: ground.height })
    // solid walls just outside the map, so the player can never leave it
    this.matter.world.setBounds(0, 0, width, height, 64)

    this.player = new Player(this, layout.spawn.x, layout.spawn.y, this.registry.get("equippedItem").sprite_key)

    const shopsData: ShopTypes[] = this.registry.get("shops")
    this.shops = shopsData.map((data) => {
      const config = layout.shops[data.sprite_key] ?? {}
      const shop = new Shop(this, data, config)
      const prompt = config.prompt ? addPrompt(this, config.prompt, shop.anchor.x, shop.anchor.y + 8) : null
      const entry: ShopEntry = { shop, data, prompt, touched: false }
      const touch = (touched: boolean) => () => {
        entry.touched = touched
        setPromptShown(entry.prompt, touched)
      }
      const pair = { objectA: this.player.playerCollider, objectB: shop }
      this.matterCollision.addOnCollideStart({ ...pair, callback: touch(true) })
      this.matterCollision.addOnCollideEnd({ ...pair, callback: touch(false) })
      return entry
    })

    // info boards: press O next to one to read what the shop is about
    this.guideposts = this.shops.flatMap(({ shop, data }) => {
      const board = layout.shops[data.sprite_key]?.board
      if (!board) return []
      const x = shop.anchor.x + board.x
      const y = shop.anchor.y + board.y
      const image = this.add.image(x, y, "world", `board-${data.sprite_key}`).setDepth(shop.depth + 1)
      addInfoBadge(this, x, y - image.displayHeight - 8, shop.depth + 2)
      return [{ x, y, reach: board.reach, shopKey: data.sprite_key }]
    })
    this.signPrompt = addPrompt(this, "read-board")

    // map decorations: a sprite each (its pivot is the frame's), plus a static body when solid. An
    // animated one starts at a random point, so neighbours never move in lockstep.
    layout.resources.forEach(({ frame, x, y, radius, collider, colliderOffsetY = 0, ground, depth, blend }) => {
      const anim = this.anims.get(frame)
      const sprite = this.add.sprite(x, y, "world", anim ? `${frame}-0` : frame).setDepth(depth ?? (ground ? 0 : y))
      if (blend === "add") sprite.setBlendMode(Phaser.BlendModes.ADD)
      if (anim) sprite.play({ key: frame, startFrame: Phaser.Math.Between(0, anim.frames.length - 1), delay: Phaser.Math.Between(0, anim.repeatDelay) })
      if (collider) this.matter.add.rectangle(x, y - colliderOffsetY, collider.width, collider.height, { isStatic: true })
      else if (radius) this.matter.add.circle(x, y - colliderOffsetY, radius, { isStatic: true })
    })

    this.cameras.main.setBounds(0, 0, width, height)
    this.cameras.main.startFollow(this.player, true)
    this.fitCameraToScreen()
    this.scale.on("resize", this.fitCameraToScreen, this)

    const enterShop = (entry: ShopEntry | undefined) => {
      if (!entry || !this.cache.json.get("interiors")[entry.data.sprite_key]) return
      this.freezePlayer()
      this.cameras.main.fadeOut(FADE_MS)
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

    // back from a shop interior: the camera is still faded out from going in
    this.events.on("wake", () => {
      this.cameras.main.fadeIn(FADE_MS)
      this.unfreezePlayer()
      // a pet left at home in My House stays there; one called back rejoins the player
      const petAtHome = this.registry.get("petAtHome") === true
      this.pet?.setVisible(!petAtHome)
      if (!petAtHome) this.pet?.setPosition(this.player.x + 30, this.player.y)
    })

    const keyboard = this.input.keyboard!
    const gameEvents: [string, (...args: never[]) => void][] = [
      ["enter-shop", enterFromPanel],
      ["close-guidepost", closeSign],
      ["pet-purchased", this.loadPet],
      ["pet-loaded", this.addPet],
    ]
    keyboard.on("keydown-E", enterTouchedShop)
    keyboard.on("keydown-O", readSign)
    gameEvents.forEach(([event, handler]) => this.game.events.on(event, handler, this))
    // stay frozen behind the loading screen until React says it's gone
    this.freezePlayer()
    this.game.events.once("loading-done", this.start, this)
    this.events.once("shutdown", () => {
      this.scale.off("resize", this.fitCameraToScreen, this)
      keyboard.off("keydown-E", enterTouchedShop)
      keyboard.off("keydown-O", readSign)
      gameEvents.forEach(([event, handler]) => this.game.events.off(event, handler, this))
      this.game.events.off("loading-done", this.start, this)
    })

    const ownedPet: ItemTypes | null = this.registry.get("ownedPet")
    if (ownedPet) this.loadPet(ownedPet)

    this.game.events.emit("scene-ready")
  }

  nearestGuidepost() {
    const { x, y } = this.player
    return this.guideposts.find((sign) => Phaser.Math.Distance.Between(x, y, sign.x, sign.y) < sign.reach)
  }

  // the loading screen is gone: greet the player once per game session, frozen until the balloon is gone
  start() {
    this.unfreezePlayer()
    const { gameSessionId, welcomedSessionId, updateWelcomedSessionId } = useSessionId.getState()
    if (welcomedSessionId === gameSessionId) return
    updateWelcomedSessionId(gameSessionId)

    this.freezePlayer()
    // the welcome balloon (speech-welcome in the world atlas); the player stays put while it shows
    const { x, y } = this.player
    const balloon = this.add
      .image(x, y - BALLOON_GAP, "world", "speech-welcome")
      .setScale(uiMeta(this).scale)
      .setDepth(UI_DEPTH)
      .setAlpha(0)
    this.tweens.chain({
      targets: balloon,
      tweens: [
        { alpha: 1, duration: 250, delay: WELCOME_DELAY_MS },
        { alpha: 0, y: balloon.y - 8, duration: 300, delay: WELCOME_SHOW_MS },
      ],
      onComplete: () => {
        balloon.destroy()
        this.unfreezePlayer()
      },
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
    setFrozen(this, this.player, true)
    this.shops.forEach((entry) => setPromptShown(entry.prompt, false))
  }

  unfreezePlayer() {
    setFrozen(this, this.player, false)
    this.shops.forEach((entry) => setPromptShown(entry.prompt, entry.touched))
  }

  fitCameraToScreen() {
    const { width, height } = this.scale.gameSize
    this.cameras.main.setZoom(Math.max(width / this.mapSize.width, height / this.mapSize.height))
  }

  update() {
    this.player.update()
    if (this.registry.get("petAtHome") !== true) this.pet?.follow(this.player)

    const sign = this.input.keyboard!.enabled ? this.nearestGuidepost() : undefined
    if (sign) this.signPrompt.setPosition(sign.x, sign.y)
    setPromptShown(this.signPrompt, !!sign)
  }
}
