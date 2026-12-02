import type PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin";
import Player from "../Entities/Player";
import type MainScene from "./MainScene";
import Pet from "../Entities/Pet";
import type { InteriorInteractionTypes, ItemTypes, InteriorResourcesTypes, RectTypes, ShopInteriorTypes, ShopTypes } from "../dataTypes";
import { useSessionId } from "../Hooks/store";
import { interiorResourcesData } from "./resourcesData";
import { shopInteriors } from "./shopInteriors";

const FADE_MS = 250

export default class StoreScene extends Phaser.Scene {
    matterCollision!: PhaserMatterCollisionPlugin
    shop!: ShopTypes
    interior!: ShopInteriorTypes
    resources!: InteriorResourcesTypes
    player!: Player
    pet: Pet | null = null
    prompt!: Phaser.GameObjects.Text
    // the interaction spot the player is standing in, if any
    active: InteriorInteractionTypes | null = null
    state: 'walking' | 'panel' | 'checkout' | 'leaving' = 'walking'
    checkoutPopup: Window | null = null

    constructor() { super('StoreScene') }

    init({ shop }: { shop: ShopTypes }) {
        this.shop = shop
        this.interior = shopInteriors[shop.sprite_key]
        this.resources = interiorResourcesData[shop.sprite_key]
        this.active = null
        this.state = 'walking'
        this.checkoutPopup = null
        this.pet = null
    }

    create() {
        const { spawn, exit, interactions, walls } = this.interior
        const { room, items } = this.resources

        this.add.image(0, 0, 'resources', room).setOrigin(0)
        items.forEach(({ frame, x, y, layer, collider }) => {
            this.add.image(x, y, 'resources', frame).setOrigin(0.5, 1).setDepth(layer === 'wall' ? 1 : layer === 'floor' ? 2 : y)
            if (collider) this.addRect({ x: x - collider.width / 2, y: y - collider.height, ...collider })
        })
        walls.forEach((rect) => this.addRect(rect))

        this.player = new Player({ scene: this, x: spawn.x, y: spawn.y, texture: this.registry.get('equippedItem').sprite_key, frame: 'south_frame_000' })
        this.player.inputKeys = this.input.keyboard!.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        }) as Record<string, Phaser.Input.Keyboard.Key>
        this.setFrozen(false)

        const mainPet = (this.scene.get('MainScene') as MainScene).pet
        if (mainPet) this.addPet({ sprite_key: mainPet.texture.key } as ItemTypes)

        // leave through the doorway
        this.onOverlap(this.addRect(exit, true), () => this.leaveShop())

        // spots to press O at (checkout kiosk, house desk), sharing one prompt
        this.prompt = this.add.text(0, 0, '', {
            fontSize: '12px',
            color: '#ffffff',
            backgroundColor: '#000000aa',
            padding: { x: 6, y: 4 }
        }).setOrigin(0.5).setDepth(100_000).setVisible(false)
        interactions.forEach((interaction) => this.onOverlap(
            this.addRect(interaction.area, true),
            () => { this.active = interaction; this.showPrompt() },
            () => { if (this.active === interaction) { this.active = null; this.prompt.setVisible(false) } }
        ))
        this.input.keyboard!.on('keydown-O', this.interact, this)
        this.game.events.on('close-panel', this.closePanel, this)
        this.game.events.on('pet-loaded', this.addPet, this)
        this.game.events.on('close-checkout', this.returnFromCheckout, this)

        // a shop with a checkout keeps a shop session open while the player is inside
        if (interactions.some(({ kind }) => kind === 'checkout')) {
            this.game.events.emit('open-shop-session', this.shop.id)
        }

        this.cameras.main.setBackgroundColor('#18171c')
        this.fitCameraToScreen()
        this.scale.on('resize', this.fitCameraToScreen, this)
        this.cameras.main.fadeIn(FADE_MS)

        // The checkout is cross-origin, so its own blur/minimize can't be watched; the game
        // window getting focus back means the player left the popup.
        window.addEventListener('focus', this.returnFromCheckout)

        this.events.once('shutdown', () => {
            this.scale.off('resize', this.fitCameraToScreen, this)
            this.game.events.off('close-panel', this.closePanel, this)
            this.game.events.off('pet-loaded', this.addPet, this)
            this.game.events.off('close-checkout', this.returnFromCheckout, this)
            window.removeEventListener('focus', this.returnFromCheckout)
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
        this.game.events.emit('checkout-closed')
    }

    returnFromCheckout = () => {
        if (this.state !== 'checkout') return
        this.closeCheckout()
        this.state = 'walking'
        this.setFrozen(false)
        this.showPrompt()
    }

    // the data is top-left based; matter positions bodies by their centre
    addRect(rect: RectTypes, isSensor = false) {
        return this.matter.add.rectangle(rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width, rect.height, { isStatic: true, isSensor })
    }

    onOverlap(zone: MatterJS.BodyType, onStart: () => void, onEnd?: () => void) {
        const pair = { objectA: this.player.playerCollider, objectB: zone }
        this.matterCollision.addOnCollideStart({ ...pair, callback: onStart })
        if (onEnd) this.matterCollision.addOnCollideEnd({ ...pair, callback: onEnd })
    }

    hasCredits() {
        return (this.registry.get('credits') ?? 0) > 0
    }

    showPrompt() {
        if (!this.active || this.state !== 'walking') return
        const { kind, prompt } = this.active
        const text = kind === 'checkout' && !this.hasCredits() ? 'You have no credits to checkout' : prompt.text
        this.prompt.setPosition(prompt.x, prompt.y).setText(text).setVisible(true)
    }

    interact() {
        if (!this.active || this.state !== 'walking') return
        const { kind } = this.active

        if (kind !== 'checkout') {
            // React draws the panel and emits 'close-panel' when it's closed
            this.state = 'panel'
            this.setFrozen(true)
            this.game.events.emit('open-panel', kind)
            return
        }

        if (!this.hasCredits()) return
        const sessionId = useSessionId.getState().shopSessionId
        if (!sessionId) {
            this.prompt.setText('Checkout is loading, try again')
            return
        }
        // window.open has to run inside the key handler or the browser blocks it
        const { availWidth, availHeight } = window.screen
        this.checkoutPopup = window.open(
            `${this.shop.shop_link}?shop_session_id=${sessionId}`,
            `${this.shop.sprite_key}-checkout`,
            `popup,left=0,top=0,width=${availWidth},height=${availHeight}`
        )
        if (!this.checkoutPopup) return
        this.state = 'checkout'
        this.setFrozen(true)
        this.game.events.emit('checkout-open')
    }

    closePanel() {
        if (this.state !== 'panel') return
        this.state = 'walking'
        this.setFrozen(false)
        this.showPrompt()
    }

    leaveShop() {
        if (this.state !== 'walking') return
        this.state = 'leaving'
        this.setFrozen(true)
        this.cameras.main.fadeOut(FADE_MS)
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.game.events.emit('close-shop-session')
            this.scene.wake('MainScene')
            this.scene.stop()
        })
    }

    // Global capture is released too, so W/A/S/D can be typed into React panels.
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

    // Same zoom as the outside world; the room is centred on any axis it fits on screen,
    // otherwise the camera scrolls with the player.
    fitCameraToScreen() {
        const camera = this.cameras.main
        const zoom = this.scene.get('MainScene').cameras.main.zoom
        const room = this.textures.getFrame('resources', this.resources.room)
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
        if (this.state === 'walking') this.player.update()
        this.pet?.follow(this.player)
    }
}
