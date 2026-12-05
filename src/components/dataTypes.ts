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
  welcomedSessionId: string | null
}

export type SessionIdActionsTypes = {
  updateGameSessionId: (gameSessionId: SessionIdTypes["gameSessionId"]) => void
  updateShopSessionId: (shopSessionId: SessionIdTypes["shopSessionId"]) => void
  updateWelcomedSessionId: (
    welcomedSessionId: SessionIdTypes["welcomedSessionId"]
  ) => void
}

type PointTypes = { x: number; y: number }

type RectTypes = PointTypes & { width: number; height: number }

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
  cv_url: string | null
}

export type ShopInfoTypes = {
  title: string
  tagline: string
  pitch: string
  built: SkillTypes[]
  skills: string[] | null
}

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
