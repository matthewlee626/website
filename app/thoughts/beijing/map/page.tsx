import { pageMetadata } from "../../../site-metadata";
import TravelMap from "@/components/travel/travel-map";
import { beijingMap } from "../map-config";
import { PageLayout } from "@/components/page-layout";

export const metadata = pageMetadata(
  "/thoughts/beijing/map",
  "Interactive Beijing Map · Matthew Lee",
  "Explore the places in my Beijing travel notes, from the Forbidden City to the Great Wall.",
);

export default function MapPage() {
  return (
    <PageLayout>
      <TravelMap config={beijingMap} />
    </PageLayout>
  );
}
