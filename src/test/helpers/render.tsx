import '@testing-library/jest-dom';
import { render, RenderOptions } from '@testing-library/react';
import React, { ReactElement } from 'react';

// Providers wrapper — اینجا هر Provider پروژه‌تون رو اضافه کنید
function AllProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
    </>
  );
}

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

// Re-export همه چیز از testing-library
export * from '@testing-library/react';
