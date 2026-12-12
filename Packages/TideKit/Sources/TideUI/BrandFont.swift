import CoreText
import Foundation
import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

/// Little Tide's typeface: Outfit by the Outfit Project Authors (SIL Open Font License 1.1),
/// bundled as one variable font with a weight axis (100–900). Every `TypeStyle` goes
/// through `BrandFont`, so the app, its sheets and its widgets share one face.
enum BrandFont {
    static let fileName = "Outfit-Variable.ttf"
    /// PostScript name of the variable font's default instance; weights come from the axis.
    static let postScriptName = "Outfit-Thin"
    static let familyName = "Outfit"
    static let weightAxis = 0x7767_6874 // 'wght'

    /// Tabular (monospaced) figures, so times and heights don't jitter as they change.
    static var tabularFeature: [CFString: Any] { [
        kCTFontFeatureTypeIdentifierKey: kNumberSpacingType,
        kCTFontFeatureSelectorIdentifierKey: kMonospacedNumbersSelector,
    ] }

    static func attributes(weight: Double, tabular: Bool) -> [CFString: Any] {
        var attributes: [CFString: Any] = [
            kCTFontNameAttribute: postScriptName,
            kCTFontVariationAttribute: [weightAxis: weight],
        ]
        if tabular { attributes[kCTFontFeatureSettingsAttribute] = [tabularFeature] }
        return attributes
    }

    static func ctFont(size: CGFloat, weight: Double, tabular: Bool = false) -> CTFont? {
        guard FontRegistry.registerBundledFonts() else { return nil }
        let descriptor = CTFontDescriptorCreateWithAttributes(attributes(weight: weight, tabular: tabular) as CFDictionary)
        return CTFontCreateWithFontDescriptor(descriptor, size, nil)
    }

    /// Never silently claim the brand face: fall back to the system font.
    static func fallback(size: CGFloat, weight: Double) -> Font {
        .system(size: size, weight: weight >= 550 ? .semibold : weight >= 450 ? .medium : .regular)
    }

    #if canImport(UIKit)
    /// A UIFont at `baseSize`, scaled by `UIFontMetrics` for `textStyle` so it follows
    /// Dynamic Type like the system text styles.
    static func dynamicUIFont(baseSize: CGFloat, weight: Double, tabular: Bool, textStyle: UIFont.TextStyle,
                              traits: UITraitCollection?) -> UIFont? {
        guard let base = ctFont(size: baseSize, weight: weight, tabular: tabular) else { return nil }
        return UIFontMetrics(forTextStyle: textStyle).scaledFont(for: base as UIFont, compatibleWith: traits)
    }
    #endif
}

/// Registers the bundled font for the current process (app or widget extension).
public enum FontRegistry {
    private static let registration: Bool = {
        let base = (BrandFont.fileName as NSString).deletingPathExtension
        let ext = (BrandFont.fileName as NSString).pathExtension
        guard let url = Bundle.module.url(forResource: base, withExtension: ext, subdirectory: "Fonts")
            ?? Bundle.module.url(forResource: base, withExtension: ext) else { return false }
        var error: Unmanaged<CFError>?
        if CTFontManagerRegisterFontsForURL(url as CFURL, .process, &error) { return true }
        // Already registered in this process is fine; anything else is a failure.
        let code = (error?.takeRetainedValue()).map { CFErrorGetCode($0) } ?? 0
        return code == CTFontManagerError.alreadyRegistered.rawValue
    }()

    /// Registers once; returns whether the brand face is available.
    @discardableResult
    public static func registerBundledFonts() -> Bool {
        _ = registration
        return isBrandFontAvailable
    }

    public static var isBrandFontAvailable: Bool {
        let font = CTFontCreateWithName(BrandFont.postScriptName as CFString, 12, nil)
        return (CTFontCopyFamilyName(font) as String) == BrandFont.familyName
    }
}

#if canImport(UIKit)
/// Puts Outfit into UIKit chrome SwiftUI doesn't style directly: navigation bar titles.
@MainActor
public enum BrandAppearance {
    public static func apply() {
        guard let title = BrandFont.dynamicUIFont(baseSize: 17, weight: 500, tabular: false, textStyle: .headline, traits: nil),
              let large = BrandFont.dynamicUIFont(baseSize: 32, weight: 450, tabular: false, textStyle: .largeTitle, traits: nil)
        else { return }
        let bar = UINavigationBar.appearance()
        bar.titleTextAttributes = [.font: title]
        bar.largeTitleTextAttributes = [.font: large]
    }
}
#endif
