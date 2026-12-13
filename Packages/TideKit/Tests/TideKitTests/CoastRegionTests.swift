import Testing
@testable import TideKit

@Suite("Coast regions and headlines")
struct CoastRegionTests {
    private func station(_ id: String, _ name: String, _ state: String, lat: Double, lon: Double) -> TideStation {
        TideStation(id: id, noaaName: name, state: state, latitude: lat, longitude: lon, kind: .reference,
                    referenceStationID: nil, timeZoneIdentifier: "UTC")
    }

    @Test("Hawaii and Guam are volcanic; the Keys and the Caribbean are white-sand tropical")
    func islandsSplitByGeology() {
        #expect(CoastRegion(station: station("1615680", "KAHULUI", "HI", lat: 20.89, lon: -156.47)) == .volcanicIsland)
        #expect(CoastRegion(station: station("1630000", "Apra Harbor", "GU", lat: 13.44, lon: 144.66)) == .volcanicIsland)
        #expect(CoastRegion(station: station("9755371", "San Juan", "PR", lat: 18.46, lon: -66.12)) == .tropicalIsland)
        #expect(CoastRegion(station: station("8724580", "Key West", "FL", lat: 24.55, lon: -81.81)) == .tropicalIsland)
    }

    @Test("Gulf and Alaska stations keep their own regions")
    func gulfAndAlaska() {
        #expect(CoastRegion(station: station("8771450", "GALVESTON, Galveston Channel", "TX", lat: 29.31, lon: -94.79)) == .gulfShore)
        #expect(CoastRegion(station: station("8729840", "PENSACOLA", "FL", lat: 30.4, lon: -87.21)) == .gulfShore)
        #expect(CoastRegion(station: station("9452210", "Juneau", "AK", lat: 58.3, lon: -134.41)) == .northernFjord)
    }

    @Test("A bare state code under the place name is spelled out")
    func bareStateIsSpelledOut() {
        let pensacolaLike = station("0000001", "PENSACOLA", "FL", lat: 30.4, lon: -87.21)
        #expect(pensacolaLike.headline.place == "Pensacola")
        #expect(pensacolaLike.headline.region == "Florida")
    }

    @Test("Editorial labels win over the derived headline")
    func editorialLabel() {
        let kahului = station("1615680", "KAHULUI", "HI", lat: 20.89, lon: -156.47)
        #expect(kahului.headline.region == "Maui, HI")
    }
}
