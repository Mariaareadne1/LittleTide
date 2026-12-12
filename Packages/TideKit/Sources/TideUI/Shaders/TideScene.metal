#include <metal_stdlib>
#include <SwiftUI/SwiftUI_Metal.h>
using namespace metal;

// The painted coast at a predicted tide level, in one pass.
//
// The coast mirrors ArtForge/Composite.swift (keep the constants in sync). Panels on top of
// it are frosted with SwiftUI materials (TideUI/FrostedGlass.swift), which blur this output
// as a backdrop, so the shader draws only the painting and its legibility scrims.

constant float kHeightMin = 0.05;
constant float kHeightSpan = 0.75;

static float sstep(float a, float b, float x) {
    float t = clamp((x - a) / (b - a), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
}

static float gauss(float x, float mu, float sigma) {
    float d = (x - mu) / sigma;
    return exp(-d * d);
}

// ------------------------------------------------------------------ painted scene

struct Scene {
    texture2d<half> atlas;
    float2 size;
    float texAspect;
    float level;
    float time;
    float motion;
    float3 turquoise;
    float3 seabedTint;
    float3 foamColor;
    float wetDarkening;
    float underwater;
    float4 scrim;      // top scrim end (pt), bottom scrim start (pt), top alpha, bottom alpha
};

constant float3 kOceanDeep = float3(0.047, 0.243, 0.298);

static half4 panel(texture2d<half> atlas, float2 uv, int index) {
    constexpr sampler linear(address::clamp_to_edge, filter::linear);
    float texelX = 1.5 * 3.0 / float(atlas.get_width());
    float x = clamp(uv.x, texelX, 1.0 - texelX);
    return atlas.sample(linear, float2((x + float(index)) / 3.0, clamp(uv.y, 0.0, 1.0)));
}

/// Aspect-fill mapping from view points to scene uv.
static float2 uvFor(float2 p, Scene s) {
    float2 uv = p / s.size;
    float viewAspect = s.size.x / s.size.y;
    if (viewAspect > s.texAspect) {
        uv.y = (uv.y - 0.5) * (s.texAspect / viewAspect) + 0.5;
    } else {
        uv.x = (uv.x - 0.5) * (viewAspect / s.texAspect) + 0.5;
    }
    return uv;
}

static float3 coast(float2 uv, Scene s) {
    half4 data = panel(s.atlas, uv, 2);
    float h = kHeightMin + kHeightSpan * float(data.r);
    float swash = s.motion * 0.004 * sin(s.time * 0.9 + uv.y * 14.0 + uv.x * 5.0);
    float depth = s.level + swash - h;

    float3 l = float3(panel(s.atlas, uv, 0).rgb);
    float3 w = float3(panel(s.atlas, uv, 1).rgb);
    float2 drift = s.motion * float2(0.0015 * sin(s.time * 0.21), 0.0012 * sin(s.time * 0.13));
    float lace = float(panel(s.atlas, uv + drift, 2).g);
    float wander = float(data.b) * 2.0 - 1.0;

    float3 col;
    if (depth <= 0.0) {
        float wet = 1.0 - sstep(0.0, 0.016, -depth);
        col = l * (1.0 - s.wetDarkening * wet);
        col = mix(col, mix(s.turquoise, l, 0.5), 0.14 * wet);
    } else {
        float deep = sstep(0.02, 0.32, depth);
        float3 seabed = l * s.seabedTint;
        float3 shallow = mix(seabed, s.turquoise, 0.38);
        col = mix(shallow, w, deep);
    }

    float d = depth + wander * 0.04;
    float edge = gauss(depth, 0.006, 0.02) * sstep(-0.008, 0.002, depth);
    float band1 = gauss(d, 0.05, 0.022) * 0.95;
    float band2 = gauss(d, 0.105, 0.02) * 0.8;
    float band3 = gauss(d, 0.16, 0.012) * 0.5;
    float shallowGate = 1.0 - sstep(0.17, 0.21, depth);
    float band = max(max(edge, band1), max(band2, band3)) * shallowGate;
    float threshold = 0.42 + (0.5 - lace) * 0.5;
    float foam = sstep(threshold - 0.07, threshold + 0.07, band);
    float wash = band * lace * 0.3 * sstep(-0.004, 0.004, depth);
    return mix(col, s.foamColor, clamp(foam * 0.97 + wash, 0.0, 1.0));
}

/// Deep water seen from just below the surface: the backdrop of the detail section.
static float3 underwater(float2 uv, Scene s) {
    float3 w = float3(panel(s.atlas, uv, 1).rgb);
    float2 drift = s.motion * float2(0.002 * sin(s.time * 0.17), 0.0015 * s.time * 0.05);
    float lace = float(panel(s.atlas, fract(uv * 1.6 + drift), 2).g);
    // Dark enough that white type set directly on it passes WCAG AA; the painted strokes
    // and boats still read as texture through the deep teal.
    float3 col = mix(kOceanDeep, w, 0.34) * 0.86;
    col += float3(0.55, 0.85, 0.82) * pow(lace, 3.0) * 0.045; // faint caustic light
    return col;
}

/// The scene (with its legibility scrims) at view point p.
static float3 sceneAt(float2 p, Scene s) {
    float2 uv = uvFor(p, s);
    float3 col = s.underwater > 0.5 ? underwater(uv, s) : coast(uv, s);
    if (s.underwater < 0.5) {
        float top = (1.0 - sstep(0.0, s.scrim.x, p.y)) * s.scrim.z;
        // reaches ~0.62 a third of the way down the scrim and full strength by two thirds
        float bottom = sstep(s.scrim.y, s.scrim.y + (s.size.y - s.scrim.y) * 0.62, p.y) * s.scrim.w;
        col = mix(col, kOceanDeep, clamp(max(top, bottom), 0.0, 1.0));
    }
    return col;
}

[[ stitchable ]] half4 tideScene(float2 position, half4 color,
                                 float2 size, float texAspect, float level, float time, float motion,
                                 texture2d<half> atlas,
                                 float3 turquoise, float3 seabedTint, float3 foamColor, float wetDarkening,
                                 float underwaterMode, float4 scrim) {
    Scene s = { atlas, size, texAspect, level, time, motion, turquoise, seabedTint, foamColor, wetDarkening, underwaterMode, scrim };
    return half4(half3(sceneAt(position, s)), 1.0h);
}
