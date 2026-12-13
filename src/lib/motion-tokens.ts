export const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;
export const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_SMOOTH = {
  type: "spring" as const,
  stiffness: 220,
  damping: 26,
  mass: 1,
};

export const SPRING_MAGNETIC = {
  type: "spring" as const,
  stiffness: 320,
  damping: 20,
  mass: 0.4,
};

export const DURATION = {
  fast: 0.25,
  medium: 0.55,
  slow: 0.85,
  curtain: 0.9,
} as const;

export const GSAP_CURTAIN_EASE = "power4.inOut";
export const GSAP_REVEAL_EASE = "power3.out";

/**
 * Single named setting controlling whether the doodle mascot covers its eyes
 * when a password input is masked (hidden). Flip to false to invert.
 */
export const MASCOT_COVER_EYES_ON_MASKED_PASSWORD = true;
