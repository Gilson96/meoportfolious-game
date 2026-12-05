import * as Phaser from "phaser"

// Smooth pixel art ("sharp bilinear"): every art pixel stays a crisp, solid square, and only the one
// screen pixel where two art pixels meet is blended. Under the camera's fractional zoom, nearest
// sampling makes some art pixels a screen pixel wider than others (jaggy, shimmering when moving);
// plain linear sampling blurs everything. Textures are sampled LINEAR; the shader pulls each sample
// back to the centre of its art pixel except within half a screen pixel of a seam.
const FRAG = `
#define SHADER_NAME SMOOTH_PIXEL_FS
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uMainSampler;
uniform vec2 uTexSize;
// screen pixels per art pixel; 0 samples the texture as is (text)
uniform float uZoom;

varying vec2 outTexCoord;
varying float outTintEffect;
varying vec4 outTint;

void main ()
{
    vec2 uv = outTexCoord;
    if (uZoom > 0.0)
    {
        vec2 p = uv * uTexSize;
        vec2 seam = floor(p + 0.5);
        p = seam + clamp((p - seam) * uZoom, -0.5, 0.5);
        uv = p / uTexSize;
    }
    vec4 texture = texture2D(uMainSampler, uv);
    vec4 texel = vec4(outTint.bgr * outTint.a, outTint.a);
    vec4 color = texture * texel;
    if (outTintEffect == 1.0)
    {
        color.rgb = mix(texture.rgb, outTint.bgr * outTint.a, texture.a);
    }
    else if (outTintEffect == 2.0)
    {
        color = texel;
    }
    gl_FragColor = color;
}
`

type Texture = Phaser.Renderer.WebGL.Wrappers.WebGLTextureWrapper

export default class SmoothPixelPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  static readonly KEY = "SmoothPixel"

  private texWidth = -1
  private texHeight = -1
  private zoom = -1

  constructor(game: Phaser.Game) {
    super({ game, fragShader: FRAG })
  }

  // the uniforms hold for the whole batch, so a quad that needs other values flushes what came before
  batchQuad(
    gameObject: Phaser.GameObjects.GameObject | null,
    x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number,
    u0: number, v0: number, u1: number, v1: number,
    tintTL: number, tintTR: number, tintBL: number, tintBR: number, tintEffect: number | boolean,
    texture?: Texture, unit?: number
  ): boolean {
    const target = gameObject as (Phaser.GameObjects.GameObject & { scaleX?: number }) | null
    // text, and art drawn at several times its size (key prompts, speech balloons), suit plain linear sampling
    const scale = Math.abs(target?.scaleX ?? 1)
    const zoom = !target || target.type === "Text" || scale < 1 ? 0 : target.scene.cameras.main.zoom * scale
    const width = texture?.width ?? 1
    const height = texture?.height ?? 1
    if (zoom !== this.zoom || width !== this.texWidth || height !== this.texHeight) {
      this.flush()
      this.zoom = zoom
      this.texWidth = width
      this.texHeight = height
      this.set1f("uZoom", zoom)
      this.set2f("uTexSize", width, height)
    }
    return super.batchQuad(gameObject!, x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, tintTL, tintTR, tintBL, tintBR, tintEffect as number, texture!, unit)
  }
}
