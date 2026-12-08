/* ==========================================================================
   Tailwind configuration (loaded after js/tailwind-play.js)
   Add your own design tokens here — they become normal Tailwind classes,
   e.g. font-display, font-hand, font-mono, bg-ink, text-paper.
   ========================================================================== */
tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        display: ['"Handjet"', '"Arial Black"', "sans-serif"],
        hand: ['"Just Me Again Down Here"', '"Comic Sans MS"', "cursive"],
        mono: ['"DM Mono"', "ui-monospace", "monospace"],
        serif: ['"Instrument Serif"', "Georgia", "serif"],
      },
      colors: {
        ink: "var(--ca-ink)",
        paper: "var(--ca-surface)",
        blue: "var(--ca-blue)",
        yellow: "var(--ca-yellow)",
        yellowsoft: "var(--ca-yellow-soft)",
        magenta: "var(--ca-magenta)",
        cyan: "var(--ca-cyan)",
        mint: "var(--ca-mint)",
        chrome: "var(--ca-chrome)",
        tick: "var(--ca-tick)",
      },
    },
  },
};
