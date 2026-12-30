import { PostHeader } from "@/components/posts/post-header";
import { getPost } from "../posts";
import { postMetadata } from "../../site-metadata";
import JapanReader from "./japan-reader";

export const metadata = postMetadata("japan");

export default function JapanPage() {
  return <JapanReader header={<PostHeader {...getPost("japan")} />} />;
}
