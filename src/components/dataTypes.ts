import type { ReactNode } from "react"
import type Shop from "./Entities/Shop"
export type ItemTypes = {
  id?: number
  shop_id: number | null
  external_variant_id: number | null
  sprite_key: string
  textureURL: string
  atlasURL: string
  active: boolean
  type?: "outfit" | "pet"
}

export type GameSessionTypes = {
  equipped_item_slug: string
  amountSpend: number
}

export type GameActionsTypes = {
  updateEquipped_item_slug: (
    equipped_item_slug: GameSessionTypes["equipped_item_slug"]
  ) => void
  updateCredits: (amountSpend: GameSessionTypes["amountSpend"]) => void
}

export type GameSessionInventoryTypes = {
  inventory: ItemTypes[]
  credits: number
  equipped_pet_id?: number | null
  purchased?: string[]
}

export type SessionIdTypes = {
  gameSessionId: string | null
  shopSessionId: string | null
  shopPurchaseToken: string | null
  welcomedSessionId: string | null
}

export type SessionIdActionsTypes = {
  updateGameSessionId: (gameSessionId: SessionIdTypes["gameSessionId"]) => void
  updateShopSessionId: (
    shopSessionId: SessionIdTypes["shopSessionId"],
    shopPurchaseToken?: SessionIdTypes["shopPurchaseToken"]
  ) => void
  updateWelcomedSessionId: (
    welcomedSessionId: SessionIdTypes["welcomedSessionId"]
  ) => void
}

export type PointTypes = { x: number; y: number }

export type RectTypes = PointTypes & { width: number; height: number }

type SizeTypes = { width: number; height: number }

type ShopConfigTypes = {
  sprite_key: string
  textureURL: string
  atlasURL: string
  provider: string
  shop_link: string
  password: string | null
  position: PointTypes
}

export type ShopRowTypes = {
  id: number
  config: ShopConfigTypes
}

export type ShopTypes = ShopConfigTypes & {
  id: ShopRowTypes["id"]
}

export type HousePanelTypes = "about"


type SkillTypes = { name: string; icon: string }

export type AboutMeTypes = {
  name: string
  role: string
  about: string[]
  skills: SkillTypes[]
  about_the_game: AboutTheGameTypes
}

type AboutGameItemTypes = {
  name: string
  description: string
  url: string | null
  icon: string
}

type AboutTheGameTypes = {
  intro: string
  sections: { title: string; items: AboutGameItemTypes[] }[]
  outro: string | null
}

export type ShopInfoTypes = {
  title: string
  tagline: string
  pitch: string
  built: SkillTypes[]
  skills: string[] | null
}

export type ShopInfoMapTypes = Record<string, ShopInfoTypes>

export type ArcadeGameTypes = "snake" | "tic-tac-toe" | "memory"


type ResourceTypes = PointTypes & {
  frame: string
  radius?: number
  collider?: SizeTypes
  colliderOffsetY?: number
  ground?: boolean
  depth?: number
  blend?: "add"
}

export type ShopLayoutTypes = {
  offsetY?: number
  prompt?: string
  board?: PointTypes & { reach: number }
  door?: PointTypes & { radius: number }
  wings?: RectTypes[]
}

export type WorldLayoutTypes = {
  spawn: PointTypes
  shops: Record<string, ShopLayoutTypes>
  resources: ResourceTypes[]
}

export type InteriorInteractionTypes = {
  kind: "checkout" | "play" | HousePanelTypes
  game?: ArcadeGameTypes
  hint: string
  area: RectTypes
  prompt: PointTypes
}

export type InteriorLayoutTypes = {
  spawn: PointTypes
  exit: RectTypes
  walls: RectTypes[]
  interactions: InteriorInteractionTypes[]
  furniture: (PointTypes & { frame: string; collider?: SizeTypes })[]
  badge?: PointTypes
  petRest?: PointTypes
  petPrompt?: PointTypes
}

export type ShopEntryTypes = {
  shop: Shop
  data: ShopTypes
  prompt: Phaser.GameObjects.Sprite | null
  touched: boolean
}

export type GuidepostTypes = PointTypes & { reach: number; shopKey: string }

export type ShopSceneStateTypes = "walking" | "panel" | "checkout" | "receiving" | "arcade" | "leaving"

export type CheckoutStateTypes = "open" | "receiving" | "closed"

export type ShopSceneDataTypes = { shop: ShopTypes }

export type UiMetaTypes = { scale: number; promptKeys: Record<string, string> }

export type WorldAtlasDataTypes = { anims: Phaser.Types.Animations.JSONAnimations; ui: UiMetaTypes }

export type ScaledGameObjectTypes = Phaser.GameObjects.GameObject & { scaleX?: number }

export type GameEventHandlersTypes = Record<string, (...args: never[]) => void>

export type WalkKeysTypes = Record<"up" | "down" | "left" | "right", Phaser.Input.Keyboard.Key>

export type FollowTargetTypes = Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.Depth

export type PipelineTextureTypes = Phaser.Renderer.WebGL.Wrappers.WebGLTextureWrapper

export type ItemPurchasedMessageTypes = {
  type: "item-purchased"
  credits: number
  purchased: string[]
}

export type GameSessionEventsPropsTypes = {
  onUpdate: () => void
  onPet: (pet: ItemTypes) => void
}

export type LoadingPhaseTypes = "welcome" | "loading"

export type LoadingPropsTypes = {
  intro: boolean
  percent: number
  ready: boolean
  error?: boolean
  onDone: () => void
}

export type HousePanelPropsTypes = {
  title: string
  onClose: () => void
  children: ReactNode
  size?: "md" | "lg"
}

export type PanelStatusPropsTypes = { failed: boolean }

export type AboutPanelPropsTypes = { onClose: () => void }

export type ShopInfoPanelPropsTypes = {
  shopKey: string
  onClose: () => void
  onEnter: (shopKey: string) => void
}

export type ArcadeOverlayPropsTypes = { game: ArcadeGameTypes; onClose: () => void }

export type SkillIconPropsTypes = { icon: string; className?: string }

export type SpeechTypes = Record<string, string>

export type SpeechBubbleOptionsTypes = {
  scene: Phaser.Scene
  target: Phaser.GameObjects.Components.Transform
  text: string
  depth: number
  typeSpeed?: number
  lingerMs?: number
  onClose?: () => void
}

export type JoystickDirectionTypes = { x: number; y: number }
