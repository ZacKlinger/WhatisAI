export const homeFeature = {
  signal: '2026-11-21-riemann-proof',
  headline: 'The Riemann hypothesis',
  summary: 'How can you check a mathematical proof that AI helped write? Levent Alpöge worked with Claude on a puzzle about prime numbers. The Lean and Mathlib communities checked his proof. Try tracing the curve to see why a few examples could never settle the question.',
  question: {
    prompt: 'What if you checked a trillion examples and every one fit the pattern? What would show that the pattern holds in every case?',
    choices: [
      { id: 'samples', label: 'Plot another trillion crossings.', feedback: 'More crossings extend the sample. A zero beyond the sample could still behave differently.' },
      { id: 'proof', label: 'Check a proof of the exact mathematical statement.', feedback: 'The statement specifies every nontrivial zero. A valid proof covers them all.' },
      { id: 'agreement', label: 'Ask a second AI to agree.', feedback: 'Two models can share a mistake. Checking a derivation provides a way to catch one.' },
    ],
    answer: 'proof',
    takeaway: 'A proof covers every case.',
    explanation: 'The verifiers checked that the code expressed the intended theorem. Independent proof checkers then validated its derivation. The graph lets you inspect individual examples of that theorem.',
  },
  lesson: 'reasoning-models',
  lessonAnchor: 'learn-with',
  lessonHeading: 'How can a model check its reasoning?',
  lessonSummary: 'Explore problems with answers you can verify, then see what changes when an AI gets more attempts.',
};
export type StoryQuestionData = typeof homeFeature.question;
