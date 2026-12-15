import type { OnboardingStepId } from './onboardingSteps';

/** Mobile PNGs in `public/onboarding/` (regenerate: npm run capture:onboarding). */
export const onboardingPreviewSrc = (stepId: OnboardingStepId): string =>
  `/onboarding/${stepId === 'mapSpot' ? 'map' : stepId}-mobile.png`;

/** Map in Details view (spot names visible), used for the toggle animation. */
export const onboardingMapDetailPreviewSrc = '/onboarding/mapDetail-mobile.png';

/** Spot form for a vacant spot, filled in with Register enabled. */
export const onboardingSpotFormPreviewSrc = '/onboarding/mapSpotForm-mobile.png';