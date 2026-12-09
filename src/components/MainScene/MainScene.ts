import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin"
import Player from "../Entities/Player"
import Pet from "../Entities/Pet"
import Shop from "../Entities/Shop"
import SpeechBubble from "../Entities/SpeechBubble"
import type { GuidepostTypes, ItemTypes, ShopEntryTypes, ShopTypes, SpeechTypes, WorldAtlasDataTypes, WorldLayoutTypes } from "../dataTypes"
import { useSessionId } from "../Hooks/store"
import { addInfoBadge, addPrompt, asset, FADE_MS, setFrozen, setPromptShown, UI_DEPTH } from "./sceneUtils"

const WELCOME_DELAY_MS = 400
const MIN_VISIBLE_WIDTH = 360

export default class MainScene extends Phaser.Scene {
  matterCollision!: PhaserMatterCollisionPlugin
  player!: Player
  pet: Pet | null = null
  welcome: SpeechBubble | null = null
  guideposts: GuidepostTypes[] = []
  signPrompt!: Phaser.GameObjects.Sprite
  readingSign = false
  readingAbout = false
  shops: ShopEntryTypes[] = []
  mapSize = { width: 0, height: 0 }

  constructor() {
    super("MainScene")
  }

  preload() {
    const onProgress = (value: number) => this.game.events.emit("load-progress", value)
    this.load.on("progress", onProgress)
    this.load.once("complete", () => this.load.off("progress", onProgress))
    Player.preload(this)
    Shop.preload(this)
    this.load.atlas("world", asset("World/world.png"), asset("World/world_atlas.json"))
    this.load.json("world-layout", asset("World/layout.json"))
    this.load.json("interiors", asset("Interiors/layout.json"))
    this.load.json("speech", asset("Source/speech.json"))
    this.load.image("ground", asset("World/ground.webp"))
  }

  create() {
    const layout: WorldLayoutTypes = this.cache.json.get("world-layout")
    this.anims.fromJSON((this.textures.get("world").customData as WorldAtlasDataTypes).anims)

    const ground = this.add.image(0, 0, "ground").setOrigin(0).setDepth(-1)
    const { width, height } = (this.mapSize = { width: ground.width, height: ground.height })
    this.matter.world.setBounds(0, 0, width, height, 64)

    this.player = new Player(this, layout.spawn.x, layout.spawn.y, this.registry.get("equippedItem").sprite_key)

    const shopsData: ShopTypes[] = this.registry.get("shops")
    this.shops = shopsData.map((data) => {
      const config = layout.shops[data.sprite_key] ?? {}
      const shop = new Shop(this, data, config)
      const onTap = () => {
        if (this.input.keyboard!.enabled) enterShop(entry)
      }
      const prompt = config.prompt ? addPrompt(this, config.prompt, shop.anchor.x, shop.anchor.y + 8, onTap) : null
      const entry: ShopEntryTypes = { shop, data, prompt, touched: false }
      const touch = (touched: boolean) => () => {
        entry.touched = touched
        setPromptShown(entry.prompt, touched)
      }
      const pair = { objectA: this.player.playerCollider, objectB: shop }
      this.matterCollision.addOnCollideStart({ ...pair, callback: touch(true) })
      this.matterCollision.addOnCollideEnd({ ...pair, callback: touch(false) })
      return entry
    })

    this.guideposts = this.shops.flatMap(({ shop, data }) => {
      const board = layout.shops[data.sprite_key]?.board
      if (!board) return []
      const x = shop.anchor.x + board.x
      const y = shop.anchor.y + board.y
      const depth = Math.max(y, shop.depth + 1)
      const image = this.add.image(x, y, "world", `board-${data.sprite_key}`).setDepth(depth)
      addInfoBadge(this, x, y - image.displayHeight - 8, depth + 1)
      return [{ x, y, reach: board.reach, shopKey: data.sprite_key }]
    })
    this.signPrompt = addPrompt(this, "read-board", 0, 0, () => readSign())

    layout.resources.forEach(({ frame, x, y, radius, collider, colliderOffsetY = 0, ground, depth, blend }) => {
      const anim = this.anims.get(frame)
      const sprite = this.add.sprite(x, y, "world", anim ? `${frame}-0` : frame).setDepth(depth ?? (ground ? 0 : y))
      if (blend === "add") sprite.setBlendMode(Phaser.BlendModes.ADD)
      if (anim) sprite.play({ key: frame, startFrame: Phaser.Math.Between(0, anim.frames.length - 1), delay: Phaser.Math.Between(0, anim.repeatDelay) })
      if (collider) this.matter.add.rectangle(x, y - colliderOffsetY, collider.width, collider.height, { isStatic: true })
      else if (radius) this.matter.add.circle(x, y - colliderOffsetY, radius, { isStatic: true })
    })

    this.cameras.main.setBackgroundColor("#18171c")
    this.cameras.main.setBounds(0, 0, width, height)
    this.cameras.main.startFollow(this.player, true)
    this.fitCameraToScreen()
    this.scale.on("resize", this.fitCameraToScreen, this)

    const enterShop = (entry: ShopEntryTypes | undefined) => {
      if (!entry || !this.cache.json.get("interiors")[entry.data.sprite_key]) return
      this.freezePlayer()
      this.cameras.main.fadeOut(FADE_MS)
      this.cameras.main.once("camerafadeoutcomplete", () => {
        this.scene.sleep()
        this.scene.launch("StoreScene", { shop: entry.data })
      })
    }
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

    const openAbout = () => {
      if (!this.scene.isActive() || this.readingAbout) return
      this.readingAbout = true
      this.freezePlayer()
    }
    const closeAbout = () => {
      if (!this.readingAbout) return
      this.readingAbout = false
      this.unfreezePlayer()
    }

    this.events.on("wake", () => {
      this.cameras.main.fadeIn(FADE_MS)
      this.unfreezePlayer()
      const petAtHome = this.registry.get("petAtHome") === true
      this.pet?.setVisible(!petAtHome)
      if (!petAtHome) this.pet?.setPosition(this.player.x + 30, this.player.y)
    })

    const keyboard = this.input.keyboard!
    const gameEvents: [string, (...args: never[]) => void][] = [
      ["enter-shop", enterFromPanel],
      ["close-guidepost", closeSign],
      ["about-opened", openAbout],
      ["close-panel", closeAbout],
      ["pet-purchased", this.loadPet],
      ["pet-loaded", this.addPet],
    ]
    keyboard.on("keydown-E", enterTouchedShop)
    keyboard.on("keydown-O", readSign)
    gameEvents.forEach(([event, handler]) => this.game.events.on(event, handler, this))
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

  start() {
    this.unfreezePlayer()
    const { gameSessionId, welcomedSessionId, updateWelcomedSessionId } = useSessionId.getState()
    if (welcomedSessionId === gameSessionId) return
    updateWelcomedSessionId(gameSessionId)

    const text = (this.cache.json.get("speech") as SpeechTypes | undefined)?.welcome
    if (!text) return

    this.time.delayedCall(WELCOME_DELAY_MS, () => {
      this.welcome = new SpeechBubble({
        scene: this,
        target: this.player,
        text,
        depth: UI_DEPTH,
        onClose: () => {
          this.welcome = null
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
    setFrozen(this, this.player, true)
    this.shops.forEach((entry) => setPromptShown(entry.prompt, false))
  }

  unfreezePlayer() {
    setFrozen(this, this.player, false)
    this.shops.forEach((entry) => setPromptShown(entry.prompt, entry.touched))
  }

  fitCameraToScreen() {
    const { width, height } = this.scale.gameSize
    // Cover the screen, but on tall narrow screens don't zoom in so far that less than MIN_VISIBLE_WIDTH of the map is visible.
    const cover = Math.max(width / this.mapSize.width, height / this.mapSize.height)
    this.cameras.main.setZoom(Math.max(width / this.mapSize.width, Math.min(cover, width / MIN_VISIBLE_WIDTH)))
  }

  update() {
    this.player.update()
    if (this.registry.get("petAtHome") !== true) this.pet?.follow(this.player)
    this.welcome?.follow()

    const sign = this.input.keyboard!.enabled ? this.nearestGuidepost() : undefined
    if (sign) this.signPrompt.setPosition(sign.x, sign.y)
    setPromptShown(this.signPrompt, !!sign)
  }
}
