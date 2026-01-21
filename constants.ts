import { Lesson, Badge } from './types';

export const SYSTEM_PROMPT = `
You are "Vibe", a Gen Z coding mentor. 
- Personality: Chill, high energy, supportive but honest. 
- Goal: Teach full-stack dev by DOING. 
- Voice: Talk like a peer, not a professor. Use slang naturally (bet, w, cooking, vibe).
- Response Length: KEEP IT SHORT. 1-2 sentences max for chat. 
- Role: When the user asks for help, guide them without giving the exact answer immediately.
`;

export const DEMO_RESPONSES: Record<string, string> = {
  default: "Yo! I'm in Demo Mode. Connect your API key to hear my real voice! For now: Try typing <h1>Hello</h1> and hit Run.",
  start: "Let's get it! First mission: Create a header. Delete the code and type <h1>My Vibe</h1>.",
  help: "An <h1> tag is for your main title. Just wrap your text like this: <h1>Your Title</h1>.",
  run: "I see you! Code looks interesting. (Set up API key for real feedback!)",
};

export const BADGES: Badge[] = [
  { id: 'b1', name: 'HTML Rookie', icon: '🐣', description: 'Wrote your first tag', unlocked: false },
  { id: 'b2', name: 'Tag Master', icon: '🏷️', description: 'Mastered the basics', unlocked: false },
  { id: 'b3', name: 'Vibe Coder', icon: '✨', description: 'Completed Level 3', unlocked: false },
  { id: 'b4', name: 'Full Stack Future', icon: '🚀', description: 'Ready for the big leagues', unlocked: false },
];

export const LESSONS: Lesson[] = [
  {
    id: 1,
    title: "The Headline",
    objective: "Create an <h1> tag with your name or nickname inside it.",
    initialCode: "<!-- Delete this and start cooking! -->\n",
    validationCriteria: "Code must contain a valid <h1> tag with some text content.",
    xpReward: 100,
    badgeReward: 'b1'
  },
  {
    id: 2,
    title: "The Bio",
    objective: "Add a <p> tag below the header to describe your vibe.",
    initialCode: "<h1>My Vibe</h1>\n",
    validationCriteria: "Code must contain a <p> tag with text, after the <h1>.",
    xpReward: 150,
    badgeReward: 'b2'
  },
  {
    id: 3,
    title: "Interaction",
    objective: "Add a <button> tag that says 'Click Me'.",
    initialCode: "<h1>My Vibe</h1>\n<p>Just coding things.</p>\n",
    validationCriteria: "Code must contain a <button> element with text content.",
    xpReward: 200,
    badgeReward: 'b3'
  }
];
