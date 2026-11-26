import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounce } from './debounce';

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls the function once with the latest arguments after the wait', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 300);

    debounced('c');
    debounced('cl');
    debounced('clean');

    vi.advanceTimersByTime(299);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledOnce();
    expect(fn).toHaveBeenCalledWith('clean');
  });

  it('cancel drops a pending call', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 300);

    debounced('clean');
    debounced.cancel();
    vi.advanceTimersByTime(300);

    expect(fn).not.toHaveBeenCalled();
  });
});
