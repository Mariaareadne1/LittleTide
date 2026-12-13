import SwiftUI

/// Where a claim comes from, in one consistent voice. Every statement on screen that is not
/// a NOAA number ("Illustration", "Illustrative waterline") or that qualifies one
/// ("Predicted · NOAA", "High and low times only") wears the same small ring and caption,
/// so honesty reads as part of the design rather than a row of stickers.
public struct ProvenanceTag: View {
    public enum Ground: Sendable {
        /// On frost or deep water: text only.
        case plain
        /// Straight over bright painted sand or foam: on its own caption frost.
        case art
    }

    let text: String
    let ground: Ground

    public init(_ text: String, on ground: Ground = .plain) {
        self.text = text
        self.ground = ground
    }

    public var body: some View {
        let label = HStack(alignment: .firstTextBaseline, spacing: 6) {
            Circle()
                .strokeBorder(lineWidth: 1.25)
                .frame(width: 7, height: 7)
                .alignmentGuide(.firstTextBaseline) { $0[.bottom] - 0.5 }
                .accessibilityHidden(true)
            Text(text)
                .typeStyle(.metadata)
                .fixedSize(horizontal: false, vertical: true)
        }
        switch ground {
        case .plain:
            // Full white: provenance must never be the hardest thing on screen to read. The
            // small size and the ring keep it quiet.
            label.foregroundStyle(Palette.onArt)
        case .art:
            label
                .foregroundStyle(Palette.onArt)
                .padding(.horizontal, 10).padding(.vertical, 5)
                .frostedGlass(cornerRadius: 999, frost: .caption)
        }
    }
}
