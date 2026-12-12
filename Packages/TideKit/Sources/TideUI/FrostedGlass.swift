import SwiftUI

/// Little Tide's one surface material: frosted glass. A system material blurs whatever lies
/// behind it (the painted coast, which is a shader output and blurs like any other layer),
/// a teal veil keeps white type legible over bright sand and foam, a light wash brightens
/// the top edge and a faint hairline draws the outline. No refraction, rims or glints.
/// Under Reduce Transparency every surface becomes opaque deep teal.
public enum Frost: Sendable {
    /// Information panels: the tide card, highs and lows, details, onboarding.
    case card
    /// Round and capsule controls; slightly lighter so they read as touchable.
    case control
    /// Full-screen sheets over the coast (search, settings, source).
    case sheet
    /// Small captions laid straight over bright sand or foam.
    case caption

    var veil: Double {
        switch self {
        case .card: return 0.38
        case .control: return 0.36
        case .sheet: return 0.92
        case .caption: return 0.72
        }
    }

    /// Sea green keeps the coast's colour on panels; sheets and captions sit on deeper
    /// water because they can cover the brightest sand.
    var tint: Color {
        switch self {
        case .card, .control: return Palette.frostTint
        case .sheet, .caption: return Palette.oceanDeep
        }
    }

    var wash: Double {
        switch self {
        case .card, .sheet: return 0.07
        case .control: return 0.12
        case .caption: return 0.06
        }
    }
}

/// The frosted fill for `shape`, usable as a background on its own.
public struct FrostedFill<S: InsettableShape>: View {
    let shape: S
    let frost: Frost
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency

    public init(_ shape: S, frost: Frost = .card) {
        self.shape = shape
        self.frost = frost
    }

    public var body: some View {
        if reduceTransparency {
            shape.fill(Palette.oceanDeep)
                .overlay(shape.strokeBorder(Color.white.opacity(0.28), lineWidth: 1))
        } else {
            ZStack {
                shape.fill(.ultraThinMaterial)
                    .environment(\.colorScheme, .dark)
                shape.fill(frost.tint.opacity(frost.veil))
                shape.fill(LinearGradient(colors: [.white.opacity(frost.wash), .white.opacity(0.02)],
                                          startPoint: .top, endPoint: .bottom))
                shape.strokeBorder(LinearGradient(colors: [.white.opacity(0.22), .white.opacity(0.06)],
                                                  startPoint: .top, endPoint: .bottom),
                                   lineWidth: 0.75)
            }
            .allowsHitTesting(false)
        }
    }
}

extension View {
    /// Places this view on frosted glass with continuous corners of `cornerRadius`
    /// (use a large value for capsules).
    public func frostedGlass(cornerRadius: CGFloat, frost: Frost = .card) -> some View {
        let shape = RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
        return contentShape(shape).background(FrostedFill(shape, frost: frost))
    }

    /// Frosts a whole sheet over the coast: blurred painting behind, light type on top.
    public func frostedSheet() -> some View {
        environment(\.colorScheme, .dark)
            .tint(Palette.seafoam)
            .presentationBackground { FrostedFill(Rectangle(), frost: .sheet) }
    }
}

/// A round or capsule frosted control with a quiet press: a lighter wash and a slight dip.
/// Pages pushed inside a frosted sheet. A navigation stack paints an opaque system
/// background behind every pushed page, which would hide the sheet's frost.
private struct FrostedSheetPage: ViewModifier {
    func body(content: Content) -> some View {
        #if os(iOS)
        if #available(iOS 18.0, *) {
            content.containerBackground(.clear, for: .navigation)
        } else {
            content.background(Palette.oceanDeep.ignoresSafeArea())
        }
        #else
        content
        #endif
    }
}

extension View {
    /// Keeps a pushed page on the sheet's frost instead of the system background.
    public func frostedSheetPage() -> some View {
        modifier(FrostedSheetPage())
    }
}

public struct FrostedButtonStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(Capsule().fill(Color.white.opacity(configuration.isPressed ? 0.14 : 0)))
            .frostedGlass(cornerRadius: 999, frost: .control)
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.97 : 1)
            .animation(reduceMotion ? nil : .easeOut(duration: 0.15), value: configuration.isPressed)
    }
}
