import type { InteriorResourcesTypes, ResourceTypes, ShopTypes } from "../dataTypes";

const FENCE_STEP = 61
const FENCE_SIDE_STEP = 27

const fenceRow = (facing: 'north' | 'south', fromX: number, count: number, y: number): ResourceTypes[] =>
    Array.from({ length: count }, (_, i) => ({
        frame: `fence-${facing}`,
        x: fromX + i * FENCE_STEP,
        y,
        collider: { width: FENCE_STEP, height: 10 },
    }))

const fenceColumn = (facing: 'east' | 'west', x: number, fromY: number, count: number): ResourceTypes[] =>
    Array.from({ length: count }, (_, i) => ({
        frame: `fence-${facing}`,
        x,
        y: fromY + i * FENCE_SIDE_STEP,
        collider: { width: 10, height: FENCE_SIDE_STEP },
    }))

const QUINCUNX_STEP_X = 34
const QUINCUNX_STEP_Y = 22

// quincunx arragement
const quincunx = (frame: string, fromX: number, toX: number, fromY: number, rows: number, shiftFirstRow = false, scale?: number): ResourceTypes[] =>
    Array.from({ length: rows }, (_, row) => {
        const startX = fromX + ((row + (shiftFirstRow ? 1 : 0)) % 2) * (QUINCUNX_STEP_X / 2)
        const count = Math.floor((toX - startX) / QUINCUNX_STEP_X) + 1
        return Array.from({ length: count }, (_, i) => ({
            frame,
            x: startX + i * QUINCUNX_STEP_X,
            y: fromY + row * QUINCUNX_STEP_Y,
            scale,
        }))
    }).flat()

// flower beds are ground decoration: the player walks through them and is always drawn on top
const flowerBed = (fromX: number, toX: number, fromY: number, rows: number): ResourceTypes[] =>
    quincunx('flower-bush', fromX, toX, fromY, rows).map((flower) => ({ ...flower, ground: true }))

// the trunk is about 24px wide at the base, which is where a tree's origin sits
const TREE_RADIUS = 10
// raised so the circle sits on the trunk instead of half below the tree's feet
const TREE_COLLIDER_OFFSET = 8
const LAMP_COLLIDER_OFFSET = 8

export const resourcesData: ResourceTypes[] = [
    { frame: 'tree', x: 120, y: 100, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    { frame: 'tree', x: 220, y: 550, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    { frame: 'tree', x: 220, y: 100, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    { frame: 'tree', x: 240, y: 400, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    { frame: 'tree', x: 700, y: 220, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    { frame: 'tree', x: 730, y: 420, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    { frame: 'tree', x: 730, y: 600, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    { frame: 'tree', x: 940, y: 280, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    { frame: 'tree', x: 940, y: 380, radius: TREE_RADIUS, colliderOffsetY: TREE_COLLIDER_OFFSET },
    
    ...fenceRow('south', 40, 1, 252),
    ...fenceRow('south', 40, 2, 310),
    ...fenceRow('south', 40, 1, 485),
    ...fenceColumn('west', 70, 90, 7),
    ...fenceColumn('west', 270, 90, 7),
    ...fenceRow('south', 180, 2, 485),
    ...fenceRow('south', 301, 3, 252),
    ...fenceRow('south', 301, 3, 252),
    ...fenceRow('north', 106, 3, 60),
    ...fenceRow('south', 680, 3, 252),
    ...fenceRow('north', 106, 3, 60),
    ...fenceRow('south', 680, 3, 252),
    ...fenceRow('north', 711, 3, 380),
    ...fenceColumn('west', 680, 407, 8),

    ...flowerBed(18, 190, 332, 6),
    ...flowerBed(80, 110, 100, 8),
    ...flowerBed(300, 440, 120, 5),
    ...flowerBed(680, 750, 270, 2),
    ...flowerBed(750, 910, 120, 5),

    { frame: 'fountain', x: 480, y: 432, collider: { width: 104, height: 74 } },

    { frame: 'lamp-post', x: 412, y: 386, radius: 6, colliderOffsetY: LAMP_COLLIDER_OFFSET },
    { frame: 'lamp-post', x: 548, y: 386, radius: 6, colliderOffsetY: LAMP_COLLIDER_OFFSET },
    { frame: 'lamp-post', x: 290, y: 360, radius: 6, colliderOffsetY: LAMP_COLLIDER_OFFSET },
    { frame: 'lamp-post', x: 290, y: 480, radius: 6, colliderOffsetY: LAMP_COLLIDER_OFFSET },

    { frame: 'bench', x: 235, y: 460, scale: 1.2, collider: { width: 35, height: 70 }, colliderOffsetY: 30 },

    { frame: 'mailbox', x: 612, y: 306, collider: { width: 10, height: 6 } },

    { frame: 'lake', x: 840, y: 500, collider: { width: 250, height: 100 } },
   
    { frame: 'rocks', x: 700, y: 410, radius: 6, scale: 0.7 },
    { frame: 'rocks', x: 700, y: 430, radius: 6, scale: 0.7 },
    { frame: 'rocks', x: 700, y: 450, radius: 6, scale: 0.7 },
    { frame: 'rocks', x: 885, y: 380, radius: 6, scale: 0.7 },
    { frame: 'rocks', x: 910, y: 380, radius: 6, scale: 0.7 },
]

export const interiorResourcesData: Record<ShopTypes['sprite_key'], InteriorResourcesTypes> = {
    clothes_shop: {
        room: 'clothes-shop-room',
        items: [
            // on the back wall
            { frame: 'clothes-shop-window', x: 160, y: 70, layer: 'wall' },
            { frame: 'clothes-shop-window', x: 362, y: 70, layer: 'wall' },
            { frame: 'clothes-shop-hanger-sign', x: 256, y: 64, layer: 'wall' },
            { frame: 'clothes-shop-checkout-sign', x: 452, y: 62, layer: 'wall' },
            { frame: 'clothes-shop-mat', x: 256, y: 352, layer: 'floor' },

            // along the back: shelf, counter, shoes, self-checkout
            { frame: 'clothes-shop-shelf-front', x: 380, y: 156, collider: { width: 70, height: 40 } },
            { frame: 'clothes-shop-plant', x: 118, y: 116, collider: { width: 20, height: 10 } },
            { frame: 'clothes-shop-counter', x: 256, y: 150, collider: { width: 88, height: 40 } },
            { frame: 'clothes-shop-shoe-shelf-front', x: 62, y: 148, collider: { width: 68, height: 40 } },
            { frame: 'pet-shop-kiosk', x: 452, y: 151, collider: { width: 40, height: 46 } },

            // middle: racks; the kiosk's front is kept clear
            { frame: 'clothes-shop-rack-l', x: 188, y: 245, collider: { width: 80, height: 24 } },
            { frame: 'clothes-shop-table-c', x: 256, y: 236, collider: { width: 40, height: 18 } },
            { frame: 'clothes-shop-rack-r', x: 324, y: 245, collider: { width: 82, height: 24 } },
            { frame: 'clothes-shop-plant-b', x: 480, y: 236, collider: { width: 20, height: 10 } },

            // front: displays either side of the entrance
            { frame: 'clothes-shop-table-bl', x: 82, y: 326, collider: { width: 92, height: 22 } },
            { frame: 'clothes-shop-plant', x: 182, y: 330, collider: { width: 20, height: 10 } },
            { frame: 'clothes-shop-plant-b', x: 330, y: 330, collider: { width: 20, height: 10 } },
            { frame: 'clothes-shop-hat-stand', x: 382, y: 326, collider: { width: 16, height: 10 } },
            { frame: 'clothes-shop-mannequins', x: 448, y: 328, collider: { width: 64, height: 22 } },
        ],
    },
    pet_shop: {
        room: 'pet-shop-room',
        items: [
            // on the back wall
            { frame: 'clothes-shop-window', x: 150, y: 70, layer: 'wall' },
            { frame: 'clothes-shop-window', x: 362, y: 70, layer: 'wall' },
            { frame: 'pet-shop-sign', x: 256, y: 64, layer: 'wall' },
            { frame: 'pet-shop-checkout-sign', x: 452, y: 62, layer: 'wall' },
            { frame: 'pet-shop-rug', x: 256, y: 288, layer: 'floor' },
            { frame: 'pet-shop-mat', x: 256, y: 350, layer: 'floor' },

            // along the back: food shelf, aquarium, conveyor belt and self-checkout
            { frame: 'pet-shop-food-shelf', x: 78, y: 148, collider: { width: 104, height: 46 } },
            { frame: 'pet-shop-aquarium', x: 256, y: 151, collider: { width: 80, height: 40 } },
            { frame: 'pet-shop-belt', x: 411, y: 151, collider: { width: 36, height: 16 } },
            { frame: 'pet-shop-kiosk', x: 452, y: 151, collider: { width: 40, height: 46 } },

            // middle
            { frame: 'pet-shop-cat-tree', x: 60, y: 251, collider: { width: 60, height: 24 } },
            { frame: 'pet-shop-dog-beds', x: 187, y: 236, collider: { width: 100, height: 24 } },
            { frame: 'pet-shop-hamster-table', x: 334, y: 241, collider: { width: 50, height: 20 } },
            { frame: 'pet-shop-plant-big', x: 386, y: 236, collider: { width: 20, height: 10 } },
            { frame: 'pet-shop-plant', x: 481, y: 238, collider: { width: 20, height: 10 } },

            // front: either side of the entrance
            { frame: 'pet-shop-plant-big', x: 35, y: 333, collider: { width: 20, height: 10 } },
            { frame: 'pet-shop-toy-shelf', x: 109, y: 331, collider: { width: 92, height: 22 } },
            { frame: 'pet-shop-plant', x: 181, y: 330, collider: { width: 20, height: 10 } },
            { frame: 'pet-shop-plant', x: 328, y: 331, collider: { width: 20, height: 10 } },
            { frame: 'pet-shop-bowl-stand', x: 404, y: 330, collider: { width: 56, height: 16 } },
            { frame: 'pet-shop-bird-cage', x: 468, y: 333, collider: { width: 24, height: 12 } },
        ],
    },
    arcade_shop: {
        room: 'arcade-shop-room',
        items: [
            // on the back wall
            { frame: 'arcade-shop-window', x: 149, y: 71, layer: 'wall' },
            { frame: 'arcade-shop-window', x: 360, y: 71, layer: 'wall' },
            { frame: 'arcade-shop-sign', x: 256, y: 70, layer: 'wall' },
            { frame: 'arcade-shop-rug', x: 165, y: 253, layer: 'floor' },
            { frame: 'arcade-shop-mat', x: 256, y: 350, layer: 'floor' },

            // along the back: arcade cabinets, prize case and plush shelf
            { frame: 'arcade-shop-cabinet-space', x: 48, y: 143, collider: { width: 44, height: 34 } },
            { frame: 'arcade-shop-cabinet-jump', x: 105, y: 150, collider: { width: 46, height: 40 } },
            { frame: 'arcade-shop-cabinet-race', x: 163, y: 149, collider: { width: 46, height: 40 } },
            { frame: 'arcade-shop-prize-case', x: 256, y: 154, collider: { width: 80, height: 46 } },
            { frame: 'arcade-shop-plush-shelf', x: 337, y: 136, collider: { width: 76, height: 28 } },

            // middle
            { frame: 'arcade-shop-stool', x: 374, y: 231, collider: { width: 16, height: 10 } },
            { frame: 'arcade-shop-table', x: 406, y: 231, collider: { width: 20, height: 10 } },
            { frame: 'arcade-shop-stool', x: 440, y: 231, collider: { width: 16, height: 10 } },
            { frame: 'arcade-shop-plant', x: 480, y: 222, collider: { width: 20, height: 10 } },

            // front: either side of the entrance
            { frame: 'arcade-shop-plant-big', x: 37, y: 333, collider: { width: 20, height: 10 } },
            { frame: 'arcade-shop-gumball', x: 335, y: 333, collider: { width: 20, height: 10 } },
        ],
    },
    my_house: {
        room: 'my-house-room',
        items: [
            // on the back wall
            { frame: 'my-house-window', x: 84, y: 62, layer: 'wall' },
            { frame: 'my-house-jar-shelf', x: 182, y: 62, layer: 'wall' },
            { frame: 'my-house-painting', x: 318, y: 66, layer: 'wall' },
            { frame: 'my-house-window', x: 404, y: 62, layer: 'wall' },
            { frame: 'my-house-rug-bed', x: 404, y: 192, layer: 'floor' },
            { frame: 'my-house-rug-big', x: 254, y: 302, layer: 'floor' },
            { frame: 'my-house-mat', x: 256, y: 352, layer: 'floor' },

            // along the back: dining table, fireplace, bedroom corner
            { frame: 'my-house-dining', x: 84, y: 206, collider: { width: 85, height: 40 } },
            { frame: 'my-house-fireplace', x: 254, y: 138, collider: { width: 66, height: 18 } },
            { frame: 'my-house-bookshelf', x: 478, y: 132, collider: { width: 34, height: 14 } },
            { frame: 'my-house-nightstand', x: 450, y: 138, collider: { width: 22, height: 14 } },
            { frame: 'my-house-bed', x: 404, y: 172, collider: { width: 62, height: 48 } },
            { frame: 'my-house-plant', x: 486, y: 214, collider: { width: 20, height: 10 } },

            // middle: living room
            { frame: 'my-house-sofa', x: 254, y: 218, collider: { width: 74, height: 18 } },
            { frame: 'my-house-armchair', x: 330, y: 262, collider: { width: 26, height: 20 } },
            { frame: 'my-house-coffee-table', x: 256, y: 264, collider: { width: 46, height: 16 } },

            // front: the computer desk (about me) on the left; contact me is the mailbox outside
            { frame: 'my-house-sign-about', x: 122, y: 322, collider: { width: 6, height: 4 } },
            { frame: 'my-house-desk', x: 56, y: 330, collider: { width: 70, height: 26 } },
            { frame: 'my-house-plant-b', x: 474, y: 318, collider: { width: 20, height: 10 } },
            { frame: 'my-house-plant', x: 190, y: 330, collider: { width: 20, height: 10 } },
            { frame: 'my-house-plant-b', x: 322, y: 330, collider: { width: 20, height: 10 } },
        ],
    },
}
