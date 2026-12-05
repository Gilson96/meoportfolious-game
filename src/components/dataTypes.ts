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
  // the game session that has already been greeted with the welcome speech
  welcomedSessionId: string | null
}

export type SessionIdActionsTypes = {
  updateGameSessionId: (gameSessionId: SessionIdTypes["gameSessionId"]) => void
  updateShopSessionId: (shopSessionId: SessionIdTypes["shopSessionId"]) => void
  updateWelcomedSessionId: (
    welcomedSessionId: SessionIdTypes["welcomedSessionId"]
  ) => void
}

export type PointTypes = { x: number; y: number }

export type RectTypes = PointTypes & { width: number; height: number }

type SizeTypes = { width: number; height: number }

export type ShopConfigTypes = {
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

// ---- panel text served by the backend (GET /about-me, GET /shop-info)

// icon names a logo in meoportfolious-assets/UI/skills; an unknown one shows no icon
export type SkillTypes = { name: string; icon: string }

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
  // short skill tags shown as text under the icons
  skills: string[] | null
}

export type ArcadeGameTypes = "snake" | "tic-tac-toe" | "memory"

// ---- layouts served by meoportfolious-assets (World/layout.json, Interiors/layout.json)

export type ResourceTypes = PointTypes & {
  frame: string
  radius?: number
  collider?: SizeTypes
  // raises the collider above the sprite's feet (in world pixels) without moving the sprite
  colliderOffsetY?: number
  // ground decoration: no collider, always drawn under the player
  ground?: boolean
  // drawn at this depth instead of its y (a lamp's glow sits just over its lamp)
  depth?: number
  blend?: "add"
}

// a shop's extras, relative to its centre (its backend position)
export type ShopLayoutTypes = {
  offsetY?: number
  // shops without an info board are entered with E: the id of their prompt (Source/prompts.json)
  prompt?: string
  // the info board's bottom-centre, and how close the player must be to read it
  board?: PointTypes & { reach: number }
  // only the door is solid (plus the wings), so the player can walk up to it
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
  // which arcade machine a "play" interaction starts
  game?: ArcadeGameTypes
  // its key prompt (Source/prompts.json), whose key also triggers it
  hint: string
  area: RectTypes
  prompt: PointTypes
}

export type InteriorLayoutTypes = {
  spawn: PointTypes
  exit: RectTypes
  walls: RectTypes[]
  interactions: InteriorInteractionTypes[]
  // drawn y-sorted with the player; the wall and floor decor is baked into the room image
  furniture: (PointTypes & { frame: string; collider?: SizeTypes })[]
  // a bobbing "i" above something to read
  badge?: PointTypes
  // My House only: where a pet left at home rests, and where the L prompt sits
  petRest?: PointTypes
  petPrompt?: PointTypes
}
