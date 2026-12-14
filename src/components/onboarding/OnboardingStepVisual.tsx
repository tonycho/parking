import React from 'react';

import { useI18n } from '../../i18n/I18nProvider';
import { onboardingPreviewSrc } from '../../onboarding/onboardingPreviewImages';
import type { OnboardingStepId } from '../../onboarding/onboardingSteps';

type OnboardingStepVisualProps = {
  stepId: OnboardingStepId;
};

export function OnboardingStepVisual({ stepId }: OnboardingStepVisualProps) {
  const { t } = useI18n();
  const stepKey = `onboarding.steps.${stepId}` as const;
  const src = onboardingPreviewSrc(stepId);
  const alt = t(`${stepKey}.title`);

  return (
    <figure className="mx-auto w-full max-w-[min(100%,22rem)]">
      <div className="overflow-hidden rounded-2xl border border-weak bg-tertiary shadow-[0_8px_30px_-12px_rgba(15,23,42,0.2)]">
        <img
          src={src}
          alt={alt}
          className="block h-auto w-full object-cover object-top"
          width={412}
          height={520}
          loading="eager"
          decoding="async"
        />
      </div>
    </figure>
  );
}