import React from 'react';
import { Navbar, NavbarBackLink } from 'konsta/react';

import { FLAT_NAVBAR_CLASS, FLAT_NAVBAR_COLORS } from './konstaFlatNavbar';

type KonstaTaskNavbarProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  right?: React.ReactNode;
};

/** Material top app bar — flat surface, toolbar back affordance. */
export function KonstaTaskNavbar({ title, subtitle, onBack, right }: KonstaTaskNavbarProps) {
  return (
    <Navbar
      className={FLAT_NAVBAR_CLASS}
      colors={FLAT_NAVBAR_COLORS}
      outline
      centerTitle={false}
      title={title}
      subtitle={subtitle}
      innerClassName="!min-h-16 !items-center"
      titleClassName="!opacity-100 flex min-h-0 flex-col justify-center"
      titleFontSizeMaterial={subtitle ? 'text-task-title-compact' : 'text-task-title'}
      left={
        <NavbarBackLink
          showText={false}
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
        />
      }
      right={right}
    />
  );
}