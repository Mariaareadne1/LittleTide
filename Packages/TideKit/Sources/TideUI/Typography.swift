import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

/// Little Tide's semantic type system, all in Outfit (see `BrandFont`): light, round and
/// calm, with hierarchy from size and colour rather than weight. Use `.typeStyle(_:)`
/// rather than `.font(_:)`.
public enum TypeStyle: CaseIterable, Sendable {
    // Display
    case brand
    case heroLocation
    case heroTideTime
    case sectionHeading
    case eventTitle
    case placeTitleCompact
    case widgetHeroSmall
    case widgetHeroMedium
    case widgetPlace
    // Text
    case body
    case bodyEmphasis
    case data
    case label
    case regionLabel
    case metadata
    case chartLabel
    case widgetSecondary
    case widgetMicro

    struct Spec {
        let size: CGFloat
        let textStyle: Font.TextStyle
        /// Outfit's weight axis: 300 light, 400 regular, 500 medium.
        var weight: Double = 400
        var tracking: CGFloat = 0
        var lineSpacing: CGFloat = 0
        var tabular = false
        /// Widgets render at fixed sizes; don't scale with Dynamic Type there.
        var scales = true
    }

    var spec: Spec {
        switch self {
        case .brand: return Spec(size: 24, textStyle: .title2, weight: 450, tracking: -0.2)
        case .heroLocation: return Spec(size: 40, textStyle: .largeTitle, weight: 350, tracking: -0.8, lineSpacing: -2)
        case .heroTideTime: return Spec(size: 34, textStyle: .title, weight: 400, tracking: -0.6, tabular: true)
        case .sectionHeading: return Spec(size: 22, textStyle: .title2, weight: 450, tracking: -0.2)
        case .eventTitle: return Spec(size: 18, textStyle: .title3, weight: 400)
        case .placeTitleCompact: return Spec(size: 18, textStyle: .headline, weight: 450)
        case .widgetHeroSmall: return Spec(size: 27, textStyle: .title, weight: 450, tracking: -0.4, tabular: true, scales: false)
        case .widgetHeroMedium: return Spec(size: 28, textStyle: .title, weight: 450, tracking: -0.4, tabular: true, scales: false)
        case .widgetPlace: return Spec(size: 15, textStyle: .subheadline, weight: 500, scales: false)
        case .body: return Spec(size: 15, textStyle: .subheadline, weight: 350, lineSpacing: 2)
        case .bodyEmphasis: return Spec(size: 15, textStyle: .subheadline, weight: 500)
        case .data: return Spec(size: 16, textStyle: .callout, weight: 450, tabular: true)
        case .label: return Spec(size: 14, textStyle: .footnote, weight: 450)
        case .regionLabel: return Spec(size: 14, textStyle: .footnote, weight: 450)
        case .metadata: return Spec(size: 13, textStyle: .caption, weight: 450, tabular: true)
        case .chartLabel: return Spec(size: 11, textStyle: .caption2, weight: 500, tabular: true)
        case .widgetSecondary: return Spec(size: 12, textStyle: .caption, weight: 500, tabular: true, scales: false)
        case .widgetMicro: return Spec(size: 11, textStyle: .caption2, weight: 500, scales: false)
        }
    }

    /// The point size after Dynamic Type scaling.
    public func scaledSize(for dynamicType: DynamicTypeSize) -> CGFloat {
        let spec = spec
        guard spec.scales else { return spec.size }
        #if canImport(UIKit)
        let traits = UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(dynamicType))
        return UIFontMetrics(forTextStyle: UIFont.TextStyle(spec.textStyle)).scaledValue(for: spec.size, compatibleWith: traits)
        #else
        return spec.size
        #endif
    }

    public func font(for dynamicType: DynamicTypeSize = .large) -> Font {
        let spec = spec
        #if canImport(UIKit)
        let traits = spec.scales ? UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(dynamicType)) : nil
        let textStyle = UIFont.TextStyle(spec.textStyle)
        if spec.scales, let font = BrandFont.dynamicUIFont(baseSize: spec.size, weight: spec.weight, tabular: spec.tabular,
                                                          textStyle: textStyle, traits: traits) {
            return Font(font)
        }
        #endif
        if let ct = BrandFont.ctFont(size: scaledSize(for: dynamicType), weight: spec.weight, tabular: spec.tabular) {
            return Font(ct)
        }
        let fallback = BrandFont.fallback(size: scaledSize(for: dynamicType), weight: spec.weight)
        return spec.tabular ? fallback.monospacedDigit() : fallback
    }
}

private struct TypeStyleModifier: ViewModifier {
    let style: TypeStyle
    @Environment(\.dynamicTypeSize) private var dynamicType

    func body(content: Content) -> some View {
        let spec = style.spec
        content
            .font(style.font(for: dynamicType))
            .tracking(spec.tracking)
            .lineSpacing(spec.lineSpacing)
    }
}

extension View {
    /// Applies a semantic Little Tide text style (font, tracking, leading).
    public func typeStyle(_ style: TypeStyle) -> some View {
        modifier(TypeStyleModifier(style: style))
    }

    /// Sets Outfit as the default face for text that has no style of its own (system
    /// controls, list labels, footers), following Dynamic Type.
    public func brandDefaultFont() -> some View {
        modifier(BrandDefaultFont())
    }
}

private struct BrandDefaultFont: ViewModifier {
    @Environment(\.dynamicTypeSize) private var dynamicType

    func body(content: Content) -> some View {
        content.font(TypeStyle.bodyDefault(for: dynamicType))
    }
}

extension TypeStyle {
    /// Outfit at the system body size, for text without a semantic style.
    static func bodyDefault(for dynamicType: DynamicTypeSize) -> Font {
        #if canImport(UIKit)
        let traits = UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(dynamicType))
        if let font = BrandFont.dynamicUIFont(baseSize: 17, weight: 400, tabular: false, textStyle: .body, traits: traits) {
            return Font(font)
        }
        #endif
        return .body
    }
}

#if canImport(UIKit)
extension UIContentSizeCategory {
    init(_ size: DynamicTypeSize) {
        switch size {
        case .xSmall: self = .extraSmall
        case .small: self = .small
        case .medium: self = .medium
        case .large: self = .large
        case .xLarge: self = .extraLarge
        case .xxLarge: self = .extraExtraLarge
        case .xxxLarge: self = .extraExtraExtraLarge
        case .accessibility1: self = .accessibilityMedium
        case .accessibility2: self = .accessibilityLarge
        case .accessibility3: self = .accessibilityExtraLarge
        case .accessibility4: self = .accessibilityExtraExtraLarge
        case .accessibility5: self = .accessibilityExtraExtraExtraLarge
        @unknown default: self = .large
        }
    }
}

extension UIFont.TextStyle {
    init(_ style: Font.TextStyle) {
        switch style {
        case .largeTitle: self = .largeTitle
        case .title: self = .title1
        case .title2: self = .title2
        case .title3: self = .title3
        case .headline: self = .headline
        case .subheadline: self = .subheadline
        case .body: self = .body
        case .callout: self = .callout
        case .footnote: self = .footnote
        case .caption: self = .caption1
        case .caption2: self = .caption2
        @unknown default: self = .body
        }
    }
}
#endif
