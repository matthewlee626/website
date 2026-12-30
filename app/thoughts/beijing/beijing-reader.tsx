"use client";
import { PostHeader } from "@/components/posts/post-header";
import { posts } from "../posts";

import { RichText } from "@/components/travel/rich-text";
import TravelReader from "@/components/travel/travel-reader";
import { beijingMap } from "./map-config";
import article from "./article.json";
import ringRoads from "./ring-roads.json";
import localPlaces from "./local-places.json";
import { withChinese } from "./location-labels";
import styles from "@/components/travel/reader.module.css";
const areas: Record<string, string> = { "center": "Center", south: "South", east: "East", north: "North", west: "West", chaoyang: "Chaoyang", wangjing: "Wangjing", haidian: "Haidian", misc: "Beyond the city", "visit-next": "Places I’d like to visit next" };
// IDs follow field-notes.json; null entries use inline links or have no single location.
const bulletPlaces: Record<string, (string | null)[]> = {
  "center": ["1", "2", "3"], south: ["4", "5"], east: ["6", "7", "8", "9", null],
  north: ["10", "11", "12", "14", "17", "18", "19", "20"], west: ["21", "22", "23", "24"],
  chaoyang: ["25", "26", "27", "28", "30"], wangjing: ["31", "32"], haidian: ["33", "34", null, null, null, "71"], misc: ["37", "53", "59"],
  "visit-next": ["72", "73", "74", "75"]
};
const aliases = [...localPlaces.flatMap(place => place.aliases.map(alias => ({ alias, id: place.id }))),
  { alias: "Prince Kung’s Mansion", id: "13" }, { alias: "CCTV building", id: "29" },
  { alias: "drum tower", id: "15" }, { alias: "drum", id: "15" }, { alias: "bell tower", id: "16" }, { alias: "bell towers", id: "16" }, { alias: "clock towers", id: "16" }, { alias: "mutianyu", id: "37" },
  { alias: "badaling", id: "38" }, { alias: "peking university", id: "35" }, { alias: "tsinghua university", id: "36" }
];
function inline(text: string, onSelect?: () => void, active = false, select?: (id: string) => void, activeId = "") {
  return <RichText text={text} aliases={aliases} transform={withChinese} onSelect={onSelect} active={active} select={select} activeId={activeId} />;
}
export default function BeijingReader() {
  return <TravelReader config={beijingMap}>{(selectLocation, locationId) => <>
      <PostHeader title="beijing travel notes" writtenOn={posts.find(post => post.slug === "beijing")?.writtenOn} /><p>{article.intro}</p>
      <section id="geography" data-map-area="ring-roads">
        <h2>geography</h2>
        <p>{article.geography.split(/(concentric rings|\b(?:2nd|3rd|4th|5th|6th)\b)/g).map((part, i) => {
          const road = ringRoads.find(item => item.label === part);
          const id = road?.id ?? (part === "concentric rings" ? "ring-roads" : null);
          if (!id) return part;
          return <button key={i} className={styles.localPlace} data-route={id}
            aria-label={road ? `Show ${road.name}` : "Show all ring roads"}
            aria-pressed={locationId === id}
            onClick={() => selectLocation(locationId === id ? (road ? "ring-roads" : "") : id)}>{part}</button>;
        })}</p>
      </section>
      <ul>{article.airports.routes.map(airport => <li key={airport}>{inline(airport, undefined, false, selectLocation, locationId)}</li>)}</ul>
      <section id="history" data-map-area="all">
        <h2>history</h2>
        {article.history.map((paragraph, index) => <p key={index}>{inline(paragraph)}</p>)}
      </section>
      <section id="food" data-map-area="all">
        <h2>food</h2>
        {article.food.map((paragraph, index) => <p key={index}>{inline(paragraph)}</p>)}
      </section>
      {article.sections.map(({ title, id: sectionId = title, blocks }, index) => <section key={sectionId} id={sectionId} data-map-area={areas[sectionId]}>
        <div className={styles.sectionHeading}>{index === 0 ? <h2>{title}</h2> : <h3>{title}</h3>}</div>
        {blocks.map((block, i) => {
          if (block.type === "paragraph") return <p key={i}>{inline(block.text)}</p>;
          const bulletIndex = blocks.slice(0, i).filter(item => item.type === "bullet").length;
          const id = bulletPlaces[sectionId]?.[bulletIndex];
          return <ul key={i}><li data-map-location={id || undefined}>
            {inline(block.text, id ? () => selectLocation(id) : undefined, locationId === id, selectLocation, locationId)}
            {"quote" in block && block.quote && ` “${block.quote}”`}
            {id && !block.text.startsWith("**") && <button className={styles.inlineMapLink} onClick={() => selectLocation(id)}>Show on map ↖</button>}
          </li></ul>;
        })}
      </section>)}
    </>}</TravelReader>;
}
