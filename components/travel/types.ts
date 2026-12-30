export type Place = { id: string; name: string; area: string; coordinates: number[]; note: string; precision?: string; category?: string; aliases?: string[]; contextRoute?: string; mapLabel?: string; labelSide?: string; photos?: { src: string; alt: string }[] };
export type AreaHighlight = { label: string; center: [number, number]; radiusKm: number };
export type MapRoute = { id: string; label: string; name: string; labelPoint: number[]; labelSide?: string; coordinates: number[][] };
export type RouteGroup = { id: string; name: string; routes: MapRoute[] };
export type AtlasConfig = {
  title: string; localTitle: string; language: string; seal: string; sourceUrl: string;
  center: [number, number]; zoom: number; minZoom?: number;
  bounds?: [[number, number], [number, number]]; overviewExcludedAreas?: string[];
  areaGroups?: Record<string, string[]>; areaZoom?: Record<string, number>;
  areaHighlights?: AreaHighlight[];
  routeGroup?: RouteGroup;
  places: Place[];
};
export type MapSelectionProps = { embedded?: boolean; area?: string; locationId?: string; onPlaceSelect?: (id: string) => void };
export type TravelBlock = { type: 'paragraph' | 'bullet' | 'heading' | 'image'; text: string; level?: number; alt?: string; width?: number; height?: number; children?: TravelBlock[] };
export type TravelSection = { id: string; title: string; level: number; area?: string; locationId?: string; blocks: TravelBlock[] };
