import type { OnboardingStepId } from './onboardingSteps';

/** Mobile PNGs in `public/onboarding/` (regenerate: npm run capture:onboarding). */
export const onboardingPreviewSrc = (stepId: OnboardingStepId): string =>
  `/onboarding/${stepId}-mobile.png`;