import AboutHero from "@/components/AboutHero";
import ExperienceList, { type ExperienceEntry } from "@/components/ExperienceList";
import AwardBoard, { type AwardEntry } from "@/components/AwardBoard";
import { type WorkEntry } from "@/components/WorkCard";
import WorksGallery from "@/components/WorksGallery";
import ContactBoard from "@/components/ContactBoard";
import Reveal from "@/components/Reveal";
import PhotoCollage, { type CollagePhoto } from "@/components/PhotoCollage";
import FloatingNav from "@/components/FloatingNav";
import Squiggle from "@/components/Squiggle";

const REQUEST_ACCESS_EMAIL = "lpoolvoralaks87@cmc.edu";
const LINKEDIN_URL = "https://www.linkedin.com/in/lalita-poolvoralaks-104139260/";

function requestAccessHref(title: string) {
  const subject = `Access request: ${title}`;
  const body = `Hi Lalita,\n\nI'd like to request access to read "${title}".\n\nThanks!`;
  return `mailto:${REQUEST_ACCESS_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

type WorkCategory = {
  label: string;
  entries: Omit<WorkEntry, "requestHref">[];
};

// The photos next to "Who am I" (a scrapbook you can click to enlarge).
// Type each caption between the quotes; it shows when a photo is opened
// (leave "" for none). Photos live in public/about/.
const aboutPhotos: CollagePhoto[] = [
  {
    src: "/about/hike.jpg",
    width: 900,
    height: 675,
    alt: "Two hikers sitting on top of a granite boulder under a bright blue sky",
    caption: "Fun fact: I've hiked two trails in flip-flops",
  },
  {
    src: "/about/strip.jpg",
    width: 300,
    height: 1141,
    alt: "Black-and-white photo booth strip of two friends laughing",
    caption: "I love all sorts of photography and film noirs",
  },
  {
    src: "/about/athenaeum.jpg",
    width: 720,
    height: 960,
    alt: "Two students in Athenaeum aprons standing behind a table of desserts",
    caption: "ath tea: the best on-campus job!",
  },
  {
    src: "/about/budapest.jpg",
    width: 900,
    height: 675,
    alt: "Five friends on a boat at night in front of the lit-up Hungarian Parliament building",
    caption: "my favorite city visited during study abroad",
  },
];

const experience: ExperienceEntry[] = [
  {
    role: "Founder",
    org: "5 Squirrel",
    location: "Claremont, California",
    dates: "Ongoing",
    blurb:
      "A delivery app for the Claremont Colleges. Students with cars who are already heading to Trader Joe's pick up extra items for classmates without one, for a small fee.",
    href: "https://5squirrel.com/",
    logo: "/5squirrel-logo.png",
    highlights: [
      "Started it because it solved a problem I and other students shared",
      "It only works if both sides get something out of it: runners need the trip to be worth their time, and students without cars need it to be easy and affordable",
      "Reworked details of the flow after each beta test, paying attention to what caught people's eye and what made them trust the app",
    ],
  },
  {
    role: "Business Analyst & Data Analytics Intern",
    org: "Accenture",
    logo: "/logos/accenture.png",
    logoWidth: 480,
    logoHeight: 488,
    location: "Bangkok, Thailand",
    dates: "Summer 2025, Summer 2026",
    highlights: [
      "Designed strategy and spearheaded creative execution for a new loyalty program launch for one of the largest retail conglomerates, increasing customer retention by ~20%",
      "Produced comprehensive pitch decks and presented to client BOD in weekly steering committee meetings",
      "Streamlined CRM data processing and contributed to a CRM gamification feature now used by over 8 million users",
    ],
  },
  {
    role: "Co-President",
    org: "Girls Into Venture Capital",
    logo: "/logos/givc.png",
    logoWidth: 560,
    logoHeight: 162,
    location: "Claremont, California",
    dates: "Jan 2026 – Present",
    highlights: [
      "Founded and launched a new chapter across the Claremont Colleges; led curriculum development and event programming",
      "Delivered a 10-week fellowship program, organizing competitions and workshops with founders and women in venture capital",
    ],
  },
  {
    role: "Business Development & Outreach Intern",
    org: "OpenTest.AI",
    logo: "/logos/opentest.png",
    logoWidth: 400,
    logoHeight: 400,
    location: "Claremont, California",
    dates: "Jan 2026 – May 2026",
    highlights: [
      "Led investor and client outreach initiatives, coordinated events by raising $2,000+, and managed operational implementations",
      "Developed marketing campaigns and conducted market research to support growth and positioning strategies",
      "Assisted in cost restructuring initiatives, driving up margins by ~10 bps",
    ],
  },
  {
    role: "Business Development Intern",
    org: "Sokil",
    logo: "/logos/sokil.png",
    logoWidth: 378,
    logoHeight: 204,
    location: "Claremont, California",
    dates: "Mar 2025 – May 2025",
    highlights: [
      "Conducted comprehensive market analysis of the demining/drone sector and designed a pricing model",
      "Built a market-entry strategy into Ukraine, balancing financial sustainability with accessibility for small demining NGOs",
      "Researched accessible UAV magnetometry systems and presented to 50+ investors",
    ],
  },
  {
    role: "Investment Analyst Intern",
    org: "SeaX Ventures",
    logo: "/logos/seax.png",
    logoWidth: 640,
    logoHeight: 211,
    location: "Bangkok, Thailand",
    dates: "May 2024 – July 2024",
    highlights: [
      "Oversaw the end-to-end deal process: 40+ deals sourced, several advanced to due diligence, 2 closed",
      "Advised portfolio company founders through structured consulting sessions, producing investment memos and LP reports that supported strategic partnerships and drove ~30% revenue growth across the portfolio",
    ],
  },
];

const awards: AwardEntry[] = [
  {
    title: "First Place Winner",
    org: "RLCIE Pitch Competition",
    badge: "1st",
    prize: "$1,000 prize",
    location: "Claremont, California",
    dates: "April 2025",
    highlights: [
      "Awarded $1,000 for placing first in pitching a startup idea, reaching out to attorneys and partners at various law firms",
    ],
  },
  {
    title: "First Place Winner",
    org: "Venture Program with March Capital Competition",
    badge: "1st",
    prize: "$5,000 and a trip to the Montgomery Summit",
    location: "Claremont, California",
    dates: "Nov 2023 – March 2024",
    highlights: [
      "First team of first-years awarded $5,000 and a trip to the Montgomery Summit, an invitation-only tech conference",
      "Pitched an AI-driven risk management startup against 87 competitors",
    ],
  },
  {
    title: "Second Place Winner",
    org: "Actionist Consulting Case Competition",
    badge: "2nd",
    prize: "Out of 50+ participants",
    location: "Claremont, California",
    dates: "May 2026",
    highlights: ["Placed second out of 50+ participants"],
  },
  {
    title: "3rd Place Winner",
    org: "Sparkathon",
    badge: "3rd",
    prize: "$500, out of 120+ students",
    location: "Claremont, California",
    dates: "Nov 2024",
    highlights: [
      "Awarded $500 for placing third out of 120+ students",
      "Sponsored by Roblox, Notion, and Perplexity; the largest case competition of the Claremont Colleges",
      "An impact-driven design thinking competition that challenges students from across California to collaboratively solve societal problems",
    ],
  },
  {
    title: "Finalist",
    org: "Accenture Innovation Challenge",
    badge: "Finalist",
    prize: "One of four teams flown to the D.C. final",
    location: "Washington, D.C.",
    dates: "Jan 2025 – Feb 2025",
    highlights: [
      "Nationwide case competition by Accenture; one of 188 initially selected participants out of 1,700+ applications, and one of four teams flown to the DC office for the final round out of 47 teams (top 0.05% of participants)",
      "Produced a comprehensive solution for partner Special Olympics, whose board personally reached out afterward",
    ],
  },
];

const letters = [
  {
    title: "Letter of Recommendation",
    org: "Accenture",
    note: "Written by a Managing Director at Accenture.",
  },
  {
    title: "Letter of Reference",
    org: "SeaX Ventures",
    note: "Written by a Principal and a Managing Partner at SeaX Ventures.",
  },
];

const works: WorkCategory[] = [
  {
    label: "Science",
    entries: [
      {
        title:
          "Optimising Aluminium Sulphate Concentration in Caesalpinia Sappan Dye Mordanting",
        kind: "Extended Essay",
        meta: "2023",
        description:
          "Measures how aluminium sulphate concentration affects the colour fastness of Caesalpinia sappan natural dye on cotton, using photo analysis and spectrophotometry to weigh dyeing performance against environmental impact.",
        image: "/works/ee-mordant-dye.png",
      },
      {
        title: "Salinity as a Constraint on Dissolved Oxygen in Canal Water",
        kind: "Chemistry IA",
        meta: "2023",
        description:
          "A titrimetric investigation into how salinity affects dissolved oxygen levels in a polluted Bangkok canal, using the Winkler method to test whether saline runoff threatens aquatic life.",
        image: "/works/chem-ia-salinity.png",
      },
      {
        title: "Chromatic Influence on Memory Retention",
        kind: "Psychology IA · Group 4",
        meta: "2023",
        description:
          "A repeated-measures experiment testing whether red versus black text affects word recall, examining Bargh's auto-motive model and the assumption that red undermines performance.",
        image: "/works/psych-ia-color-recall.png",
      },
      {
        title:
          "Habitat-Driven Variation in Stomatal Density of Epipremnum Aureum",
        kind: "Biology IA",
        meta: "2023",
        description:
          "A comparative study of stomatal density in Epipremnum aureum grown indoors versus outdoors, linking the difference to light, humidity, temperature, and watering frequency.",
        image: "/works/bio-ia-stomatal-density.png",
      },
    ],
  },
  {
    label: "Philosophy",
    entries: [
      {
        title: "Is replicability necessary in the production of knowledge?",
        kind: "TOK Essay",
        meta: "May 2023",
        description:
          "Examines whether replicability is necessary for producing knowledge, comparing its role in the human sciences against the arts.",
        image: "/works/tok-essay-replicability.png",
      },
      {
        title: "To what extent is certainty attainable?",
        kind: "TOK Exhibition",
        meta: "May 2023",
        description:
          "Explores the extent to which certainty is attainable through everyday objects, including the periodic table and cultural superstition.",
        image: "/works/tok-exhibition-certainty.png",
      },
    ],
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col pb-24">
      <FloatingNav />
      <AboutHero />

      <section
        id="who-am-i"
        className="border-t border-[#171412]/10 px-6 py-24 md:px-12"
      >
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-20">
          <div className="flex flex-col">
            <Reveal variant="mask">
              <h2 className="font-serif text-5xl text-[#171412] md:text-6xl">
                Who am I
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-6 max-w-[560px] font-sans text-base leading-relaxed text-[#171412]/65">
                I was born and raised in Bangkok, Thailand, before moving to
                California for college, where I started out as a Chemistry major
                before switching allegiances to Economics and Data Science.
                Outside of class, I&apos;m probably wrangling a cat I&apos;m
                deeply allergic to, doing my daily Sudoku, or scavenging for a
                new favorite restaurant.
              </p>
            </Reveal>
          </div>
          <Reveal delay={200} className="w-full">
            <PhotoCollage photos={aboutPhotos} />
          </Reveal>
        </div>
      </section>

      <section
        id="my-experience"
        className="flex flex-col justify-center border-t border-[#171412]/10 bg-[#171412]/[0.035] px-6 py-24 md:px-12"
      >
        <Reveal variant="mask">
          <h2 className="font-serif text-5xl text-[#171412] md:text-6xl">
          My experience
        </h2>
        </Reveal>

        <ExperienceList entries={experience} />
      </section>

      <section
        id="recognitions"
        className="flex flex-col justify-center border-t border-[#171412]/10  px-6 pb-16 pt-24 md:px-12"
      >
        <Reveal variant="mask">
          <h2 className="font-serif text-5xl text-[#171412] md:text-6xl">
          Recognitions
        </h2>
        </Reveal>

        <AwardBoard awards={awards} />
      </section>

      <section
        id="letters"
        className="flex flex-col justify-center  px-6 pb-24 pt-4 md:px-12"
      >
        <div className="border-t border-[#171412]/10 pt-10">
          <h3 className="font-serif text-3xl text-[#171412] md:text-4xl">
            Letters
          </h3>
          <p className="mt-2 font-sans text-sm text-[#171412]/50">
            Shared on request.
          </p>

          <ul className="mt-8 grid grid-cols-1 gap-x-12 gap-y-6 sm:grid-cols-2">
            {letters.map((letter) => (
              <li
                key={letter.title}
                className="font-sans text-sm leading-relaxed text-[#171412]/60"
              >
                <span className="font-serif text-lg text-[#171412]">
                  {letter.title}
                </span>
                <span className="text-[#171412]/45"> · {letter.org}</span>
                <br />
                {letter.note}{" "}
                <a
                  href={requestAccessHref(`${letter.org} ${letter.title}`)}
                  className="whitespace-nowrap text-[#171412] underline decoration-[#C1362B]/60 decoration-2 underline-offset-4 transition-colors hover:decoration-[#C1362B]"
                >
                  Request access →
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="works"
        className="flex flex-col justify-center border-t border-[#171412]/10 bg-[#171412]/[0.035] px-6 py-24 md:px-12"
      >
        <Reveal variant="mask">
          <h2 className="font-serif text-5xl text-[#171412] md:text-6xl">
          Works
        </h2>
        </Reveal>
        <p className="mt-6 max-w-[560px] font-sans text-base leading-relaxed text-[#171412]/65">
          Projects and papers I&apos;ve worked on.
        </p>

        <WorksGallery
          categories={works.map((category) => ({
            label: category.label,
            entries: category.entries.map((work) => ({
              ...work,
              requestHref: requestAccessHref(work.title),
            })),
          }))}
        />
      </section>

      <section
        id="contact"
        className="flex flex-col justify-center border-t border-[#171412]/10  px-6 py-24 md:px-12"
      >
        <div className="relative inline-block self-start">
          <h2 className="font-serif text-5xl text-[#171412] md:text-6xl">
            Contact
          </h2>
          <Squiggle className="pointer-events-none absolute -bottom-4 left-0 w-full" />
        </div>
        <p className="mt-10 max-w-[560px] font-sans text-base leading-relaxed text-[#171412]/65">
          Say hello! Always happy to chat
        </p>

        <ContactBoard email={REQUEST_ACCESS_EMAIL} linkedin={LINKEDIN_URL} />
      </section>
    </main>
  );
}
