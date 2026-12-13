import Foundation

/// A designed coast seen from above. Heights: 0 = deep water … 1 = dune crest.
/// The tide level `L` (see `Composite.levelRange`) decides what is wet.
struct SceneSpec {
    let name: String
    let width: Int
    let height: Int
    let seed: UInt64
    /// Across-shore position of the mean shoreline at vertical position v (0 top … 1 bottom).
    let shore: (Float) -> Float
    let beachSlope: Float
    let duneStart: Float          // s below which dunes rise (negative = landward)
    let sandbars: [(offset: Float, width: Float, height: Float)]
    let boulders: [(u: Float, v: Float, radius: Float, top: Float)]
    let sand: Ramp
    let seabedTint: RGB
    let water: Ramp               // by offshore distance
    let turquoise: RGB
    let foam: RGB
    let rockDark: RGB
    let rockLight: RGB
    let grass: [RGB]
    let wetDarkening: Float
    /// Height gained landward of `duneStart` (dunes, or a bluff when steep).
    var landRise: Float = 0.22
    /// Width (in s) over which the land rises; small = steep bluff.
    var riseWidth: Float = 0.18
    var grassTufts: Int = 1500
    /// Kelp canopy painted into the water layer (Northern California).
    var kelp: [RGB] = []
    /// People on dry sand (placed above the high-tide line).
    var figures: [Figure] = []
    /// Boats and swimmers in water deep enough that the tide never reaches them.
    var craft: [Craft] = []
}

extension SceneSpec {
    /// Cape Cod–style outer beach: pale sand, grassy dunes, a few glacial boulders,
    /// sandbars that break into lines of foam. Original, representative, not a map.
    static let eastCoast = SceneSpec(
        name: "eastCoast", width: 1080, height: 2340, seed: 0xC0A57,
        // A sandy point bulging from the left; sea fills the top-right and the whole bottom,
        // so the title and tide card always sit over water.
        shore: { v in -0.2 + 2.6 * v * (1 - v) + 0.05 * sin(v * 9 + 1.2) + 0.02 * sin(v * 21 + 0.3) },
        beachSlope: 0.62,
        duneStart: -0.34,
        sandbars: [(0.10, 0.035, 0.035), (0.21, 0.05, 0.03), (0.34, 0.06, 0.022)],
        boulders: [(0.66, 0.2, 0.06, 0.6), (0.92, 0.33, 0.1, 0.625), (0.7, 0.47, 0.04, 0.555), (0.86, 0.58, 0.055, 0.57)],
        sand: Ramp(stops: [(0, RGB(0xEACFA8)), (0.45, RGB(0xF3DFBF)), (0.8, RGB(0xE8CCA4)), (1, RGB(0xDDBE93))]),
        seabedTint: RGB(0xA6DCD2),
        water: Ramp(stops: [(0, RGB(0x62C7C0)), (0.1, RGB(0x3FB2B5)), (0.25, RGB(0x2A9BA8)), (0.45, RGB(0x1E8597)), (0.7, RGB(0x166D84)), (1, RGB(0x115A73))]),
        turquoise: RGB(0x8EDDD1),
        foam: RGB(0xF7F6EE),
        rockDark: RGB(0x37332F), rockLight: RGB(0xA1896A),
        grass: [RGB(0x8E9A5A), RGB(0x6F7D45), RGB(0xA6A867), RGB(0x5E6B3E)],
        wetDarkening: 0.3,
        figures: [.sitter(v: 0.3, towel: 0xD9674F, shirt: 0xF3EEE2, hair: 0x5A3B27, facing: -0.35),
                  .sitter(v: 0.37, towel: 0x4F7FA6, shirt: 0x6E8FA8, hair: 0x2A211C, facing: -0.2),
                  .walker(v: 0.62, shirt: 0xE8C35A, hair: 0x7A5230)],
        craft: [.rowboat(u: 0.76, v: 0.76, angle: -0.5)]
    )
}

extension SceneSpec {
    /// Northern California / Pacific Northwest: a dark rocky pocket cove, cold deep water,
    /// kelp beds and many boulders. Representative, not a map.
    static let norCal = SceneSpec(
        name: "norCal", width: 1080, height: 2340, seed: 0x9F0C4,
        shore: { v in -0.28 + 2.2 * v * (1 - v) + 0.08 * sin(v * 12 + 0.4) + 0.03 * sin(v * 27 + 2) },
        beachSlope: 0.85,
        duneStart: -0.12,
        sandbars: [(0.08, 0.03, 0.02)],
        boulders: [(0.18, 0.12, 0.12, 0.66), (0.42, 0.2, 0.07, 0.6), (0.6, 0.3, 0.09, 0.62), (0.78, 0.18, 0.06, 0.58),
                   (0.88, 0.42, 0.11, 0.64), (0.55, 0.5, 0.05, 0.56), (0.72, 0.62, 0.08, 0.6), (0.3, 0.7, 0.1, 0.65),
                   (0.12, 0.82, 0.13, 0.67), (0.48, 0.86, 0.06, 0.57)],
        sand: Ramp(stops: [(0, RGB(0xBFAE8E)), (0.45, RGB(0xCDBC9C)), (0.8, RGB(0xB5A281)), (1, RGB(0xA4906F))]),
        seabedTint: RGB(0x8FC2BC),
        water: Ramp(stops: [(0, RGB(0x4FA9AA)), (0.1, RGB(0x2E8E98)), (0.25, RGB(0x1E7184)), (0.45, RGB(0x165A70)), (0.7, RGB(0x10475D)), (1, RGB(0x0B3A4E))]),
        turquoise: RGB(0x79C4BC),
        foam: RGB(0xF2F4F0),
        rockDark: RGB(0x2A2E2D), rockLight: RGB(0x8A8C84),
        grass: [RGB(0x6F7B4A), RGB(0x55603A), RGB(0x8A8F5C)],
        wetDarkening: 0.34,
        landRise: 0.3, riseWidth: 0.08, grassTufts: 900,
        kelp: [RGB(0x4E4A22), RGB(0x645C2A), RGB(0x3E3D1E)],
        figures: [.walker(v: 0.47, shirt: 0xB5462E, hair: 0x3A2C22)],
        craft: [.kayak(u: 0.7, v: 0.84, angle: -0.6, hull: 0xE2A21A)]
    )

    /// Southern California: warm sand below a bluff, bright turquoise water, rocky reefs
    /// visible through the shallows. Representative, not a map.
    static let soCal = SceneSpec(
        name: "soCal", width: 1080, height: 2340, seed: 0x5CA1,
        shore: { v in -0.14 + 2.3 * v * (1 - v) + 0.04 * sin(v * 7 + 2.2) + 0.015 * sin(v * 19 + 0.7) },
        beachSlope: 0.55,
        duneStart: -0.3,
        sandbars: [(0.11, 0.04, 0.03), (0.24, 0.05, 0.022)],
        // Reefs: rock tops well below low water, seen as dark patches through the shallows.
        boulders: [(0.66, 0.28, 0.09, 0.29), (0.8, 0.4, 0.12, 0.3), (0.72, 0.56, 0.08, 0.28), (0.9, 0.22, 0.07, 0.3),
                   (0.62, 0.72, 0.1, 0.29), (0.86, 0.8, 0.08, 0.3)],
        sand: Ramp(stops: [(0, RGB(0xEDD0A2)), (0.45, RGB(0xF5DFB8)), (0.8, RGB(0xEBC896)), (1, RGB(0xDDB582))]),
        seabedTint: RGB(0xB2E6D9),
        water: Ramp(stops: [(0, RGB(0x6BD3C8)), (0.1, RGB(0x45BEC0)), (0.25, RGB(0x2AA2B3)), (0.45, RGB(0x1C88A0)), (0.7, RGB(0x146F8C)), (1, RGB(0x105B78))]),
        turquoise: RGB(0x9BE6D7),
        foam: RGB(0xFBF9F1),
        rockDark: RGB(0x4A4136), rockLight: RGB(0xB09474),
        grass: [RGB(0x8F9466), RGB(0x7A7F55), RGB(0xA7A27A), RGB(0x6E744B)],
        wetDarkening: 0.26,
        landRise: 0.34, riseWidth: 0.06, grassTufts: 2200,
        figures: [.umbrella(v: 0.33, canopy: 0xE9B64A, stripe: 0xF7F2E6),
                  .sitter(v: 0.42, towel: 0x5BA4A8, shirt: 0xE77E62, hair: 0x2F2219, facing: -0.3),
                  .walker(v: 0.58, shirt: 0xF4F1EA, hair: 0x6B4A2E)],
        craft: [.swimmer(u: 0.72, v: 0.66, angle: -0.4, cap: 0xF2C14E), .swimmer(u: 0.78, v: 0.7, angle: -0.6, cap: 0xE45B3C),
                .paddleboard(u: 0.66, v: 0.86, angle: -0.5, board: 0xF5F1E6)]
    )
}

extension SceneSpec {
    /// Hawaiian pocket beach: golden sand between black lava headlands, coral reef patches
    /// under vivid turquoise shallows. Representative of the islands, not a map of one.
    static let hawaii = SceneSpec(
        name: "hawaii", width: 1080, height: 2340, seed: 0x4A11,
        shore: { v in -0.18 + 2.4 * v * (1 - v) + 0.06 * sin(v * 10 + 0.9) + 0.02 * sin(v * 23 + 1.4) },
        beachSlope: 0.6,
        duneStart: -0.24,
        sandbars: [(0.09, 0.03, 0.02)],
        // Lava: two headlands that stand above the tide, then reef tops well below low water.
        boulders: [(0.38, 0.16, 0.13, 0.66), (0.5, 0.22, 0.08, 0.6), (0.44, 0.78, 0.12, 0.65), (0.56, 0.72, 0.07, 0.59),
                   (0.7, 0.36, 0.1, 0.29), (0.84, 0.5, 0.13, 0.3), (0.74, 0.62, 0.08, 0.28), (0.9, 0.3, 0.07, 0.3),
                   (0.66, 0.86, 0.09, 0.29)],
        sand: Ramp(stops: [(0, RGB(0xE3C38F)), (0.45, RGB(0xEED3A6)), (0.8, RGB(0xE0BE88)), (1, RGB(0xCFAA74))]),
        seabedTint: RGB(0xB8EEDD),
        water: Ramp(stops: [(0, RGB(0x6EE0CF)), (0.1, RGB(0x3FCAC6)), (0.25, RGB(0x23ACC0)), (0.45, RGB(0x1690AD)), (0.7, RGB(0x10729A)), (1, RGB(0x0C5C85))]),
        turquoise: RGB(0xA4F0DF),
        foam: RGB(0xFCFBF4),
        rockDark: RGB(0x1E1C1B), rockLight: RGB(0x5E5650),
        grass: [RGB(0x4F7A3A), RGB(0x3E6530), RGB(0x6B8F45), RGB(0x2F5228)],
        wetDarkening: 0.24,
        landRise: 0.3, riseWidth: 0.1, grassTufts: 2600,
        figures: [.umbrella(v: 0.4, canopy: 0xE0533D, stripe: 0xF6F1E4),
                  .sitter(v: 0.48, towel: 0xF0C24B, shirt: 0x2F8F8A, hair: 0x1F1814, facing: -0.25),
                  .walker(v: 0.56, shirt: 0xF6F1E8, hair: 0x2A1E17)],
        craft: [.paddleboard(u: 0.7, v: 0.9, angle: -0.4, board: 0xF2C14E), .swimmer(u: 0.66, v: 0.68, angle: -0.5, cap: 0xF4F1E8)]
    )

    /// Gulf of Mexico barrier beach: sugar-white quartz sand, low dunes of sea oats and
    /// emerald water over long sandbars. Representative, not a map.
    static let gulf = SceneSpec(
        name: "gulf", width: 1080, height: 2340, seed: 0x6C1F,
        shore: { v in -0.16 + 2.5 * v * (1 - v) + 0.03 * sin(v * 6 + 0.4) + 0.012 * sin(v * 17 + 2.1) },
        beachSlope: 0.5,
        duneStart: -0.36,
        sandbars: [(0.1, 0.04, 0.035), (0.2, 0.05, 0.032), (0.31, 0.06, 0.026), (0.43, 0.07, 0.018)],
        boulders: [],
        sand: Ramp(stops: [(0, RGB(0xF2ECDF)), (0.45, RGB(0xFAF6EC)), (0.8, RGB(0xF0E8D8)), (1, RGB(0xE4D9C3))]),
        seabedTint: RGB(0xBFEBD8),
        water: Ramp(stops: [(0, RGB(0x86DEC6)), (0.1, RGB(0x55CCB6)), (0.25, RGB(0x2FB2A6)), (0.45, RGB(0x1D9495)), (0.7, RGB(0x157580)), (1, RGB(0x105D6C))]),
        turquoise: RGB(0xA9F0D8),
        foam: RGB(0xFDFCF7),
        rockDark: RGB(0x5B544A), rockLight: RGB(0xB3A58C),
        grass: [RGB(0xA9A66B), RGB(0x8E9358), RGB(0xC1B57E), RGB(0x76804A)],
        wetDarkening: 0.22,
        landRise: 0.16, riseWidth: 0.22, grassTufts: 1700,
        figures: [.umbrella(v: 0.28, canopy: 0x3F8FB0, stripe: 0xF6F2E8),
                  .sitter(v: 0.35, towel: 0xE8875F, shirt: 0xF4EEE3, hair: 0x6B4A2E, facing: -0.3),
                  .sitter(v: 0.62, towel: 0x6BA7A0, shirt: 0xD95A4A, hair: 0x2A211C, facing: -0.15),
                  .walker(v: 0.5, shirt: 0xF2C14E, hair: 0x3A2C22)],
        craft: [.swimmer(u: 0.7, v: 0.72, angle: -0.5, cap: 0xE45B3C), .rowboat(u: 0.8, v: 0.86, angle: -0.6)]
    )

    /// Southeast Alaska: a dark gravel shore under a steep spruce bluff, glacial-cold slate
    /// water and scattered rock. Representative, not a map.
    static let alaska = SceneSpec(
        name: "alaska", width: 1080, height: 2340, seed: 0xA1A5,
        shore: { v in -0.3 + 2.25 * v * (1 - v) + 0.07 * sin(v * 11 + 1.7) + 0.03 * sin(v * 25 + 0.2) },
        beachSlope: 0.95,
        duneStart: -0.1,
        sandbars: [],
        boulders: [(0.22, 0.14, 0.09, 0.64), (0.4, 0.24, 0.06, 0.58), (0.55, 0.34, 0.08, 0.6), (0.34, 0.46, 0.05, 0.56),
                   (0.62, 0.52, 0.07, 0.59), (0.47, 0.62, 0.06, 0.57), (0.3, 0.74, 0.1, 0.63), (0.58, 0.8, 0.05, 0.56),
                   (0.82, 0.26, 0.08, 0.6), (0.86, 0.66, 0.1, 0.62)],
        sand: Ramp(stops: [(0, RGB(0x8F8B82)), (0.45, RGB(0x9F9A90)), (0.8, RGB(0x86817A)), (1, RGB(0x74706A))]),
        seabedTint: RGB(0x86B4B0),
        water: Ramp(stops: [(0, RGB(0x4E9C9E)), (0.1, RGB(0x2F8088)), (0.25, RGB(0x206676)), (0.45, RGB(0x184F63)), (0.7, RGB(0x113E52)), (1, RGB(0x0C3142))]),
        turquoise: RGB(0x7DB9B3),
        foam: RGB(0xEEF2EF),
        rockDark: RGB(0x2B2F30), rockLight: RGB(0x7E8382),
        grass: [RGB(0x2D4A33), RGB(0x233D2A), RGB(0x3A5A3C), RGB(0x1C3223)],
        wetDarkening: 0.36,
        landRise: 0.38, riseWidth: 0.05, grassTufts: 16000,
        kelp: [RGB(0x4A4521), RGB(0x5C5428), RGB(0x3A381C)],
        figures: [.walker(v: 0.44, shirt: 0xD9A23A, hair: 0x3A2C22)],
        craft: [.kayak(u: 0.72, v: 0.78, angle: -0.5, hull: 0xD8452F), .kayak(u: 0.78, v: 0.83, angle: -0.45, hull: 0xE9C247)]
    )
}

/// The terrain, plus per-pixel helpers used by every layer.
struct Terrain {
    let spec: SceneSpec
    let noise: Noise
    var heights: [Float]
    var rockMask: [Float]
    var across: [Float]   // across-shore distance s (positive seaward)

    init(spec: SceneSpec) {
        self.spec = spec
        noise = Noise(seed: spec.seed)
        let w = spec.width, h = spec.height
        heights = [Float](repeating: 0, count: w * h)
        rockMask = [Float](repeating: 0, count: w * h)
        across = [Float](repeating: 0, count: w * h)
        let aspect = Float(h) / Float(w)
        for y in 0..<h {
            let v = Float(y) / Float(h - 1)
            for x in 0..<w {
                let u = Float(x) / Float(w - 1)
                // Domain-warped shoreline: organic, never a straight edge.
                let warp = 0.06 * noise.fbm(u * 2.4 + 11, v * 2.4 * aspect / 2.2, octaves: 5)
                let s = (u - spec.shore(v)) + warp
                var hgt = 0.5 - spec.beachSlope * s
                for bar in spec.sandbars {
                    let wobble = 0.02 * noise.fbm(v * 9 + bar.offset * 50, u * 2)
                    let d = (s - bar.offset - wobble) / bar.width
                    hgt += bar.height * exp(-d * d)
                }
                if s < spec.duneStart {
                    let rise = smoothstep(spec.duneStart, spec.duneStart - spec.riseWidth, s)
                    hgt += spec.landRise * rise * (0.6 + 0.6 * noise.fbm(u * 6 + 3, v * 6 * aspect / 2))
                }
                hgt += 0.010 * noise.fbm(u * 14, v * 14 * aspect / 2.2)
                hgt += 0.004 * noise.perlin(u * 90, v * 90 * aspect / 2.2)
                var rock: Float = 0
                for b in spec.boulders {
                    let du = (u - b.u), dv = (v - b.v) * aspect
                    // Irregular, slightly flattened boulder outlines.
                    let angle = atan2(dv, du)
                    let lobes = 0.22 * sin(angle * 3 + b.u * 20) + 0.12 * sin(angle * 5 + b.v * 30)
                    let r = b.radius * (1 + lobes + 0.3 * noise.fbm(u * 14 + b.u * 40, v * 14 * aspect / 2.2 + b.v * 40))
                    let d = hypot(du * 0.8, dv * 1.15) / r
                    if d < 1.25 {
                        let dome = max(0, 1 - d * d)
                        let top = b.top * pow(dome, 0.3) + 0.014 * noise.perlin(u * 120, v * 120)
                        if top > hgt { hgt = top; rock = max(rock, smoothstep(1.02, 0.9, d)) }
                    }
                }
                let i = y * w + x
                heights[i] = hgt
                rockMask[i] = rock
                across[i] = s
            }
        }
    }

    func sample(_ field: [Float], _ x: Int, _ y: Int) -> Float {
        let xx = min(max(x, 0), spec.width - 1), yy = min(max(y, 0), spec.height - 1)
        return field[yy * spec.width + xx]
    }
}
