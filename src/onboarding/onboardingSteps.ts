export type OnboardingStepId =
  | 'map'
  | 'vehicles'
  | 'violations'
  | 'welcomeTeam'
  | 'admin'
  | 'done';

export function buildOnboardingSteps(
  isAdmin: boolean,
  isWelcomeTeam: boolean,
): OnboardingStepId[] {
  const steps: OnboardingStepId[] = ['map', 'vehicles', 'violations'];
  if (isWelcomeTeam) {
    steps.push('welcomeTeam');
  }
  if (isAdmin) {
    steps.push('admin');
  }
  steps.push('done');
  return steps;
}