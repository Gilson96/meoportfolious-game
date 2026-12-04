import type { ShopInteriorTypes, ShopTypes } from "../dataTypes"

export const shopInteriors: Record<ShopTypes["sprite_key"], ShopInteriorTypes> =
  {
    clothes_shop: {
      spawn: { x: 256, y: 300 },
      // the open doorway in the bottom wall
      exit: { x: 214, y: 362, width: 84, height: 22 },
      interactions: [
        {
          kind: "checkout",
          area: { x: 428, y: 100, width: 48, height: 76 },
          prompt: { x: 432, y: 194, text: "Press O to checkout" },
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
          kind: "checkout",
          area: { x: 428, y: 100, width: 48, height: 76 },
          prompt: { x: 432, y: 194, text: "Press O to checkout" },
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
        // in front of the three cabinets along the back wall, left to right
        {
          kind: "play",
          game: "snake",
          area: { x: 26, y: 143, width: 44, height: 36 },
          prompt: { x: 48, y: 196, text: "Press P to play" },
        },
        {
          kind: "play",
          game: "tic-tac-toe",
          area: { x: 82, y: 150, width: 46, height: 36 },
          prompt: { x: 105, y: 203, text: "Press P to play" },
        },
        {
          kind: "play",
          game: "memory",
          area: { x: 140, y: 149, width: 46, height: 36 },
          prompt: { x: 163, y: 202, text: "Press P to play" },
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
          kind: "about",
          area: { x: 14, y: 262, width: 124, height: 71 },
          prompt: { x: 96, y: 250, text: "Press O to read about me" },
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
