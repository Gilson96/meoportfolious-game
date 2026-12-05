// Frame animations for atlas resources, keyed by atlas frame name.
// Sheets are horizontal strips served from /public/animations (generated with PixelLab,
// source files live in art-work/animations).
export type ResourceAnimation = {
    file: string
    frameWidth: number
    frameHeight: number
    frameCount: number
    frameRate: number
    // lamps get an extra additive glow drawn in code
    glow?: boolean
    // the animation plays once, then rests on the original frame for a random time (ms)
    rest: [number, number]
}

export const resourceAnimations: Record<string, ResourceAnimation> = {
    'flower-bush': { file: 'flower-bush.png', frameWidth: 28, frameHeight: 24, frameCount: 16, frameRate: 6, rest: [2500, 9000] },
    'flower-field-poppy': { file: 'flower-field-poppy.png', frameWidth: 117, frameHeight: 107, frameCount: 16, frameRate: 5, rest: [3000, 9000] },
    'flower-field-lupine': { file: 'flower-field-lupine.png', frameWidth: 116, frameHeight: 114, frameCount: 16, frameRate: 5, rest: [3000, 9000] },
    'flower-field-sunflower': { file: 'flower-field-sunflower.png', frameWidth: 117, frameHeight: 113, frameCount: 16, frameRate: 5, rest: [3000, 9000] },
    'flower-field-wild': { file: 'flower-field-wild.png', frameWidth: 117, frameHeight: 109, frameCount: 16, frameRate: 5, rest: [3000, 9000] },
    'tree': { file: 'tree.png', frameWidth: 95, frameHeight: 105, frameCount: 8, frameRate: 5, rest: [3000, 8000] },
    'fountain': { file: 'fountain.png', frameWidth: 118, frameHeight: 102, frameCount: 24, frameRate: 8, rest: [500, 1500] },
    'lake': { file: 'lake.png', frameWidth: 300, frameHeight: 149, frameCount: 8, frameRate: 5, rest: [2000, 5000] },
    'lamp-post': { file: 'lamp.png', frameWidth: 20, frameHeight: 80, frameCount: 8, frameRate: 5, glow: true, rest: [1500, 5000] },
}

export const animKey = (frame: string) => `anim-${frame}`
