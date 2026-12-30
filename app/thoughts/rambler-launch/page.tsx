import { TextLink } from "@/components/text-link";
import { postMetadata } from "../../site-metadata";
import { Post } from "../post";

const slug = "rambler-launch";
export const metadata = postMetadata(slug);

export default function RamblerLaunchPage() {
  return (
    <Post slug={slug}>
      <p>
        A research project I worked on as an undergrad at Berkeley made it onto the keyboard on the
        Pixel 11. They even kept the name!
      </p>
      <p>
        Google{" "}
        <TextLink href="https://blog.google/products-and-platforms/platforms/android/gemini-intelligence/">
          announced Rambler in May
        </TextLink>{" "}
        and the Gboard team{" "}
        <TextLink href="https://support.google.com/gboard/thread/460899975?hl=en">
          started rolling it out this month
        </TextLink>. To quote:
      </p>
      <blockquote className="border-l-2 border-white/40 pl-5">
        Unlike traditional voice typing that transcribes word-for-word, Rambler transforms natural,
        spoken thought into clean, well-structured written text.
      </blockquote>
      <p>
        When we worked with Google in 2023, we built{" "}
        <TextLink href="https://doi.org/10.1145/3613904.3642217">a text editor</TextLink>{" "}
        prototype around the idea that you should be able to start talking before you’ve figured out
        exactly what you want to write and how that writing is structured. Now, the spirit of this is
        embedded in the dictation tool for the default keyboard on millions of Android devices!
      </p>
      <p>
        At a time when the research cycle seems to be getting shorter and shorter, this was a sweet
        reminder that academic research sometimes takes a rather circuitous route to production.
        Makes it all the more rewarding when it gets there. Fun!
      </p>
    </Post>
  );
}
