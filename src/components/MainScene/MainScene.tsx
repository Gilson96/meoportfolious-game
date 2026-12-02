import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin";
import Player from "../Entities/Player";
import Pet from "../Entities/Pet";
import Resource from "../Entities/Resource";
import Shop from "../Entities/Shop";
import type { ItemTypes, ShopTypes } from "../dataTypes";
import { resourcesData } from "./resourcesData";
import { shopInteriors } from "./shopInteriors";
import { useGameSession } from "../Hooks/store";

const UI_DEPTH = 100_000

type ShopEntry = {
    shop: Shop;
    data: ShopTypes;
    prompt: Phaser.GameObjects.Text;
    touched: boolean;
};

export default class MainScene extends Phaser.Scene {
    matterCollision!: PhaserMatterCollisionPlugin;
    resources: Resource[] = [];
    player!: Player;
    pet: Pet | null = null;
    player2!: Player;
    shops: ShopEntry[] = [];
    mailboxPrompt: Phaser.GameObjects.Text | null = null;
    nearMailbox = false;
    // the contact panel (React) is open over the game
    panelOpen = false;
    map!: Phaser.Tilemaps.Tilemap;
    inputKeys!: Record<string, Phaser.Input.Keyboard.Key>;

    constructor() {
        super("MainScene")
    }

    preload() {
        this.load.on('progress', (value: number) => this.game.events.emit('load-progress', value))

        Player.preload(this)
        Shop.preload(this)
        Resource.preload(this)
        this.load.image('concrete_grass', '/assets/tiles/concrete_grass.png')
        this.load.tilemapTiledJSON('map', '/assets/map.tmj')
    }

    create() {
        // map
        const map = this.make.tilemap({ key: 'map' })
        this.map = map
        const concrete = map.addTilesetImage('concrete_grass', 'concrete_grass')
        map.createLayer('Base', concrete!, 0, 0)

        // player
        this.player = new Player({ 
            scene: this, 
            x: 700, 
            y: 300, 
            texture: useGameSession.getState().equipped_item_slug.length === 0? this.registry.get('equippedItem').sprite_key : useGameSession.getState().equipped_item_slug, 
            frame: 'south_frame_000' 
        });
        this.player.inputKeys = this.input.keyboard!.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        }) as Record<string, Phaser.Input.Keyboard.Key>;

        // shops
        const shopsData: ShopTypes[] = this.registry.get('shops')
        this.shops = shopsData.map((shopData) => {
            const shop = new Shop({ scene: this, x: shopData.position.x, y: shopData.position.y, shop: shopData })
            const prompt = this.add.text(shop.x, shop.y + 20, 'Press E to enter shop', {
                fontSize: '12px',
                color: '#ffffff',
                backgroundColor: '#000000aa',
                padding: { x: 6, y: 4 }
            }).setOrigin(0.5).setDepth(UI_DEPTH).setVisible(false)
            return { shop, data: shopData, prompt, touched: false }
        })

        // resources
        this.resources = resourcesData.map((resource) => new Resource({ scene: this, resource }))
        this.resources.find((resource) => resource.frame.name === 'mailbox')?.addMailbox(this)

        // set bounds to camera and follows the sprite
        this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels)
        this.cameras.main.startFollow(this.player, true)
        this.fitCameraToScreen()
        this.scale.on('resize', this.fitCameraToScreen, this)
        this.events.once('shutdown', () => this.scale.off('resize', this.fitCameraToScreen, this))

        // player and shops collisions
        this.shops.forEach((entry) => {
            this.matterCollision?.addOnCollideStart({
                objectA: this.player.playerCollider,
                objectB: entry.shop,
                callback: () => {
                    entry.touched = true
                    entry.prompt.setVisible(true)
                }
            })

            this.matterCollision?.addOnCollideEnd({
                objectA: this.player.playerCollider,
                objectB: entry.shop,
                callback: () => {
                    entry.touched = false
                    entry.prompt.setVisible(false)
                }
            })
        })

        const enterShop = () => {
            const entry = this.shops.find((s) => s.touched)
            if (!entry || !shopInteriors[entry.data.sprite_key]) return

            this.freezePlayer()
            this.cameras.main.fadeOut(250)
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.sleep()
                this.scene.launch('StoreScene', { shop: entry.data })
            })
        }

        this.input.keyboard!.on('keydown-E', enterShop)

        // back from a shop interior: the camera is still faded out from going in
        this.events.on('wake', () => {
            this.cameras.main.fadeIn(250)
            this.unfreezePlayer()
        })

        this.input.keyboard!.on('keydown-O', this.openContact, this)

        this.game.events.on('close-panel', this.closeContact, this)
        this.game.events.on('pet-purchased', this.loadPet, this)
        this.game.events.on('pet-loaded', this.addPet, this)
        this.events.once('shutdown', () => {
            this.game.events.off('pet-purchased', this.loadPet, this)
            this.game.events.off('pet-loaded', this.addPet, this)
            this.game.events.off('close-panel', this.closeContact, this)
            this.input.keyboard!.off('keydown-E', enterShop)
            this.input.keyboard!.off('keydown-O', this.openContact, this)
        })

        // stay frozen behind the loading screen until React says it's gone
        this.freezePlayer()
        this.game.events.once('loading-done', this.unfreezePlayer, this)
        this.events.once('shutdown', () => this.game.events.off('loading-done', this.unfreezePlayer, this))

        this.game.events.emit('scene-ready')
    }

    loadPet(pet: ItemTypes) {
        const loaded = () => this.game.events.emit('pet-loaded', pet)
        if (this.textures.exists(pet.sprite_key)) return loaded()
        const toPath = (url: string) => new URL(url, window.location.origin).pathname
        this.load.atlas(pet.sprite_key, toPath(pet.textureURL), toPath(pet.atlasURL))
        this.load.once('complete', loaded)
        this.load.start()
    }

    addPet(pet: ItemTypes) {
        this.pet = new Pet(this, this.player.x + 30, this.player.y, pet.sprite_key)
    }

    // React draws the panel and says 'close-panel' when it's closed
    openContact() {
        if (!this.nearMailbox || this.panelOpen) return
        this.panelOpen = true
        this.freezePlayer()
        this.game.events.emit('open-panel', 'contact')
    }

    closeContact() {
        if (!this.panelOpen) return
        this.panelOpen = false
        this.unfreezePlayer()
    }

    // Also lets go of W/A/S/D: Phaser stops their default action page-wide, which would
    // keep them out of the contact form's fields.
    freezePlayer() {
        this.input.keyboard!.resetKeys()
        this.input.keyboard!.enabled = false
        this.input.keyboard!.disableGlobalCapture()
        this.player.setVelocity(0, 0)
        this.shops.forEach((entry) => entry.prompt.setVisible(false))
        this.mailboxPrompt?.setVisible(false)
    }

    unfreezePlayer() {
        this.input.keyboard!.enabled = true
        this.input.keyboard!.enableGlobalCapture()
        this.shops.forEach((entry) => entry.prompt.setVisible(entry.touched))
        this.mailboxPrompt?.setVisible(this.nearMailbox)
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
        this.player.update();
        this.pet?.follow(this.player)
    }

}