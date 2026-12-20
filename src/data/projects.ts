import type { Branch } from './log';

export interface Section { heading: string; paragraphs?: string[]; list?: string[] }
export interface Project {
  slug: string;
  name: string;
  branch: Branch;
  summary: string;
  stack: string;
  when: string;
  role: string;
  link?: { href: string; label: string };
  note?: string;
  sections: Section[];
}

export const projects: Project[] = [
  {
    slug: 'toolsfusion',
    name: 'ToolsFusion',
    branch: 'tf',
    summary: 'Free tools for freelancers and small businesses, built on my own. Everything runs in the browser.',
    stack: 'Laravel 13 (as the build step), Alpine.js, Tailwind CSS, Vitest, Playwright, Cloudflare Workers',
    when: 'August 2026, rebuilt as a static site in December 2026',
    role: 'Everything: idea, code, design and hosting. Every commit is mine.',
    sections: [
      {
        heading: 'What it is',
        paragraphs: [
          'A site with free tools people kept searching for: Stripe and PayPal fee calculators, an AI token cost counter, a freelance rate calculator, an invoice PDF maker, QR code and barcode generators, JSON to Excel and CSV converters, an image compressor and more.',
          'The first version ran on a Laravel server. It wasn\'t getting enough traffic to justify the monthly hosting bill, so I took it offline and rebuilt it as a static site. Now every tool runs in the browser and hosting costs nothing.',
        ],
      },
      {
        heading: 'How it is built',
        paragraphs: [
          'Every tool is one PHP class that implements a small interface and is listed in a registry. The class describes its own form fields, SEO text and structured data, and the page and form are generated from that, so adding a tool needs no new routes, controllers or views.',
          'For the static version, each tool\'s math moved into a small JavaScript handler with a pure calculate() function. Laravel now only runs at build time: one artisan command renders every page to plain HTML, along with the sitemap, robots.txt, a 404 page and the security headers. Cloudflare Workers serves those files for free.',
        ],
        list: [
          'Calculators, converters and generators grouped into three hubs',
          'JSON, CSV and Excel conversion in the browser with Papa Parse and SheetJS, so files never get uploaded',
          'Schema-driven SEO text and JSON-LD for every tool page',
          'Vitest tests for every handler, PHPUnit tests for the pages, sitemap and export, and Playwright tests against the built site',
          'GitHub Actions runs all the tests on every push and deploys main to Cloudflare',
        ],
      },
    ],
  },
  {
    slug: 'umbrella-motion',
    name: 'Umbrella Motion',
    branch: 'lv',
    summary: 'A platform volleyball clubs use to run leagues, tournaments, tryouts and registration.',
    stack: 'Laravel 12, Blade, Alpine.js, Tailwind CSS, Reverb, Sanctum, Square, Stripe',
    when: 'May 2026 to now',
    role: 'Developer at Quanum Tech Solutions, working for the client Umbrella TechWorks. The most commits after the lead developer.',
    link: { href: 'https://motion.umbrellatechworks.com', label: 'motion.umbrellatechworks.com' },
    note: 'Client work, so the code is private. Everything below is work I did myself.',
    sections: [
      {
        heading: 'Tournaments, leagues and matches',
        list: [
          'Tournament generation with validation, group stage points, playoff scheduling, brackets and standings',
          'League scheduling and public schedule pages',
          'Match records: squads, sets, substitutions, timeouts and fixtures, plus an officials module',
        ],
      },
      {
        heading: 'Registration and clubs',
        list: [
          'Kiosk and online event registration for athletes and guardians, free or paid through Square',
          'Digital consent forms with signed copies to download',
          'A court builder where directors place teams on courts, with live updates while they pick',
          'Multi-club memberships, tryouts by age group and coaches with more than one team',
        ],
      },
      {
        heading: 'Recruiting, evaluations and messages',
        list: [
          'Motion Recruit, a recruitment portal with outside athletes and coaches and video uploads compressed on the server',
          'Athlete evaluations with skill templates, template import and averages over a date range',
          'Email templates per organization, transactional emails, and the first phases of a communication hub',
          'A Ctrl+K search that works for every role',
        ],
      },
    ],
  },
  {
    slug: 'motion-resell',
    name: 'Motion Resell',
    branch: 'lv',
    summary: 'A marketplace for volleyball gear. I built its Community feature.',
    stack: 'Laravel 11, Livewire 3, queues, ffmpeg',
    when: 'October to December 2026',
    role: 'Developer at Quanum Tech Solutions, working for the client Umbrella TechWorks.',
    link: { href: 'https://resell.umbrellatechworks.com', label: 'resell.umbrellatechworks.com' },
    note: 'Client work, so the code is private. I didn\'t build the marketplace itself; these are the parts I did.',
    sections: [
      {
        heading: 'Community',
        list: [
          'Groups and a board with category filters, a Wanted filter, Near me and search',
          '"New since your last visit" badges and a live notifications popup',
          'Posts with up to four photos, a full-screen viewer, and GPS data removed from uploads',
          'One video per post, uploaded in resumable 25 MB parts and compressed to 720p by ffmpeg on its own queue, with thumbnails and signed playback links',
          'Removed posts and groups hide their media, and bring it back if they are restored',
        ],
      },
      {
        heading: 'Accounts and listings',
        list: [
          'Date of birth at sign-up: under 13 refused, 13 to 17 can buy and join the community, selling is 18 and over',
          'One account for buying and selling, with a switch between the two',
          'Account deletion that is blocked by undelivered orders and otherwise deletes or anonymizes the account and its files',
          'An optional video on each listing, using the same upload and compression pipeline',
          'OTP verification, order emails and a tax setting for sellers',
        ],
      },
    ],
  },
  {
    slug: 'ai-listing-tool',
    name: 'AI listing tool for eBay',
    branch: 'dj',
    summary: 'Turns product photos into eBay listings and exports them for bulk upload.',
    stack: 'Django 5.2, OpenAI API, Pillow, SQL Server',
    when: 'December 2025 to February 2026',
    role: 'Django intern at Quanum Tech Solutions. I wrote 20 of the 22 commits.',
    note: 'Client work, so the code is private.',
    sections: [
      {
        heading: 'What it does',
        list: [
          'You upload product photos and OpenAI drafts the title, description and item details',
          'Listings export as Sixbit XML for bulk upload to eBay, including item details, and can be regenerated',
          'Image processing for the photos: enhancement, brightness and contrast, watermarks',
        ],
      },
    ],
  },
  {
    slug: 'desktop-apps',
    name: 'Desktop apps for clients',
    branch: 'py',
    summary: 'Two years of freelance Python apps and automation.',
    stack: 'Python, PySide6, Tkinter, nodriver, Inno Setup',
    when: 'March 2024 to November 2025',
    role: 'Freelance developer, working directly with clients.',
    note: 'Client work, so the code is private.',
    sections: [
      {
        heading: 'Some of what I built',
        list: [
          'An eye exercise app with points, levels, several languages and timers per profile',
          'A media player that remembers its settings',
          'Amazon and Walmart automation for listing, buying and ASIN lookups',
          'A drag and drop video file manager',
          'A podcast question recorder that captures system audio',
          'Windows installers built with Inno Setup',
        ],
      },
    ],
  },
];
