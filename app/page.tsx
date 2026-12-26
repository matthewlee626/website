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
          <div className="flex flex-col gap-4 text-pretty">
            <PageHeading className="mb-2 text-balance text-[clamp(2.125rem,5.7vw,2.875rem)] font-extrabold leading-[1.02] tracking-[-0.04em]">
              How&apos;s it going? I&apos;m Matthew!
            </PageHeading>
            <p>
              I&apos;m an engineer in SF working on <TextLink href="https://figma.com/make">Figma Make</TextLink>,
              where I build and evaluate coding agents for product design.
            </p>
            <p>
              More broadly, I&apos;m interested in how we can use AI to accelerate engineering R&amp;D
              and drive material progress for all.
            </p>
            <p>
              I studied CS at Stanford and UC Berkeley, where I researched how people{" "}
              <TextLink href="https://doi.org/10.1145/3563657.3596138">make sense of prompting</TextLink> and{" "}
              <TextLink href="https://doi.org/10.1145/3613904.3642217">work with LLM-based writing tools</TextLink>.
            </p>
            <p>
              Previously, I directed <TextLink href="https://hackberkeley.org/">Cal Hacks</TextLink>,
              taught CS to high schoolers in Ethiopia with <TextLink href="https://www.addiscoder.com/">AddisCoder</TextLink>,
              and chatted with the{" "}
              <TextLink href="https://www.sfchronicle.com/food/article/beli-restaurants-bay-area-app-20772802.php">SF Chronicle</TextLink>{" "}
              about my Beli habits.
            </p>
            <p>In my free time, I love skiing and brewing tasty teas and coffee for friends.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
