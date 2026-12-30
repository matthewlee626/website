import { TextLink } from "@/components/text-link";
import { postMetadata } from "../../site-metadata";
import { Post } from "../post";

const slug = "figma";
export const metadata = postMetadata(slug);

export default function FigmaPage() {
  return (
    <Post slug={slug}>
      <p>
        I’ve started working as a software engineer at Figma in San Francisco! I’ll be working on{" "}
        <TextLink href="https://www.figma.com/blog/figma-make-general-availability/">Figma Make</TextLink>,
        which lets you take a design, describe how you want it to work and get a working prototype in code.
      </p>
      <p>
        The part I’m particularly excited about is how cheap it’s getting to test complex ideas where
        implementation was the barrier. Many of the subtle decisions in software design still require a
        human touch. For example (all real examples I’ve thought about this past summer):
      </p>
      <ul className="list-disc space-y-2 pl-6">
        <li>How do you effectively communicate how to renew your prescription medicine?</li>
        <li>What dashboard layout best relays a user’s personal spending habits?</li>
        <li>Which copy makes a bar’s menu feel the most whimsical and fun?</li>
      </ul>
      <p>
        The best designs and experiences to address these problems are, in my opinion, very hard to intuit
        without comparison and iteration as the pros and cons can be quite subjective! And while LLMs can
        help you think about tradeoffs and riff on prototypes, I think they are best served as a tool to
        assist a designer or PM’s judgement.
      </p>
      <p>
        When coupled with the need for results that actually align with your design systems (especially
        for teams operating at scale), I believe Figma is best positioned to be the platform to iterate
        accurately and creatively at the speed of thought.
      </p>
      <p>Exciting times ahead!</p>
    </Post>
  );
}
