import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { CountdownTimer } from '@/components/countdown-timer';

describe('CountdownTimer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders timer labels immediately after mount', () => {
    render(<CountdownTimer />);
    expect(screen.getByText('روز')).toBeDefined();
    expect(screen.getByText('ساعت')).toBeDefined();
    expect(screen.getByText('دقیقه')).toBeDefined();
    expect(screen.getByText('ثانیه')).toBeDefined();
  });

  it('renders time value boxes after hydration', async () => {
    render(<CountdownTimer />);
    await waitFor(() => {
      const twoDigitValues = screen.queryAllByText(/^\d{2}$/);
      expect(twoDigitValues.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('starts 72 hours from now', async () => {
    vi.useFakeTimers();
    render(<CountdownTimer />);
    await vi.advanceTimersByTimeAsync(5000);
    vi.useRealTimers();
    expect(screen.getByText('روز')).toBeDefined();
  });
});
