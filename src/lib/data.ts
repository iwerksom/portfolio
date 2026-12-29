export const NAV_LINKS = [
  { href: "#ai", label: "ai focus" },
  { href: "#projects", label: "projects" },
  { href: "#posts", label: "posts" },
  { href: "#experience", label: "experience" },
  { href: "#stack", label: "stack" },
  { href: "#contact", label: "contact" },
] as const;

export const HERO_TAGS = [
  "react",
  "next.js",
  "react native",
  "AI platforms",
  "micro frontend",
  "devops",
] as const;

export const STATS = [
  { label: "Experience", value: "22y", sub: "since 2002", small: false },
  {
    label: "Current focus",
    value: "AI\nplatforms",
    sub: "solutions · interfaces",
    small: true,
  },
  /*  {
    label: "Currently at",
    value: "Raw Power\nLabs",
    sub: "frontend engineer",
    small: true,
  }, */
  {
    label: "Location",
    value: "Kastrup\nDenmark",
    sub: "open to remote",
    small: true,
  },
] as const;

export const AI_CARDS = [
  {
    num: "01",
    title: "AI platform engineering",
    desc: "Building the frontend layers of AI products — from chat interfaces and prompt UIs to tool dashboards and streaming response rendering.",
  },
  {
    num: "02",
    title: "AI solution development",
    desc: "Translating AI capabilities into production-ready user-facing features. Bridging the gap between model APIs and the people who use them.",
  },
  {
    num: "03",
    title: "Micro frontend architecture",
    desc: "Designing and delivering scalable MFE systems for global products. One year as delivery architect on a cross-team micro frontend + microservice platform.",
  },
  {
    num: "04",
    title: "Lead & team enablement",
    desc: "Thriving as lead developer — guiding teams with empathy, facilitating structured decisions and helping engineers grow in the right direction.",
  },
] as const;

export type ProjectType = "game" | "ai" | "web" | "creative";

export interface ProjectUpdate {
  date: string; // "October 2026" — shown as the timeline label
  title?: string;
  body: string; // markdown
}

export interface ProjectMedia {
  type: "image" | "video";
  src: string; // file under /public, e.g. "/projects/endbringers/lora-test.png"
  alt?: string;
  caption?: string;
  poster?: string; // video only: still frame shown before playing
}

export interface Project {
  slug: string;
  title: string;
  type: ProjectType;
  typeLabel: string;
  teaser: string;
  description: string;
  /**
   * Manual baseline. "released" is final. Otherwise, when `repo` is set, the site shows
   * "in progress" only while that repo had pull request activity in the last week
   * (see lib/projectStatus.ts); this value is the fallback when GitHub is unreachable
   * and the status for projects without a repo.
   */
  status: "in progress" | "released" | "concept" | "on hold";
  /** GitHub repo name under the owner account (private repos need GITHUB_TOKEN). */
  repo?: string;
  /** Latest milestone, shown instead of "on hold" while the project is quiet. */
  milestone?: string;
  collaborators?: string[];
  tools: string[];
  links?: { label: string; href: string }[];
  media?: ProjectMedia[];
  /** Dated progress notes, oldest first. Shown as a timeline under the description. */
  updates?: ProjectUpdate[];
}

export const PROJECTS: Project[] = [
  {
    slug: "ghost-in-the-wreck",
    repo: "ghost-in-the-wreck",
    title: "Ghost in the Wreck",
    type: "game",
    typeLabel: "game · small model",
    teaser:
      "A browser game where a 2.9M-parameter transformer, trained from scratch, runs inside the page and drives the story. No server, no API, no network.",
    description:
      "Ghost in the Wreck is a single-file browser game, shipped on 28 August 2026. A tiny transformer trained from scratch ships inside the page as 4 MB of int8 weights, and all inference runs client-side in about 400 lines of dependency-free JavaScript. The model is a mechanic, not decoration: it generates crew logs and ship-mind dialogue, a voiceprint classifier decides which doors open, a gibberish detector filters input, and a semantic intent judge picks the ending. The world, the voices and the corpus are hand-authored, and every system is gated by tests: a format parser, a map lint, a PyTorch-to-JavaScript parity test, a calibration harness and an adversarial playtest squad. It was the pilot game for The Wreck Works.",
    status: "released",
    media: [
      {
        type: "image",
        src: "/projects/ghost-in-the-wreck/download.png",
        alt: "The first map of the wreck",
        caption: "Screenshot from the version 2 of the game October 2026",
      },
     
    ],
    tools: ["JavaScript", "PyTorch", "Python", "Godot", "Playwright", "Claude"],
    links: [
      { label: "Play the game", href: "/play/ghost-in-the-wreck/index.html" },
      {
        label: "GitHub",
        href: "https://github.com/iwerksom/ghost-in-the-wreck",
      },
      { label: "Claude", href: "https://claude.ai" },
    ],
  },
  {
    slug: "wreck-works",
    repo: "wreck-works",
    title: "The Wreck Works",
    type: "ai",
    typeLabel: "AI · tooling",
    teaser:
      "An LLM game factory built on one idea: the quality gates matter more than the workers, whether the worker is an LLM or a human.",
    description:
      `## Every step has a gate

The Wreck Works grew out of building Ghost in the Wreck. Every step of making a game is defined by its input and output artifacts, two recipes (one for an LLM worker, one for a human) and a quality gate. A step is done when its gate passes, whoever or whatever did the work.

The same validators that caught LLM mistakes catch human mistakes identically, so choosing between LLM and manual work becomes a per-step convenience instead of a question of trust.

![The pipeline board for Endbringers, with a list of moves that failed their gate](/projects/wreck-works/board.jpg "The board for Endbringers: what passed, and what needs a look")

## The panel and the worker

A Next.js control panel shows the pipeline board and runs steps with the Vercel AI SDK and Claude, while a worker daemon executes the gates in each project repo.

## In use on two games

Today it runs the real checks for two games in development, The Margin and Endbringers. In Endbringers every finished character move has its own gate result, and a move opens on the board at the speed it has in the game.

![A character move on the board, with its gate result and the list of other moves](/projects/wreck-works/move.jpg "One move that failed its gate, with the game's own frames")

## A new game is a new file

The factory knows nothing about any particular game: a new game is a new \`pipeline.json\`.

![The New Game form, with questions on the left and the chosen steps on the right](/projects/wreck-works/new-game.jpg "Starting a game: the answers on the left decide the steps on the right")`,
    status: "in progress",
    tools: [
      "Next.js",
      "TypeScript",
      "Vercel AI SDK",
      "Claude",
      "Node.js",
      "Python",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/iwerksom/wreck-works" },
      { label: "Claude", href: "https://claude.ai" },
    ],
  },
  {
    slug: "the-margin",
    repo: "the-margin",
    milestone: "first slice in grey-box · Dec 2026",
    title: "The Margin",
    type: "game",
    typeLabel: "game · adventure",
    teaser:
      "A story-first point-and-click adventure where you step inside rewritten classics and restore them. The first slice is playable in grey-box.",
    description:
      "The Margin is a story-first point-and-click adventure in the spirit of Forgotton Anne, built in Unity. A young man inherits his dead father's workshop and the Colophon, a machine that lets him step inside public-domain classics that two warring powers have secretly rewritten. He restores them one episode at a time. The game is in pre-production, and the core of its first slice works in grey-box: the promenade, the Reader's Lens that shows the true version of the page, the satchel and the verbs, conversations that change the game, and the first restoration. The canon is hand-written. A small language model is planned for three non-canonical uses only (a corrupted-text register, ambient chatter and an optional free-talk sandbox), each with a hand-written fallback so the player never depends on model output. Backgrounds are painted in a ComfyUI pipeline with their own style LoRA and cut into parallax layers. The Wreck Works runs the game's checks, including its automated Unity tests and a spoiler check.",
    status: "in progress",
     media: [
      {
        type: "image",
        src: "/projects/margin/theo_character_sheet_v2_preview.jpg",
        alt: "Character sheet of Theo",
        caption: "Version 2 of the character sheet October 2026",
      },
      {
        type: "image",
        src: "/projects/margin/archive-through-the-lens.jpg",
        alt: "A grey library where a round lens shows part of the room in warm colours",
        caption: "The Reader's Lens shows the true version of a room (work in progress, December 2026)",
      },
      {
        type: "image",
        src: "/projects/margin/theo-in-the-margin.jpg",
        alt: "Theo stands on a strip of paper with handwritten notes, between a library and a grey street",
        caption: "Theo in the margin of the page, between two scenes (work in progress, December 2026)",
      },
      {
        type: "image",
        src: "/projects/margin/walk-start-paintings.jpg",
        alt: "Three side-view paintings of characters in period clothes",
        caption: "Start paintings for walk animations, December 2026",
      },
    ],
    tools: ["Unity", "C#", "Yarn Spinner", "ComfyUI", "Kohya", "Krea", "Blender", "Photoshop", "Claude"],
    links: [{ label: "Claude", href: "https://claude.ai" }],
    updates: [
      {
        date: "October 2026",
        title: "One method for a whole cast",
        body: "Theo became the first finished character: Blender is an invisible guide and every pixel is painted. The same method then gave us three more characters in two days.",
      },
      {
        date: "November 2026",
        title: "Conversations",
        body: "Dialogue runs in Unity through Yarn Spinner, with animated close-ups.",
      },
      {
        date: "December 2026",
        title: "The first slice is playable in grey-box",
        body: "The core works with stand-in art: walking the promenade, seeing the true version of the page through the **Reader's Lens**, the satchel and the verbs, and conversations that change the game.",
      },
    ],
  },
  {
    slug: "arnold",
    repo: "agent-runner",
    title: "Arnold",
    type: "ai",
    typeLabel: "AI · tooling",
    teaser:
      "A console for running Claude agents against any repo, with a durable record of what each run cost, what code it saw and what it produced.",
    description:
      `Arnold stands for Agent Runner, Notary, Orchestrator, Ledger, Dispatcher, and the five words are the five modules. It lists the agents a project declares in its \`.claude\` directory, lets you trigger one, streams the transcript live and keeps a record of every run.

## The five modules

- **Runner** drives the Claude Agent SDK with a tool policy it cannot escape.
- **Notary** records which code the run saw: base commit, branch, PR and ticket keys.
- **Orchestrator** owns the registry and run tree.
- **Ledger** enforces daily cost and token caps.
- **Dispatcher** validates arguments and refuses what it should.

![An agent's page with its arguments, the tools it may use and its budget](/projects/arnold/agent.jpg "An agent's page: its arguments, the only tools it may use, and its budget")

## A record of every run

One contract has to survive every phase: the API enqueues, something else executes against a leased workspace, and runs are durable records with declared artifacts.

![A finished run with its duration, cost, tokens and the commit it ran on](/projects/arnold/run.jpg "One run: what it cost, and which commit it saw")

## Where it is now

The first three phases are built: read-only agents work on a real repo, their findings are stored and re-checked, and any run can be sandboxed in Docker. Agents that change code are in progress.

![A list of findings, each with what was claimed, what was measured and the command to check it](/projects/arnold/findings.jpg "Findings from a test repo: the claim, what was measured, and the command that checks it")`,
    status: "in progress",
    tools: ["Claude Agent SDK", "Next.js", "TypeScript", "Prisma", "SQLite"],
    links: [
      { label: "GitHub", href: "https://github.com/iwerksom/agent-runner" },
      { label: "Claude", href: "https://claude.ai" },
    ],
  },
  {
    slug: "endbringers",
    repo: "endbringers-game",
    milestone: "first stage playable · Dec 2026",
    title: "Endbringers",
    type: "game",
    typeLabel: "game",
    teaser:
      "A two-player arcade beat 'em up in HD comic art, made with my son. The first stage, Nyhavn, plays from start to finish.",
    description:
      "Endbringers is a 90s-style side-scrolling beat 'em up for one or two players, co-created with my son and built in Unity. The first stage, Nyhavn, is painted in four zones and plays from start to finish. The art comes from a pipeline rather than a prompt. Stages are blocked out in Blender, repainted in ComfyUI with a style LoRA we trained on our own pictures, and finished in a detail pass, region by region. Character animation is made as clips in Krea, and automated gates check each finished move for faults, such as a figure cut off at the edge of the frame. A person has the last word: a known fault can be accepted, but only by name and with a reason. Claude drives the tools and keeps the process repeatable. A second stage, Tivoli, is playable as a test stage.",
    status: "in progress",
    collaborators: ["Sebastian Schoustrup-Thomsen"],
    tools: ["Unity", "C#", "Krea", "ComfyUI", "Kohya", "Blender", "Claude"],
    links: [
      { label: "Krea", href: "https://www.krea.ai/" },
      { label: "ComfyUI", href: "https://www.comfy.org/" },
      { label: "Kohya", href: "https://github.com/bmaltais/kohya_ss" },
      { label: "Blender", href: "https://www.blender.org/" },
      { label: "Claude", href: "https://claude.ai" },
    ],
    media: [
      {
        type: "image",
        src: "/projects/endbringers/nyhavn-first-zones.jpg",
        alt: "Nyhavn at dusk with colourful houses, boats and a cobbled quay, in comic style",
        caption: "Nyhavn, the first stage: the opening zones",
      },
      {
        type: "image",
        src: "/projects/endbringers/nyhavn-blockout-to-stage.jpg",
        alt: "Two versions of the same quay: simple 3D shapes above, the painted comic version below",
        caption: "From Blender block-out to painted stage",
      },
      {
        type: "image",
        src: "/projects/endbringers/sprites-sebastian-and-lee.jpg",
        alt: "Two rows of fighting poses, one for each playable character",
        caption: "Frames from the combos of the two playable characters, Sebastian and Lee",
      },
      {
        type: "image",
        src: "/projects/endbringers/nyhavn-last-zone.jpg",
        alt: "A cobbled bridge and a lit food stall by the canal at night",
        caption: "Nyhavn: the bridge and the last zone",
      },
      {
        type: "image",
        src: "/projects/endbringers/tivoli-concept.jpg",
        alt: "A white palace with domes and a fountain, lit up at night",
        caption: "Concept art for the second stage, Tivoli",
      },
    ],
    updates: [
      {
        date: "Before October 2026",
        title: "Paused",
        body: "Development stopped. With the tools we had, we could not get **consistent animations** or **side-on backgrounds** that looked like they belonged to the same game. Every generated frame was impressive on its own and wrong next to the one before it. A beat 'em up lives on that consistency, so rather than push on with a game that looked like a collage, we put it down.",
      },
      {
        date: "October 2026",
        title: "The challenge is solved",
        body: "We found a way through by building a pipeline instead of looking for a better prompt. **ComfyUI** generates the art, **Blender** gives us control over pose and perspective, and **Claude** drives the tools and keeps the process repeatable. Unity is back in the picture as the engine.",
      },
      {
        date: "October 2026",
        title: "Training a LoRA on backgrounds",
        body: "We trained a **LoRA** on 32 pictures of the background style, so every location comes out in one consistent look. Choosing the training set turned out to be the real work: it is a curation job, and the taste has to come from us.",
      },
      {
        date: "December 2026",
        title: "Characters move to Krea",
        body: "We retired the 3D route for characters. Their moves are now made as clips in **Krea** and turned into sprites. Blender still blocks out the stages. AI clips fail in ways that are easy to miss, so we built **automated gates** that check every move, and tested the gates on samples we knew were good and bad.",
      },
      {
        date: "December 2026",
        title: "Nyhavn plays from start to finish",
        body: "All four zones of the first stage are painted as **one continuous street**, and two players can fight through it together.",
      },
      {
        date: "December 2026",
        title: "Lesson learned: the leaning houses",
        body: `The street is painted in zones, each from its own camera window in one Blender scene. I reused the camera from the first painted zone, which was **tilted down 14°**. Far off to the side, that tilt makes everything upright lean, by about 25° at worst, and the repaint followed the block-out faithfully.

![Two versions of the same houses: leaning to one side above, standing straight below](/projects/endbringers/lesson-leaning-houses.jpg "Above: the first round, from the tilted camera. Below: the same houses from the level camera")

The first round of one zone was thrown away. In the zone beside it the lean was smaller, and I only saw it once it was in the game. Both are now painted from a **level camera with a vertical lens shift**, which keeps the framing and the houses straight. The rule is written into our stage guide, because a mistake in the block-out is cheap to fix before painting and expensive after.`,
      },
      {
        date: "December 2026",
        title: "New players, same-day changes",
        body: "Two new players tried the game on 25 December and enjoyed it. We built all five of their notes **the same day**, including a faster game and larger throw areas.",
      },
    ],
  },
  {
    slug: "brians-origin",
    repo: "brians-origin-story",
    milestone: "third review before print · Dec 2026",
    title: "Brian's Origin",
    type: "creative",
    typeLabel: "comic",
    teaser:
      "A 33-page comic made with my son, now in its third review before print. AI draws the panels, and a pipeline of our own turns them into a book.",
    description:
      "Brian's Origin is a 33-page comic in five acts, co-created with my son and now in its third review before print. Brian, a surfer, speaks up against the wrong people and is left to die in the Australian outback. An elder teaches him to live with the land, and he comes back to stand up to the warlord Mad Mick. The project explores the role of the creative director in AI-assisted storytelling. The pages are drawn with Google's image models, and a pipeline of small Python scripts turns them into a book: it puts corrected panels back into their pages, cleans and upscales the art with ComfyUI, sets every page on the same grid, draws new captions and speech bubbles, and makes 300 dpi print files with A4 test sheets. Small faults are fixed one panel at a time with an image-editing model, using the character sheets as reference. After each review we write down what is wrong, page by page, and build the book again. The question at the heart of the project: how much of the creative vision belongs to the director, and how much to the tools?",
    status: "in progress",
    collaborators: ["Sebastian Schoustrup-Thomsen"],
    tools: ["Gemini", "ComfyUI", "Krea", "Python", "Photoshop", "Scenario", "Claude"],
    media: [
      {
        type: "image",
        src: "/projects/brians-origin/page-01.jpg",
        alt: "Comic page: surfers on a beach, a deal behind a van and a confrontation",
        caption: "Page 1: Brian's life before the outback",
      },
      {
        type: "image",
        src: "/projects/brians-origin/page-07.jpg",
        alt: "Comic page: an elder teaches Brian to track and hunt in the desert",
        caption: "Page 7: the elder teaches Brian",
      },
      {
        type: "image",
        src: "/projects/brians-origin/page-11.jpg",
        alt: "Comic page: Brian and the elder run from gunfire and hide in a cave",
        caption: "Page 11: on the run",
      },
      {
        type: "image",
        src: "/projects/brians-origin/page-20-before-and-after.jpg",
        alt: "The same comic page twice: the first version and the corrected print version",
        caption: "Page 20 before and after the pipeline: standard grid, no header, and a corrected Dusty",
      },
    ],
    updates: [
      {
        date: "November 2026",
        title: "A pipeline from page to print",
        body: "We built a **pipeline** that takes the finished pages through correction, cleaning, upscaling, layout and print files. The first review on 25 November found cropped captions, uneven layouts and a page out of style, so every page was rebuilt on **one standard grid**.",
      },
      {
        date: "December 2026",
        title: "Second review",
        body: "The second round, on 2 December, was about details: white seams in the panel borders, a hammer that was too short, and an arm that came from the wrong side. We also learned that an image model can **swap one character for another** when you only ask it to change a hammer.",
      },
      {
        date: "December 2026",
        title: "Third review before print",
        body: "The third round, on 9 December, was about **consistency**: wristbands that changed colour, a blade that changed length, and two characters who didn't look like themselves. One crowded page became two, so the book is now **33 pages**.",
      },
    ],
    links: [
      { label: "ComfyUI", href: "https://www.comfy.org/" },
      { label: "Krea", href: "https://www.krea.ai/" },
      { label: "Scenario", href: "https://app.scenario.com/" },
      { label: "Claude", href: "https://claude.ai" },
      { label: "Gemini", href: "https://gemini.google.com/app" },
    ],
  },
  {
    slug: "c64-demo-1984",
    title: "Commodore 64 Demo — 1984",
    type: "ai",
    typeLabel: "AI · retro",
    teaser:
      "A C64 demo powered by a 2MB small language model running locally on a cartridge — making the demo dynamic with an SLM.",
    description:
      "This project explores whether a small language model (2MB) can run locally on a Commodore 64 via a cartridge, and if so, whether it can make a classic demo scene dynamic and responsive. Using Oscar 64 for development, Scenario for visual assets, and Claude and Gemini for research and design decisions, the project sits at the intersection of retro computing nostalgia and cutting-edge AI miniaturisation. A love letter to 1984 written in the language of 2025.",
    status: "concept",
    tools: ["Oscar 64", "Photoshop", "Scenario", "Claude", "Gemini"],
    links: [
      { label: "Claude", href: "https://claude.ai" },
      { label: "Gemini", href: "https://gemini.google.com/app" },
    ],
  },
  {
    slug: "game-over",
    title: "Game Over",
    type: "web",
    typeLabel: "interactive · podcast",
    teaser:
      "A multi-platform autofiction story combining podcast, interactive animations and generational narrative — for the generation born in 1975.",
    description:
      "Game Over is a multi-platform storytelling project combining podcast episodes, interactive web animations and AI-generated visuals. The story is autofiction — a generational narrative about the people born in 1975, who grew up alongside the personal computer, the internet and now AI. It asks what it means to have lived through every major technological shift of the last 50 years. The project uses Scenario for visual world-building, Claude and Gemini for writing and narrative structure.",
    status: "concept",
    tools: ["Scenario", "Claude", "Gemini"],
    links: [
      { label: "Claude", href: "https://claude.ai" },
      { label: "Gemini", href: "https://gemini.google.com/app" },
    ],
  },
];

export const EXPERIENCE = [
  {
    years: "2024 – 2026",
    company: "Raw Power Labs",
    role: "// frontend engineer",
    desc: "Frontend engineering with a focus on AI-powered products and platforms. Copenhagen metropolitan area.",
  },
  {
    years: "2024",
    company: "AO Johansen",
    role: "// app developer · React Native",
    desc: "Developed and maintained the company's React Native app for iOS and Android. Testing pipeline and app store publishing.",
  },
  {
    years: "2022 – 2023",
    company: "Schultz A/S",
    role: "// senior software developer",
    desc: "Delivery architect on a micro frontend and microservice architecture for a global company's internal coworker app.",
  },
  {
    years: "2017 – 2022",
    company: "Capgemini Danmark",
    role: "// senior consultant · lead frontend",
    desc: "Lead frontend developer for large enterprise clients. Bridging business requirements and technical implementation. Designed solution architecture for agile teams.",
  },
  {
    years: "2014 – 2016",
    company: "Politiken",
    role: "// web developer",
    desc: "Development and maintenance of politiken.dk including a personalized content project and full redesign.",
  },
  {
    years: "2007 – 2012",
    company: "Iwerksom",
    role: "// founder · independent",
    desc: "Own consultancy. Web development, e-commerce, and bespoke web solutions for clients.",
  },
] as const;

export const STACK_PRIMARY = [
  "React",
  "Next.js",
  "React Native",
  "TypeScript",
  "AI APIs",
] as const;

export const STACK_SECONDARY = [
  "Micro frontends",
  "Node.js",
  "Tailwind CSS",
  "DevOps",
  "Microservices",
  "REST / GraphQL",
  "iOS / Android publishing",
  "Vite",
  "Git",
  "Agile / Scrum",
  "Solution architecture",
  "HTML / CSS",
  "PHP / MySQL",
] as const;

export const CONTACT = [
  {
    label: "Email",
    value: "jonas@schoustrup-thomsen.dk",
    href: "mailto:jonas@schoustrup-thomsen.dk",
  },
  {
    label: "LinkedIn",
    value: "jonasschoustrupthomsen",
    href: "https://www.linkedin.com/in/jonasschoustrupthomsen",
  },
  {
    label: "Personal site",
    value: "schoustrup-thomsen.dk",
    href: "https://www.schoustrup-thomsen.dk",
  },
  { label: "Location", value: "Kastrup, Copenhagen DK", href: null },
] as const;
