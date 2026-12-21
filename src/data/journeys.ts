export interface Journey {
  id: string;
  title: string;
  question: string;
  promise: string;
  introduction: string;
  steps: { module: string; why: string }[];
  activity: string;
}

export const journeys: Journey[] = [
  {
    id: 'understand', title: 'Understand AI', question: 'How does a chatbot write a reply?',
    promise: 'Follow an idea from examples to learning to an answer.',
    introduction: 'Take a sentence apart, train a tiny network and see how a chatbot builds a reply one piece at a time.',
    steps: [
      { module: 'tokens', why: 'See how a model breaks text into pieces it can process.' },
      { module: 'neural-networks', why: 'Train a tiny network and watch its predictions change.' },
      { module: 'inference', why: 'Follow how a trained language model generates an answer.' },
    ],
    activity: 'Explain to a friend how training differs from answering a prompt. Use an example, and name one thing a convincing answer does not guarantee.',
  },
  {
    id: 'use', title: 'Put AI to work', question: 'Where could AI save me time?',
    promise: 'Use the 4Ds to choose, direct, evaluate, and take responsibility for AI-assisted work.',
    introduction: 'Pick a familiar task, like comparing three venues for an event. Decide what to ask an assistant to do and how you’ll check the result.',
    steps: [
      { module: 'ai-fluency', why: 'Practice deciding what to hand off to AI and what to check yourself.' },
      { module: 'agents-and-tools', why: 'Understand what retrieval and tools add, and where verification still matters.' },
      { module: 'evaluation-science', why: 'Design a fair comparison with your current way of working.' },
      { module: 'evidence-on-work', why: 'Compare real studies of where AI helped people and where it slowed them down.' },
    ],
    activity: 'Compare doing the task yourself with getting help from AI. Count the minutes you spent checking and correcting the answer. Which approach worked better?',
  },
  {
    id: 'research', title: 'Read AI research', question: 'Can I trust that headline about AI?',
    promise: 'Find the claim, inspect the evidence, and locate the limits.',
    introduction: 'If a headline says an AI passed a test, what did it have to do? Follow the claim back to the original report and see what the test left out.',
    steps: [
      { module: 'reading-the-corpus', why: 'Get your bearings in a paper or policy document with a three-pass reading.' },
      { module: 'benchmarks', why: 'Find out what a headline score measures—and what it leaves out.' },
      { module: 'system-cards', why: 'See how a lab describes the tests it ran and the risks it found.' },
    ],
    activity: 'Pick one publication. Write down its main claim, one supporting result, one important limitation, and a question you would ask its authors.',
  },
  {
    id: 'anticipate', title: 'Anticipate change', question: 'How might AI change my job?',
    promise: 'Build a view you can explain—and revise as evidence changes.',
    introduction: 'Start with a task you do every week. Even if AI can do part of it, what would have to change before your workplace could use it?',
    steps: [
      { module: 'measuring-exposure', why: 'Distinguish a task AI could affect from a job it will replace.' },
      { module: 'measuring-progress', why: 'Examine capability trends and the limits of extrapolating them.' },
      { module: 'forming-a-view', why: 'Compare scenarios, name your assumptions, and decide what would change your mind.' },
    ],
    activity: 'Make one dated prediction about a task in your field. Record your confidence, the evidence behind it, and a specific observation that would make you revise it.',
  },
];
