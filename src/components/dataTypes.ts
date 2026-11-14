export type ItemTypes = {
  shop_id: number | null;
  external_variant_id: number | null
  sprite_key: string
  textureURL: string
  atlasURL: string
  active: boolean
}

export type ItemActionsTypes = {
  updateShop_id: (shop_id: ItemTypes['shop_id']) => void
  updateExternal_variant_id: (external_variant_id: ItemTypes['external_variant_id']) => void
  updateSprite_key: (sprite_key: ItemTypes['sprite_key']) => void
  updateTextureURL: (textureURL: ItemTypes['textureURL']) => void
  updateAtlasURL: (atlasURL: ItemTypes['atlasURL']) => void
  updateActive: (active: ItemTypes['active']) => void
}

export type GameSessionTypes = {
  equipped_item_slug: string,
  amountSpend: number,
}

export type GameActionsTypes = {
  updateEquipped_item_slug: (equipped_item_slug: GameSessionTypes['equipped_item_slug']) => void
  updateCredits: (amountSpend: GameSessionTypes['amountSpend']) => void
}

export type GameSessionInventoryTypes = {
  inventory: ItemTypes[]
  credits: number
}

export type SessionIdTypes = {
  gameSessionId: string | null
  shopSessionId: string | null
}

export type SessionIdActionsTypes = {
  updateGameSessionId: (gameSessionId: SessionIdTypes['gameSessionId']) => void
  updateShopSessionId: (shopSessionId: SessionIdTypes['shopSessionId']) => void
}

export type PlayerTypes = {
  scene: { matter: { world: Phaser.Physics.Matter.World } }
  x: number
  y: number
  texture: string
  frame: string
  isStatic?: boolean
}

export type ResourceTypes = {
  frame: string
  x: number
  y: number
  radius?: number
  collider?: { width: number, height: number }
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
  position: { x: number, y: number }
}

export type ShopRowTypes = {
  id: number
  config: ShopConfigTypes
}

export type ShopTypes = ShopConfigTypes & {
  id: ShopRowTypes['id']
}


// a rectangle in interior-image pixels, measured from its top-left corner
export type RectTypes = {
  x: number
  y: number
  width: number
  height: number
}

// one piece of furniture or decor, drawn from the interior's atlas with its origin at the
// bottom centre: (x, y) is where it stands on the floor
export type InteriorItemTypes = {
  frame: string
  x: number
  y: number
  // 'wall' and 'floor' pieces never block and always draw under the player;
  // anything else is depth-sorted against the player by y
  layer?: 'wall' | 'floor'
  // the blocked footprint, measured up from (x, y)
  collider?: { width: number, height: number }
}

// the overlays the house opens over the game
export type HousePanelTypes = 'contact' | 'about'

// a spot the player walks into and presses O at: the shop's checkout kiosk, or one of the
// house's panels. The prompt is drawn at (x, y) in interior-image pixels.
export type InteriorInteractionTypes = {
  kind: 'checkout' | HousePanelTypes
  area: RectTypes
  prompt: { x: number, y: number, text: string }
}

export type ShopInteriorTypes = {
  room: { key: string, url: string }
  items: { key: string, textureURL: string, atlasURL: string, list: InteriorItemTypes[] }
  spawn: { x: number, y: number }
  exit: RectTypes
  interactions: InteriorInteractionTypes[]
  walls: RectTypes[]
}

export type ShopFrameTypes = {
  name: string
  shopId: ShopTypes['id']
  shopLink: string
  provider: ShopTypes['provider']
}
