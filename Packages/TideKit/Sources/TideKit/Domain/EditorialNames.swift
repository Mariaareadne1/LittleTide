import Foundation

/// Short, geographically accurate place labels for well-known stations. The official
/// NOAA name and ID are always kept in station details; these only shape the headline.
/// Every entry was checked against the station's NOAA name and coordinates.
public enum EditorialNames {
    public struct Label: Hashable, Sendable {
        public let place: String
        public let region: String
    }

    static let labels: [String: Label] = [
        "8447435": Label(place: "Chatham", region: "Cape Cod, MA"),          // Chatham Harbor, Aunt Lydias Cove
        "8447505": Label(place: "Stage Harbor", region: "Chatham, Cape Cod, MA"),
        "8446121": Label(place: "Provincetown", region: "Cape Cod, MA"),
        "8446613": Label(place: "Wellfleet", region: "Cape Cod, MA"),
        "8413320": Label(place: "Bar Harbor", region: "Mount Desert Island, ME"),
        "9415020": Label(place: "Point Reyes", region: "Marin County, CA"),
        "9413450": Label(place: "Monterey", region: "Monterey Bay, CA"),
        "9410840": Label(place: "Santa Monica", region: "Municipal Pier, CA"),
        "9410230": Label(place: "La Jolla", region: "San Diego, CA"),       // Scripps Institution Wharf
        "1612340": Label(place: "Honolulu", region: "Oʻahu, HI"),
        "8724580": Label(place: "Key West", region: "Florida Keys, FL"),
        "9452210": Label(place: "Juneau", region: "Gastineau Channel, AK"),
        "1615680": Label(place: "Kahului", region: "Maui, HI"),
        "9410170": Label(place: "San Diego", region: "San Diego Bay, CA"),   // Broadway pier
        "9414290": Label(place: "San Francisco", region: "Golden Gate, CA"),
        "9447130": Label(place: "Seattle", region: "Elliott Bay, WA"),
        "8729840": Label(place: "Pensacola", region: "Pensacola Bay, FL"),
        "8665530": Label(place: "Charleston", region: "Charleston Harbor, SC"), // Customhouse Wharf
    ]

    public static func label(for stationID: String) -> Label? { labels[stationID] }
}

extension TideStation {
    /// Headline place and region, using an editorial label when one is verified.
    public var headline: (place: String, region: String) {
        if let label = EditorialNames.label(for: id) { return (label.place, label.region) }
        // A bare state code ("HI") reads unfinished above a place name; spell it out.
        let subtitle = displayName.subtitle
        if subtitle == state, let name = USStates.names[state] { return (displayName.title, name) }
        return (displayName.title, subtitle)
    }
}
