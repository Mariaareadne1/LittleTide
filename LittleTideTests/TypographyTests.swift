import CoreText
import SwiftUI
import XCTest
import TideUI

/// The brand face must really load (never a silent fallback to the system font).
final class TypographyTests: XCTestCase {
    func testOutfitRegistersAndResolves() {
        XCTAssertTrue(FontRegistry.registerBundledFonts(), "Outfit failed to register")
        let font = CTFontCreateWithName("Outfit-Thin" as CFString, 40, nil)
        XCTAssertEqual(CTFontCopyFamilyName(font) as String, "Outfit")
    }

    func testWeightAxisApplies() throws {
        FontRegistry.registerBundledFonts()
        let descriptor = CTFontDescriptorCreateWithAttributes([
            kCTFontNameAttribute: "Outfit-Thin",
            kCTFontVariationAttribute: [0x7767_6874: 450.0],
        ] as CFDictionary)
        let font = CTFontCreateWithFontDescriptor(descriptor, 40, nil)
        let variation = try XCTUnwrap(CTFontCopyVariation(font) as? [Int: Double])
        XCTAssertEqual(variation[0x7767_6874] ?? 0, 450, accuracy: 0.5)
    }

    func testTextStylesScaleWithDynamicType() {
        let base = TypeStyle.heroLocation.scaledSize(for: .large)
        let large = TypeStyle.heroLocation.scaledSize(for: .accessibility3)
        XCTAssertEqual(base, 40, accuracy: 0.01)
        XCTAssertGreaterThan(large, base)
        XCTAssertGreaterThan(TypeStyle.label.scaledSize(for: .accessibility3), TypeStyle.label.scaledSize(for: .large))
        // Widgets are fixed-size by design.
        XCTAssertEqual(TypeStyle.widgetHeroSmall.scaledSize(for: .accessibility3), TypeStyle.widgetHeroSmall.scaledSize(for: .large))
    }
}
