export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const COLORS = {
  ink: '#050b16',
  inkSoft: '#0d141f',
  panel: '#111a29',
  gold: '#f6c453',
  goldSoft: '#ffe4b1',
  sky: '#38bdf8',
  cobalt: '#1d4ed8',
  mint: '#7dffc4',
  emerald: '#10b981',
  white: '#f7f4ee',
  muted: '#98a4ba',
};

export interface Chapter {
  id: string;
  number: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  image: string;
  imageWidth: number;
  imageHeight: number;
  scrollFrom: number;
  scrollTo: number;
  accent: string;
  duration: number;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'landing',
    number: '01',
    label: 'Welcome',
    eyebrow: 'One focused arena',
    title: 'Everything you need to study sharper.',
    description:
      'Mock questions, timed drills, structured notes and active recall in one learning space for JSS3 and SS3 scholars.',
    bullets: ['JSS3 & SS3 · WAEC · NECO', 'No password — nickname login', 'Progress saved to each student'],
    image: 'assets/screens/landing.png',
    imageWidth: 1600,
    imageHeight: 1000,
    scrollFrom: 0,
    scrollTo: 0,
    accent: COLORS.gold,
    duration: 240,
  },
  {
    id: 'practice',
    number: '02',
    label: 'Practice',
    eyebrow: 'Mock exam practice',
    title: 'Practice with clarity, not guesswork.',
    description:
      'Choose a level and subject, then work through past questions with instant explanations and focused feedback.',
    bullets: ['Instant step-by-step feedback', 'Topic-by-topic mastery', '5 achievement badges'],
    image: 'assets/screens/practice.png',
    imageWidth: 1600,
    imageHeight: 1189,
    scrollFrom: 0,
    scrollTo: 70,
    accent: '#60a5fa',
    duration: 180,
  },
  {
    id: 'study',
    number: '03',
    label: 'Study',
    eyebrow: 'Study hub',
    title: 'A syllabus that stays organised.',
    description:
      'Structured keypoints, formulas and definitions grouped by level, subject and topic so revision always has a clear path.',
    bullets: ['Current Affairs', 'English', 'General Knowledge'],
    image: 'assets/screens/study.png',
    imageWidth: 1600,
    imageHeight: 1000,
    scrollFrom: 0,
    scrollTo: 0,
    accent: COLORS.mint,
    duration: 150,
  },
  {
    id: 'recall',
    number: '04',
    label: 'Recall',
    eyebrow: 'Notes & active recall',
    title: 'Read it. Hide it. Recall it.',
    description:
      'Students type answers from memory, compare against model answers, and return on a spaced review schedule.',
    bullets: ['Server-checked recall', 'Focused practice modes', 'Retention tracking'],
    image: 'assets/screens/recall.png',
    imageWidth: 1600,
    imageHeight: 1793,
    scrollFrom: 0,
    scrollTo: 330,
    accent: '#c4b5fd',
    duration: 210,
  },
  {
    id: 'progress',
    number: '05',
    label: 'Progress',
    eyebrow: 'Personal progress',
    title: 'See exactly what is sticking.',
    description:
      'Every saved nickname keeps accurate attempts, best scores, average accuracy, time and full try history.',
    bullets: ['Subject-by-subject accuracy', 'Per-card try history', 'Streaks and milestones'],
    image: 'assets/screens/dashboard.png',
    imageWidth: 1600,
    imageHeight: 1685,
    scrollFrom: 0,
    scrollTo: 250,
    accent: COLORS.sky,
    duration: 180,
  },
  {
    id: 'leaderboard',
    number: '06',
    label: 'Leaderboard',
    eyebrow: 'The leaderboard',
    title: 'Turn effort into momentum.',
    description:
      'Students see where they rank by saved nickname and keep pushing toward the next milestone.',
    bullets: ['Rank by nickname', 'Compare school performance', 'Celebrate every milestone'],
    image: 'assets/screens/leaderboard.png',
    imageWidth: 1600,
    imageHeight: 2594,
    scrollFrom: 0,
    scrollTo: 360,
    accent: COLORS.gold,
    duration: 150,
  },
];

export const INTRO_DURATION = 120;
export const OUTRO_DURATION = 150;
export const TRANSITION_DURATION = 22;
