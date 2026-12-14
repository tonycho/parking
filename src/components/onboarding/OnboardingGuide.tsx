import React, { useEffect, useMemo, useState } from 'react';

import { BottomSheet } from '../BottomSheet';
import {
  chipSelectedClassName,
  slideUpActionButtonClassName,
} from '../form/formFieldStyles';

const onboardingBackButtonClassName =
  'min-h-11 shrink-0 rounded-xs border border-weak bg-primary px-4 text-base font-medium text-secondary transition-colors hover:bg-tertiary hover:text-primary';
import { useI18n } from '../../i18n/I18nProvider';
import {
  buildOnboardingSteps,
  type OnboardingStepId,
} from '../../onboarding/onboardingSteps';
import { OnboardingStepVisual } from './OnboardingStepVisual';

type OnboardingGuideProps = {
  open: boolean;
  isAdmin: boolean;
  isWelcomeTeam: boolean;
  onComplete: () => void | Promise<void>;
};

export function OnboardingGuide({
  open,
  isAdmin,
  isWelcomeTeam,
  onComplete,
}: OnboardingGuideProps) {
  const { t } = useI18n();
  const steps = useMemo(
    () => buildOnboardingSteps(isAdmin, isWelcomeTeam),
    [isAdmin, isWelcomeTeam],
  );
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  const stepId: OnboardingStepId = steps[stepIndex] ?? 'done';
  const isLast = stepIndex >= steps.length - 1;
  const stepKey = `onboarding.steps.${stepId}` as const;

  const finish = () => {
    void Promise.resolve(onComplete());
  };

  const goNext = () => {
    if (isLast) {
      finish();
      return;
    }
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  };

  const goBack = () => {
    setStepIndex((i) => Math.max(0, i - 1));
  };

  return (
    <BottomSheet
      open={open}
      onClose={finish}
      title={t(`${stepKey}.title`)}
      subtitle={t('onboarding.progress', {
        current: stepIndex + 1,
        total: steps.length,
      })}
      size="full"
      swipeToDismiss
      embedBodyScroll
      showCloseButton
      headerCloseLabel={t('onboarding.skip')}
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <div
            key={stepId}
            className="animate-onboarding-step-in flex flex-col gap-5"
          >
            <OnboardingStepVisual stepId={stepId} />
            <div
              className="flex justify-center gap-1.5"
              aria-hidden
            >
              {steps.map((id, i) => (
                <span
                  key={id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === stepIndex
                      ? 'w-7 bg-[var(--color-text-primary)]'
                      : i < stepIndex
                        ? 'w-1.5 bg-[var(--color-text-secondary)] opacity-50'
                        : 'w-1.5 bg-tertiary'
                  }`}
                />
              ))}
            </div>
            <p className="text-center text-base leading-relaxed text-secondary">
              {t(`${stepKey}.body`)}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2 border-t border-weak bg-primary px-4 py-3">
          {stepIndex > 0 ? (
            <button
              type="button"
              className={onboardingBackButtonClassName}
              onClick={goBack}
            >
              {t('onboarding.back')}
            </button>
          ) : null}
          <button
            type="button"
            className={`flex-1 font-semibold ${slideUpActionButtonClassName} ${chipSelectedClassName}`}
            onClick={goNext}
          >
            {isLast ? t('onboarding.getStarted') : t('onboarding.next')}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}