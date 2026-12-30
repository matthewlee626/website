import { LngLatBounds, Marker, type Map } from "maplibre-gl";
import type { RouteGroup } from "./types";
import styles from "./map.module.css";

export function isMapRoute(group: RouteGroup | undefined, id: string) {
  return group && (id === group.id || group.routes.some(route => route.id === id));
}

export function showMapRoutes(map: Map, group: RouteGroup, activeId: string, embedded: boolean, select: (id: string) => void) {
  const all = !activeId || activeId === group.id;
  const target = (id: string) => id === activeId ? group.id : id;
  const bounds = new LngLatBounds();
  const color = getComputedStyle(map.getContainer()).getPropertyValue("--color-canvas").trim();
  const features = group.routes.map(route => {
    const active = all || activeId === route.id;
    if (active) route.coordinates.forEach(point => bounds.extend(point as [number, number]));
    return {
      type: "Feature" as const,
      properties: { active, target: target(route.id) },
      geometry: { type: "LineString" as const, coordinates: route.coordinates },
    };
  });
  map.addSource("routes", {
    type: "geojson", data: { type: "FeatureCollection", features },
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  });
  const layout = { "line-join": "round", "line-cap": "round" } as const;
  map.addLayer({
    id: "route-halo", source: "routes", type: "line", layout,
    paint: { "line-color": "white", "line-width": all ? 5 : 7, "line-opacity": ["case", ["get", "active"], 0.9, 0.3] },
  });
  map.addLayer({
    id: "route-line", source: "routes", type: "line", layout,
    paint: { "line-color": color, "line-width": ["case", ["get", "active"], all ? 2.5 : 4, 2],
      "line-opacity": ["case", ["get", "active"], activeId ? 1 : 0.7, 0.28] },
  });

  const labels = group.routes.map(route => {
    const button = document.createElement("button");
    button.className = styles.routeLabel;
    button.textContent = route.name.toLowerCase();
    if (route.labelSide) button.dataset.side = route.labelSide;
    button.dataset.muted = String(!all && activeId !== route.id);
    button.setAttribute("aria-label", route.name);
    button.setAttribute("aria-pressed", String(route.id === activeId));
    button.addEventListener("click", event => {
      event.stopPropagation();
      select(target(route.id));
    });
    return new Marker({ element: button }).setLngLat(route.labelPoint as [number, number]).addTo(map);
  });
  const padding = embedded ? { top: 32, bottom: 72, left: 42, right: 65 }
    : { top: 115, bottom: 150, left: 42, right: 65 };
  if (activeId) map.fitBounds(bounds, { padding, duration: 650 });
  return () => {
    labels.forEach(label => label.remove());
    if (!map.getStyle()) return;
    if (map.getLayer("route-line")) map.removeLayer("route-line");
    if (map.getLayer("route-halo")) map.removeLayer("route-halo");
    if (map.getSource("routes")) map.removeSource("routes");
  };
}
