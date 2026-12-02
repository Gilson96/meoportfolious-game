import type { ShopInteriorTypes, ShopTypes } from "../dataTypes";

// An interior is an empty room picture (walls, floor, doorway) plus furniture sprites, both from
// the resources atlas and listed in interiorResourcesData, so the player can walk behind tall pieces. All art is 1 art pixel = 1 game pixel,
// like the outside world. Keyed by the shop's sprite_key; a shop without an entry can't be entered.
export const shopInteriors: Record<ShopTypes['sprite_key'], ShopInteriorTypes> = {
    clothes_shop: {
        spawn: { x: 256, y: 300 },
        // the open doorway in the bottom wall
        exit: { x: 214, y: 362, width: 84, height: 22 },
        interactions: [
            {
                kind: 'checkout',
                area: { x: 428, y: 100, width: 48, height: 76 },
                prompt: { x: 432, y: 194, text: 'Press O to checkout' },
            },
        ],
        walls: [
            { x: 0, y: 0, width: 512, height: 100 },
            { x: 0, y: 0, width: 14, height: 384 },
            { x: 498, y: 0, width: 14, height: 384 },
            { x: 0, y: 333, width: 212, height: 51 },
            { x: 300, y: 333, width: 212, height: 51 },
        ],
    },
    pet_shop: {
        spawn: { x: 256, y: 300 },
        exit: { x: 214, y: 362, width: 84, height: 22 },
        interactions: [
            {
                kind: 'checkout',
                area: { x: 428, y: 100, width: 48, height: 76 },
                prompt: { x: 432, y: 194, text: 'Press O to checkout' },
            },
        ],
        walls: [
            { x: 0, y: 0, width: 512, height: 100 },
            { x: 0, y: 0, width: 14, height: 384 },
            { x: 498, y: 0, width: 14, height: 384 },
            { x: 0, y: 333, width: 212, height: 51 },
            { x: 300, y: 333, width: 212, height: 51 },
        ],
    },
    arcade_shop: {
        spawn: { x: 256, y: 300 },
        exit: { x: 214, y: 362, width: 84, height: 22 },
        interactions: [
            {
                kind: 'checkout',
                area: { x: 428, y: 100, width: 48, height: 76 },
                prompt: { x: 432, y: 194, text: 'Press O to checkout' },
            },
        ],
        walls: [
            { x: 0, y: 0, width: 512, height: 108 },
            { x: 0, y: 0, width: 14, height: 384 },
            { x: 498, y: 0, width: 14, height: 384 },
            { x: 0, y: 333, width: 212, height: 51 },
            { x: 300, y: 333, width: 212, height: 51 },
        ],
    },
    my_house: {
        spawn: { x: 256, y: 300 },
        exit: { x: 214, y: 362, width: 84, height: 22 },
        interactions: [
            {
                kind: 'about',
                area: { x: 14, y: 262, width: 124, height: 71 },
                prompt: { x: 96, y: 250, text: 'Press O to read about me' },
            },
        ],
        walls: [
            { x: 0, y: 0, width: 512, height: 122 },
            { x: 0, y: 0, width: 14, height: 384 },
            { x: 498, y: 0, width: 14, height: 384 },
            { x: 0, y: 333, width: 212, height: 51 },
            { x: 300, y: 333, width: 212, height: 51 },
        ],
    },
}
