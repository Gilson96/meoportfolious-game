# Pet shop interior — how-to guide

This is how `clothes_shop` and `my_house` were built. Follow the same steps for `pet_shop`.

The interior is one **512×384 room picture** (an empty room: walls, floor, doorway) plus **furniture sprites** placed on top. Both sit in the shared atlas `public/assets/resources/resources_packed.png` + `resources_atlas.json`. 1 art pixel = 1 game pixel.

You touch 4 things:

| Step | File |
|---|---|
| 1. Room picture | atlas frame `pet-shop-room` |
| 2. Furniture | atlas frames `pet-shop-<item>` (kebab case) |
| 3. Furniture placement | `interiorResourcesData.pet_shop` in `src/components/MainScene/resourcesData.ts` |
| 4. Spawn / exit / walls / checkout | `shopInteriors.pet_shop` in `src/components/MainScene/shopInteriors.ts` |

`ShopScene.tsx` needs **no changes**. It reads both entries by the shop's `sprite_key`. `MainScene` only lets you enter a shop that has a `shopInteriors` entry (`MainScene.tsx:115`), so the door starts working as soon as step 4 is in. Check that the backend shop's `sprite_key` is exactly `pet_shop`.

---

## 1. The room picture (512×384)

**Cheapest option:** reuse the clothes-shop room and skip this step. Set `room: 'clothes-shop-room'` in step 3.

**Own room:** it was drawn with a small PIL script, not PixelLab. Keep the **same geometry** so the walls and exit data can be copied:

- Back wall from y=0 to about y=100 (the house uses 122). Floor below that.
- Side walls 14px wide: x 0–14 and x 498–512.
- Bottom wall from y=333 down, with the **doorway gap from x=212 to x=300**.
- Draw only the empty room. Windows, signs and rugs are separate sprites so they can be moved.

Pet-shop idea: a pale mint or light-blue painted wall with a darker skirting line, and light tile or light wood floor.

---

## 2. Furniture with PixelLab

Use `create_image_pro`. These settings kept the set looking the same:

- **Size:** ask for about 1.3× the size you want in game, then crop and trim. Sizes in game: plants ~32×40, counter ~90×48, racks/shelves ~72–87×84, kiosk 26×60, windows 33×38.
- **Style image:** upload a crop of existing furniture (for example the clothes-shop counter or shelf) as `style_image_url`, with `style_copy: ["outline", "detail", "shading"]`. Leave palette out so the pet shop can have its own colours.
- **Reference image** (optional): a crop of a sketch or inspiration image as `reference_images` with `usage: "shape, layout and colours of the <object>"`.
- **Always say "straight-on".** Without it, beds, shelves, counters and tanks come out diagonal. The wording that worked:
  `seen STRAIGHT FROM THE FRONT, facing the camera squarely, slightly from above (classic top-down RPG 3/4 view, not isometric, not rotated)`
- End every prompt with: `Crisp 1px detail, dark outlines, single object.`
- **Don't generate text.** Generated signs are too small to read. Generate a blank signboard and draw the letters by hand in a 5px pixel font.
- PixelLab allows **10 jobs at the same time**, so send them in batches of 10.

### Reuse first (no credits)

These frames are already in the atlas and fit a pet shop:

- `clothes-shop-kiosk` — the self-checkout machine (the checkout spot)
- `clothes-shop-plant`, `clothes-shop-plant-b`
- `clothes-shop-window`
- `my-house-sign-about` style blank board (or generate one below)

### Prompts

Replace `<STYLE>` with your uploaded style image. Size = the `width × height` to request.

**Wall pieces** (`layer: 'wall'`)

1. `pet-shop-sign` — 64×24
   > A small blank wooden signboard: a light-wood rectangular plank with a darker wooden border and two small nails, completely empty with no text or symbols on it, front view. Pixel art, dark outline, one object only.

   Then hand-draw "PET SHOP" or a paw icon on it.

2. `pet-shop-checkout-sign` — 72×52
   > Front view pixel art rectangular wooden-framed shop sign with a light tan panel, completely blank, no text. Crisp 1px detail, dark outlines, single object.

   Then hand-draw "CHECKOUT" on it.

3. `pet-shop-leash-rack` — 64×44
   > Front view pixel art wooden wall rack with small pegs holding colourful dog leashes and collars (red, blue, green, yellow) hanging down, for a pet shop wall. Crisp 1px detail, dark outlines, single object.

**Floor pieces** (`layer: 'floor'`)

4. `pet-shop-mat` — 76×44
   > Top-down pixel art teal rectangular doormat with a thin lighter border and a cream paw print icon in the centre. Crisp 1px detail, single flat object.

5. `pet-shop-rug` — 96×56
   > Top-down pixel art round soft beige rug with a ring of small brown paw prints around the edge. Crisp 1px detail, single flat object.

**Furniture** (sorted against the player by y, give each a collider)

6. `pet-shop-counter` — 128×72
   > Pixel art long wooden pet shop cashier counter seen STRAIGHT FROM THE FRONT, facing the camera squarely, slightly from above (classic top-down RPG 3/4 view, not isometric, not rotated): a cash register on the left of the counter top, a glass jar of dog treats on the right, a small paw print painted on the front panel. Crisp 1px detail, dark outlines, single object.

7. `pet-shop-aquarium` — 96×96
   > Pixel art rectangular glass fish aquarium on a dark wooden cabinet stand, seen STRAIGHT FROM THE FRONT, facing the camera squarely, slightly from above (classic top-down RPG 3/4 view, not isometric, not rotated): blue water, green plants, small orange and yellow fish, a little treasure chest and bubbles. Crisp 1px detail, dark outlines, single object.

8. `pet-shop-food-shelf` — 96×108
   > Pixel art tall wooden shop shelf seen STRAIGHT FROM THE FRONT, facing the camera squarely, slightly from above (classic top-down RPG 3/4 view, not isometric, not rotated), three shelves stocked with pet food: big dog food bags on the bottom, cat food cans in the middle, small boxes of treats on top, in red, blue, green and yellow packaging. Crisp 1px detail, dark outlines, single object.

9. `pet-shop-toy-shelf` — 96×108
   > Pixel art wooden shop shelf seen STRAIGHT FROM THE FRONT, facing the camera squarely, slightly from above (classic top-down RPG 3/4 view, not isometric, not rotated), stocked with pet toys: tennis balls, rubber bones, rope toys, squeaky toys and a basket of plush mice. Crisp 1px detail, dark outlines, single object.

10. `pet-shop-bird-cage` — 56×100
    > Pixel art tall round golden bird cage on a wooden pedestal stand, seen straight from the front, slightly from above (classic top-down RPG 3/4 view, not isometric), with a small blue and yellow parakeet on a perch inside. Crisp 1px detail, dark outlines, single object.

11. `pet-shop-cat-tree` — 64×112
    > Pixel art cat tree scratching post seen straight from the front, slightly from above (classic top-down RPG 3/4 view, not isometric): beige carpeted platforms, rope-wrapped posts, a small cubby house and a dangling toy, an orange cat sleeping on the top platform. Crisp 1px detail, dark outlines, single object.

12. `pet-shop-hamster-table` — 84×80
    > Pixel art small wooden table seen STRAIGHT FROM THE FRONT, facing the camera squarely, slightly from above (classic top-down RPG 3/4 view, not isometric, not rotated), with a glass hamster cage on top: wood shavings, a small red wheel, a water bottle and a little brown hamster. Crisp 1px detail, dark outlines, single object.

13. `pet-shop-dog-beds` — 108×72
    > Pixel art low wooden display platform seen STRAIGHT FROM THE FRONT, facing the camera squarely, slightly from above (classic top-down RPG 3/4 view, not isometric, not rotated), holding two round plush dog beds, one red and one blue, with a small white puppy sleeping in the red one. Crisp 1px detail, dark outlines, single object.

14. `pet-shop-bowl-stand` — 60×56
    > Pixel art small wooden stand seen straight from the front, slightly from above (classic top-down RPG 3/4 view), displaying stacked pet food bowls in red, blue and green. Crisp 1px detail, dark outlines, single object.

After each image: remove the background, trim the empty edges, and check it is straight-on. If one comes back angled, regenerate it with the straight-on wording, or use the result as its own `reference_images` with `usage: "the object's design; redraw it facing straight forward, not angled"`.

---

## 3. Add the frames to the atlas

The atlas is 512 wide and currently 1842 tall. **Append the new frames below y=1842** and never move existing frames. Each frame entry looks like this:

```json
"pet-shop-counter": {
  "frame": { "x": 0, "y": 1844, "w": 91, "h": 48 },
  "rotated": false, "trimmed": false,
  "spriteSourceSize": { "x": 0, "y": 0, "w": 91, "h": 48 },
  "sourceSize": { "w": 91, "h": 48 },
  "pivot": { "x": 0.5, "y": 1.0 }
}
```

A small script that does it (shelf packing, 2px gap). Run it once with all the trimmed PNGs in one folder:

```python
import json, sys
from pathlib import Path
from PIL import Image

atlas_png = Path('public/assets/resources/resources_packed.png')
atlas_json = Path('public/assets/resources/resources_atlas.json')
folder = Path(sys.argv[1])  # e.g. ~/pet_shop_sprites, files named pet-shop-<item>.png

atlas = Image.open(atlas_png).convert('RGBA')
data = json.loads(atlas_json.read_text())
sprites = sorted(((p.stem, Image.open(p).convert('RGBA')) for p in folder.glob('*.png')),
                 key=lambda s: -s[1].height)

x, y, row_h, gap = 0, atlas.height + 2, 0, 2
placed = []
for name, img in sprites:
    if x + img.width > atlas.width:
        x, y, row_h = 0, y + row_h + gap, 0
    placed.append((name, img, x, y))
    x += img.width + gap
    row_h = max(row_h, img.height)

new = Image.new('RGBA', (atlas.width, y + row_h), (0, 0, 0, 0))
new.paste(atlas, (0, 0))
for name, img, px, py in placed:
    new.paste(img, (px, py))
    w, h = img.size
    data['frames'][name] = {
        'frame': {'x': px, 'y': py, 'w': w, 'h': h}, 'rotated': False, 'trimmed': False,
        'spriteSourceSize': {'x': 0, 'y': 0, 'w': w, 'h': h}, 'sourceSize': {'w': w, 'h': h},
        'pivot': {'x': 0.5, 'y': 1.0},
    }
data['meta']['size'] = {'w': new.width, 'h': new.height}
new.save(atlas_png)
atlas_json.write_text(json.dumps(data, indent=2))
```

The room picture (512 wide) fills a whole row, so it packs fine with the same script.

---

## 4. Place the furniture — `resourcesData.ts`

Add a `pet_shop` entry to `interiorResourcesData`. How the fields work (from `ShopScene.create`):

- `x, y` = the **bottom centre** of the sprite, where it stands on the floor.
- `layer: 'wall'` → drawn at depth 1, no collision (windows, signs, wall racks).
- `layer: 'floor'` → drawn at depth 2, no collision (mats, rugs).
- No layer → depth = `y`, so the player walks behind it when standing above it.
- `collider: { width, height }` → blocked box, centred on `x`, measured **up** from `y`. Make it the item's footprint only (about the bottom third), not the full sprite, so the player can walk behind tall pieces.

Starting layout that mirrors the clothes shop (tweak after seeing it in game):

```ts
pet_shop: {
    room: 'pet-shop-room',
    items: [
        // on the back wall
        { frame: 'clothes-shop-window', x: 150, y: 70, layer: 'wall' },
        { frame: 'clothes-shop-window', x: 362, y: 70, layer: 'wall' },
        { frame: 'pet-shop-sign', x: 256, y: 64, layer: 'wall' },
        { frame: 'pet-shop-checkout-sign', x: 452, y: 62, layer: 'wall' },
        { frame: 'pet-shop-leash-rack', x: 62, y: 80, layer: 'wall' },
        { frame: 'pet-shop-rug', x: 256, y: 270, layer: 'floor' },
        { frame: 'pet-shop-mat', x: 256, y: 352, layer: 'floor' },

        // along the back: food shelf, counter, aquarium, self-checkout
        { frame: 'pet-shop-food-shelf', x: 62, y: 156, collider: { width: 70, height: 40 } },
        { frame: 'pet-shop-counter', x: 256, y: 150, collider: { width: 88, height: 40 } },
        { frame: 'pet-shop-aquarium', x: 372, y: 156, collider: { width: 70, height: 40 } },
        { frame: 'clothes-shop-kiosk', x: 452, y: 150, collider: { width: 26, height: 46 } },

        // middle: keep the kiosk's front clear
        { frame: 'pet-shop-cat-tree', x: 52, y: 262, collider: { width: 44, height: 30 } },
        { frame: 'pet-shop-dog-beds', x: 188, y: 245, collider: { width: 80, height: 24 } },
        { frame: 'pet-shop-hamster-table', x: 324, y: 245, collider: { width: 60, height: 22 } },
        { frame: 'clothes-shop-plant-b', x: 480, y: 236, collider: { width: 20, height: 10 } },

        // front: either side of the entrance
        { frame: 'pet-shop-toy-shelf', x: 82, y: 326, collider: { width: 70, height: 26 } },
        { frame: 'clothes-shop-plant', x: 182, y: 330, collider: { width: 20, height: 10 } },
        { frame: 'clothes-shop-plant-b', x: 330, y: 330, collider: { width: 20, height: 10 } },
        { frame: 'pet-shop-bowl-stand', x: 390, y: 326, collider: { width: 40, height: 16 } },
        { frame: 'pet-shop-bird-cage', x: 456, y: 328, collider: { width: 30, height: 16 } },
    ],
},
```

If you reuse the clothes room, set `room: 'clothes-shop-room'`.

---

## 5. Spawn, exit, walls, checkout — `shopInteriors.ts`

Copy the clothes shop entry. Same room geometry means same numbers:

```ts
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
```

- `walls[0].height` = where your back wall ends (100 for the clothes room, 122 for the house).
- The checkout `area` is the sensor box in front of the kiosk. If you move the kiosk, move the area and the prompt with it.
- Because it has a `checkout` interaction, `ShopScene` opens a shop session on entry and opens `shop_link?shop_session_id=...` in a popup when O is pressed. Nothing else to wire.

---

## 6. Test

1. Run the dev server and walk into the pet shop door.
2. Check: no item is angled, the player walks behind tall items (cat tree, shelves, bird cage), colliders feel right, the kiosk prompt appears, and the doorway takes you back outside.
3. Tune `x / y / collider` numbers in `resourcesData.ts` until it feels right.
