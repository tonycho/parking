import React from 'react';
import { Pointer } from 'lucide-react';

import { useI18n } from '../../i18n/I18nProvider';
import { ONBOARDING_DEMO_POSITIONS } from '../../onboarding/onboardingDemoPositions';
import {
  onboardingMapDetailPreviewSrc,
  onboardingPreviewSrc,
  onboardingSpotFormPreviewSrc,
} from '../../onboarding/onboardingPreviewImages';
import type { OnboardingStepId } from '../../onboarding/onboardingSteps';

type OnboardingStepVisualProps = {
  stepId: OnboardingStepId;
};

type DemoPoint = { x: number; y: number };

const imageClassName = 'block h-auto w-full object-cover object-top';

const pct = (point: DemoPoint) => ({ left: `${point.x}%`, top: `${point.y}%` });

function PreviewImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={`${imageClassName} ${className}`}
      width={412}
      height={520}
      loading="eager"
      decoding="async"
    />
  );
}

function TapRipple({ at, className }: { at: DemoPoint; className: string }) {
  return (
    <span className="pointer-events-none absolute" style={pct(at)} aria-hidden>
      <span
        className={`${className} absolute -left-5 -top-5 h-10 w-10 rounded-full bg-[var(--color-cta-bg)]`}
      />
    </span>
  );
}

function TapHand({ className }: { className: string }) {
  return (
    <span className={`${className} absolute block origin-top-left`} aria-hidden>
      <Pointer
        className="-ml-[10px] -mt-[2px] h-8 w-8 fill-white text-slate-900 drop-shadow-[0_2px_4px_rgba(15,23,42,0.35)]"
        strokeWidth={1.75}
      />
    </span>
  );
}

/** Loops: hand taps the map view toggle, map crossfades to Details, taps again back to Fit. */
function MapToggleDemo({ alt }: { alt: string }) {
  const toggle = ONBOARDING_DEMO_POSITIONS.mapToggle;
  return (
    <div className="relative">
      <PreviewImage src={onboardingPreviewSrc('map')} alt={alt} />
      <PreviewImage
        src={onboardingMapDetailPreviewSrc}
        alt=""
        className="animate-onboarding-map-detail absolute inset-0"
      />
      <TapRipple at={toggle} className="animate-onboarding-map-ripple" />
      <span className="pointer-events-none absolute" style={pct(toggle)}>
        <TapHand className="animate-onboarding-map-pointer" />
      </span>
    </div>
  );
}

/** Loops: hand taps a vacant spot, the spot form opens, hand taps Register. */
function SpotRegisterDemo({ alt }: { alt: string }) {
  const { mapSpot, mapSpotRegister } = ONBOARDING_DEMO_POSITIONS;
  const handVars = {
    '--demo-from-x': `${mapSpot.x}%`,
    '--demo-from-y': `${mapSpot.y}%`,
    '--demo-to-x': `${mapSpotRegister.x}%`,
    '--demo-to-y': `${mapSpotRegister.y}%`,
    ...pct(mapSpot),
  } as React.CSSProperties;

  return (
    <div className="relative">
      <PreviewImage src={onboardingPreviewSrc('map')} alt={alt} />
      <PreviewImage
        src={onboardingSpotFormPreviewSrc}
        alt=""
        className="animate-onboarding-spot-form absolute inset-0"
      />
      <TapRipple at={mapSpot} className="animate-onboarding-spot-ripple" />
      <TapRipple at={mapSpotRegister} className="animate-onboarding-register-ripple" />
      <span className="animate-onboarding-spot-hand-path pointer-events-none absolute" style={handVars}>
        <TapHand className="animate-onboarding-spot-hand" />
      </span>
    </div>
  );
}

export function OnboardingStepVisual({ stepId }: OnboardingStepVisualProps) {
  const { t } = useI18n();
  const alt = t(`onboarding.steps.${stepId}.title`);

  let visual: React.ReactNode;
  if (stepId === 'map') visual = <MapToggleDemo alt={alt} />;
  else if (stepId === 'mapSpot') visual = <SpotRegisterDemo alt={alt} />;
  else visual = <PreviewImage src={onboardingPreviewSrc(stepId)} alt={alt} />;

  return (
    <figure className="mx-auto w-full max-w-[min(100%,22rem)]">
      <div className="overflow-hidden rounded-2xl border border-weak bg-tertiary shadow-[0_8px_30px_-12px_rgba(15,23,42,0.2)]">
        {visual}
      </div>
    </figure>
  );
}
