import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchStoreName } from '../../api/catalog';
import { useStoreName } from './useStoreName';

vi.mock('../../api/catalog', () => ({
  fetchStoreName: vi.fn(),
}));

const fetchStoreNameMock = vi.mocked(fetchStoreName);

describe('useStoreName', () => {
  beforeEach(() => {
    fetchStoreNameMock.mockReset();
  });

  it('stores the name from the response', async () => {
    fetchStoreNameMock.mockResolvedValue({ name: 'The Tech Library' });
    const { result } = renderHook(() => useStoreName());

    await waitFor(() =>
      expect(result.current.storeName).toBe('The Tech Library'),
    );
    expect(result.current.errorMessage).toBeNull();
  });

  it('reports a missing store name', async () => {
    fetchStoreNameMock.mockResolvedValue({ name: '   ' });
    const { result } = renderHook(() => useStoreName());

    await waitFor(() =>
      expect(result.current.errorMessage).toBe(
        'Store name was missing from the response',
      ),
    );
    expect(result.current.storeName).toBe('');
  });

  it('reports a failed request', async () => {
    fetchStoreNameMock.mockRejectedValue(new Error('Store unavailable'));
    const { result } = renderHook(() => useStoreName());

    await waitFor(() =>
      expect(result.current.errorMessage).toBe('Store unavailable'),
    );
  });
});
