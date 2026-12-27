import { postMetadata } from "../../site-metadata";
import BeijingReader from "./beijing-reader";

export const metadata = postMetadata("beijing");

export default function BeijingPage() { return <BeijingReader />; }
