import { visiblePosts } from "@/app/thoughts/posts";
import { Panel } from "@/components/ui/panel";
import { PageHeading } from "@/components/ui/page-heading";
import Image from "next/image";
import Link from "next/link";
import { LinkedInLogoIcon, TwitterLogoIcon, GitHubLogoIcon} from "@radix-ui/react-icons"
import { TextLink } from "@/components/text-link";



export default function Home() {
  return (
    <div className="flex justify-center items-center w-full px-6 py-12 md:min-h-screen md:p-8 font-sans lowercase">
      <div className="flex flex-col md:grid md:grid-cols-3 gap-10 md:gap-12 md:max-w-3xl md:p-4">
        <div className="col-span-1 flex flex-row justify-center h-full">
          <div className="flex flex-col gap-4 justify-center h-full">
            <Image
              src="/white-name-stamp.svg"
              className="self-center p-3"
              alt="stamp of my name"
              width={208}
              height={208}
              priority={true}
            />
            <Panel className="text-center font-semibold">
              <ul>
                <li><TextLink href="/thoughts" target="_self">thoughts</TextLink></li>
                {visiblePosts.some(post => post.slug === "library") && <li><TextLink href="/thoughts/library" target="_self">library</TextLink></li>}
              </ul>
            </Panel>
            <Panel className="flex flex-row justify-center gap-5">
              <Link 
                href="https://www.linkedin.com/in/matthewlee626" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <LinkedInLogoIcon className="h-6 w-6" />
                <span className="sr-only">LinkedIn</span>
              </Link>
              <Link 
                href="https://twitter.com/matthewlee626" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <TwitterLogoIcon className="h-6 w-6" />
                <span className="sr-only">Twitter</span>
              </Link>
              <Link 
                href="https://github.com/matthewlee626" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <GitHubLogoIcon className="h-6 w-6" />
                <span className="sr-only">GitHub</span>
              </Link>
            </Panel>
          </div>
        </div>
        <div className="col-span-2">
          <div className="flex flex-col gap-2">
            <PageHeading className="mb-2 text-balance text-[clamp(2.125rem,5.7vw,2.875rem)] font-extrabold leading-[1.02] tracking-[-0.04em]">
              Hey, I&apos;m Matthew Lee.
            </PageHeading>
            I&apos;m a software engineer at Figma in the curious city of San Francisco, CA, working on bringing design and code ever closer together with Figma Make.
            <strong className="font-semibold">I received my:</strong>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                MS in Computer Science at <TextLink text="Stanford University" href="https://www.stanford.edu"/>
              </li>
              <li>
                BA in Computer Science + Data Science at <TextLink text="UC Berkeley" href="https://www.berkeley.edu"/>
              </li>
              <li>
                formative beginnings in the San Gabriel Valley suburbs of LA
              </li>
            </ul>
            <strong className="font-semibold">In my free time, I love:</strong>
            <ul className="list-disc pl-5 space-y-2">
              <li>stargazing in the wild</li>
              <li>brewing tasty tea leaves and coffee beans for friends</li>
              <li>running to new photo spots around San Francisco (thanks Strava)</li>
            </ul>
            <strong className="font-semibold">Three truths and a lie! I&apos;ve side quested:</strong>
            <ul className="list-disc pl-5 space-y-2">
              <li>teaching CS to high schoolers in Ethiopia with <TextLink text="AddisCoder" href="https://www.addiscoder.com/"/></li>
              <li>exploring the Bay Area with my dog, <TextLink text="Momo" href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"/></li>
              <li>interviewing with the SF Chronicle about my <TextLink text="food influencing" href="https://www.sfchronicle.com/food/article/beli-restaurants-bay-area-app-20772802.php"/> </li>
              <li>directing Berkeley&apos;s flagship hackathon, <TextLink text="Cal Hacks" href="https://hackberkeley.org"/></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
