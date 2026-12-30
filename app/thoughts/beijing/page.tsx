import { PostHeader } from "@/components/posts/post-header";
import { getPost } from "../posts";
import { postMetadata } from "../../site-metadata";
import BeijingReader from "./beijing-reader";

export const metadata = postMetadata("beijing");

export default function BeijingPage() {
  return <BeijingReader header={<PostHeader {...getPost("beijing")} />} />;
}
