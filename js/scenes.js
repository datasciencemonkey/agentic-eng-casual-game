/* ============================================================
   scenes.js — Scene definitions for "Is Dev a Simulation?"
   ============================================================ */

export const scenes = {

  act1_opening: {
    id: 'act1_opening',
    chapter: 1,
    chapterTitle: 'The Brief',
    lines: [
      { text: "You've shipped 200 projects.", pause: 3000 },
      { text: "How many shipped the way you planned?", pause: 3000 },
      { text: "How many shipped on time?", pause: 2000 },
      { text: "You already know the answer.", pause: 2000 },
    ],
    next: null, // Will be wired in Task 2
  },

};
