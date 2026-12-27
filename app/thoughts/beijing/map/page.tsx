import { pageMetadata } from "../../../site-metadata";
import BeijingMap from "../beijing-map";
import { PageLayout } from "@/components/page-layout";

export const metadata = pageMetadata(
  "/thoughts/beijing/map",
  "Interactive Beijing Map · Matthew Lee",
  "Explore the places in my Beijing travel notes, from the Forbidden City to the Great Wall.",
);

export default function MapPage() { return <PageLayout><BeijingMap /></PageLayout>; }
