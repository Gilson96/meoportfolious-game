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

export type ItemActionsTypes = {
  updateShop_id: (shop_id: ItemTypes["shop_id"]) => void
  updateExternal_variant_id: (
    external_variant_id: ItemTypes["external_variant_id"]
  ) => void
  updateSprite_key: (sprite_key: ItemTypes["sprite_key"]) => void
  updateTextureURL: (textureURL: ItemTypes["textureURL"]) => void
  updateAtlasURL: (atlasURL: ItemTypes["atlasURL"]) => void
  updateActive: (active: ItemTypes["active"]) => void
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

export type PlayerTypes = {
  scene: Phaser.Scene
  x: number
  y: number
  texture: string
  frame: string
  isStatic?: boolean
  colliderRadius?: number
}

export type ResourceTypes = {
  frame: string
  x: number
  y: number
  radius?: number
  // raises the collider above the sprite's origin (in world pixels) without moving the sprite
  colliderOffsetY?: number
  collider?: { width: number; height: number }
  ground?: boolean
  scale?: number
}

export type ShopConfigTypes = {
  sprite_key: string
  textureURL: string
  atlasURL: string
  provider: string
  shop_link: string
  password: string | null
  position: { x: number; y: number }
}

export type ShopRowTypes = {
  id: number
  config: ShopConfigTypes
}

export type ShopTypes = ShopConfigTypes & {
  id: ShopRowTypes["id"]
}

export type RectTypes = {
  x: number
  y: number
  width: number
  height: number
}

export type InteriorItemTypes = {
  frame: string
  x: number
  y: number
  layer?: "wall" | "floor"
  collider?: { width: number; height: number }
}

export type HousePanelTypes = "about"

export type ArcadeGameTypes = "snake" | "tic-tac-toe" | "memory"

export type InteriorInteractionTypes = {
  kind: "checkout" | "play" | HousePanelTypes
  // which arcade machine a "play" interaction starts
  game?: ArcadeGameTypes
  area: RectTypes
  prompt: { x: number; y: number; text: string }
}

export type InteriorResourcesTypes = {
  room: string
  items: InteriorItemTypes[]
}

export type ShopInteriorTypes = {
  spawn: { x: number; y: number }
  exit: RectTypes
  interactions: InteriorInteractionTypes[]
  walls: RectTypes[]
}
