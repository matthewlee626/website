import photos from "./photos.json";
import mainPlaces from "./field-notes.json";
import localPlaces from "./local-places.json";
import ringRoads from "./ring-roads.json";
import { toMapCoordinates } from "./coordinates";
import { withChinese } from "./location-labels";
import type { AtlasConfig } from "@/components/travel/types";
const shortNames: Record<string, string> = {
  "7": "Ming City Wall Relics", "12": "Shichahai", "28": "Guomao", "29": "CCTV Building",
  "37": "Mutianyu", "38": "Badaling", "43": "Fangzhuanchang Noodles", "59": "Military Museum",
  "65": "Bistro Na", "75": "Simatai", "76": "Capital Airport", "77": "Daxing Airport",
};
export const beijingMap: AtlasConfig = {
  title: "Beijing", localTitle: "北京", language: "zh", seal: "京",
  sourceUrl: "https://app.notion.com/p/3c839765c7b980ffbe59e65308a800d1",
  center: [116.397, 39.94], zoom: 11.8, minZoom: 7,
  bounds: [[115.4, 39.3], [117.8, 41.2]], overviewExcludedAreas: ["Beyond the city", "Places I’d like to visit next", "Airports"],
  areaGroups: { Haidian: ["Haidian", "Northern Chaoyang"] },
  routeGroup: { id: "ring-roads", name: "Ring roads", routes: ringRoads },
  places: [...mainPlaces, ...localPlaces].map(place => ({
    ...place,
    mapLabel: "mapLabel" in place && typeof place.mapLabel === "string" ? place.mapLabel : shortNames[place.id] ?? place.name,
    photos: (photos as Record<string, { src: string; alt: string }[]>)[place.id],
    name: withChinese(place.name),
    coordinates: toMapCoordinates(place.coordinates, place.coordinateSystem),
  })),
};
