import type { OnboardingStepId } from './onboardingSteps';

/** Mobile PNGs in `public/onboarding/` (regenerate: npm run capture:onboarding). */
export const onboardingPreviewSrc = (stepId: OnboardingStepId): string =>
  `${import.meta.env.BASE_URL}onboarding/${stepId === 'mapSpot' ? 'map' : stepId}-mobile.png`;

/** Map in Details view (spot names visible), used for the toggle animation. */
export const onboardingMapDetailPreviewSrc = `${import.meta.env.BASE_URL}onboarding/mapDetail-mobile.png`;

/** Spot form for a vacant spot, filled in with Register enabled. */
export const onboardingSpotFormPreviewSrc = `${import.meta.env.BASE_URL}onboarding/mapSpotForm-mobile.png`;