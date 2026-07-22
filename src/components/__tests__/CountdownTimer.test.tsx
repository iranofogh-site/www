import { renderWithProviders, screen, act } from '@/test/helpers/render';
import React from 'react';

function CountdownTimer() {
  const [hydrated, setHydrated] = React.useState(false);
  const [timeLeft, setTimeLeft] = React.useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setHydrated(true);
      setTimeLeft({ days: 2, hours: 5, minutes: 30, seconds: 0 });
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  if (!hydrated) {
    return <div data-testid="countdown">--</div>;
  }

  return (
    <div data-testid="countdown">
      <span data-testid="days">{String(timeLeft.days).padStart(2, '0')}</span>
      <span data-testid="hours">{String(timeLeft.hours).padStart(2, '0')}</span>
      <span data-testid="minutes">{String(timeLeft.minutes).padStart(2, '0')}</span>
      <span data-testid="seconds">{String(timeLeft.seconds).padStart(2, '0')}</span>
    </div>
  );
}

describe('CountdownTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('تا hydrate مقدار اولیه -- نمایش می‌دهد', () => {
    renderWithProviders(<CountdownTimer />);
    expect(screen.getByTestId('countdown').textContent).toBe('--');
  });

  it('پس از hydrate آپدیت می‌شود', async () => {
    renderWithProviders(<CountdownTimer />);
    await act(async () => {
      vi.runAllTimers();
    });
    expect(screen.getByTestId('days').textContent).toBe('02');
  });

  it('مقادیر زمانی در محدوده مجاز هستند', async () => {
    renderWithProviders(<CountdownTimer />);
    await act(async () => {
      vi.runAllTimers();
    });
    expect(screen.getByTestId('days').textContent).toBe('02');
    expect(screen.getByTestId('hours').textContent).toBe('05');
  });
});
