/* eslint-disable @typescript-eslint/no-explicit-any */
import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAccessTokenGetter, useHandleResponse } from '@/services/TokenContext';

import { HttpError, useAuthedFetch } from '../../services/useAuthedFetch';

vi.mock('@/services/TokenContext', () => ({
  useAccessTokenGetter: vi.fn(),
  useHandleResponse: vi.fn(),
}));

type MockResponse = Partial<Response> & {
  ok: boolean;
  status: number;
  json?: () => Promise<unknown>;
  text?: () => Promise<string>;
  clone?: () => Response;
};

function makeMockResponse(partial: Partial<MockResponse>): MockResponse {
  const resp: MockResponse = {
    ok: partial.ok ?? true,
    status: partial.status ?? 200,
    json: partial.json ?? vi.fn().mockResolvedValue(null),
    text: partial.text ?? vi.fn().mockResolvedValue(''),
    clone: partial.clone ?? (() => resp as unknown as Response),
    ...partial,
  };
  resp.clone = partial.clone ?? (() => resp as unknown as Response);
  return resp;
}

describe('HttpError', () => {
  it('should create an error with status and body', () => {
    const error = new HttpError(404, 'Not Found');

    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(404);
    expect(error.body).toBe('Not Found');
    expect(error.message).toBe('HTTP 404');
  });

  it('should create an error without body', () => {
    const error = new HttpError(500);

    expect(error.status).toBe(500);
    expect(error.body).toBeUndefined();
  });
});

describe('useAuthedFetch', () => {
  const mockGetAccessToken = vi.fn();
  const mockHandleResponse = vi.fn();
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.mocked(useAccessTokenGetter).mockReturnValue(mockGetAccessToken);
    vi.mocked(useHandleResponse).mockReturnValue(mockHandleResponse);
    global.fetch = mockFetch as unknown as typeof global.fetch;

    mockGetAccessToken.mockReset();
    mockHandleResponse.mockReset();
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('doFetchJSON', () => {
    it('should perform a successful fetch with token', async () => {
      const mockToken = 'test-token-123';
      const mockData = { id: 1, name: 'Test' };
      const mockResponse = makeMockResponse({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
        text: vi.fn().mockResolvedValue(''),
      });

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse as unknown as Response);
      mockHandleResponse.mockImplementation((_res, callback) => callback(mockData));

      const { result } = renderHook(() => useAuthedFetch());
      const data = await result.current.doFetchJSON('/api/test');

      expect(mockGetAccessToken).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith('/api/test', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken}`,
        },
      });
      expect(data).toEqual(mockData);
    });

    it('should include custom headers', async () => {
      const mockToken = 'test-token';
      const mockData = { success: true };
      const mockResponse = makeMockResponse({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
      });

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse as unknown as Response);
      mockHandleResponse.mockImplementation((_res, callback) => callback(mockData));

      const { result } = renderHook(() => useAuthedFetch());
      await result.current.doFetchJSON('/api/test', {
        headers: {
          'X-Custom-Header': 'custom-value',
        },
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/test', {
        headers: {
          'Content-Type': 'application/json',
          'X-Custom-Header': 'custom-value',
          Authorization: `Bearer ${mockToken}`,
        },
      });
    });

    it('should include RequestInit options (method, body, etc)', async () => {
      const mockToken = 'test-token';
      const mockData = { created: true };
      const mockResponse = makeMockResponse({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
      });
      const requestBody = { name: 'New Item' };

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse as unknown as Response);
      mockHandleResponse.mockImplementation((_res, callback) => callback(mockData));

      const { result } = renderHook(() => useAuthedFetch());
      await result.current.doFetchJSON('/api/test', {
        method: 'POST',
        body: JSON.stringify(requestBody),
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/test', {
        method: 'POST',
        body: JSON.stringify(requestBody),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken}`,
        },
      });
    });

    it('should throw HttpError when handleResponse fails without being a refresh', async () => {
      const mockToken = 'test-token';
      const mockResponse = makeMockResponse({
        ok: false,
        status: 404,
        text: vi.fn().mockResolvedValue('Not Found'),
      });

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse as unknown as Response);
      mockHandleResponse.mockRejectedValue(new Error('Some other error'));

      const { result } = renderHook(() => useAuthedFetch());

      await expect(result.current.doFetchJSON('/api/test')).rejects.toThrow(HttpError);
      await expect(result.current.doFetchJSON('/api/test')).rejects.toMatchObject({
        status: 404,
        body: 'Not Found',
      });
    });

    it('should retry with new token when handleResponse signals refresh', async () => {
      const mockToken1 = 'old-token';
      const mockToken2 = 'new-token';
      const mockData = { id: 1, refreshed: true };

      const mockResponse1 = makeMockResponse({
        ok: false,
        status: 401,
        text: vi.fn().mockResolvedValue('Unauthorized'),
      });

      const mockResponse2 = makeMockResponse({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
      });

      mockGetAccessToken.mockResolvedValueOnce(mockToken1).mockResolvedValueOnce(mockToken2);

      mockFetch
        .mockResolvedValueOnce(mockResponse1 as unknown as Response)
        .mockResolvedValueOnce(mockResponse2 as unknown as Response);

      mockHandleResponse.mockRejectedValueOnce(new Error('Attempting token refresh'));

      const { result } = renderHook(() => useAuthedFetch());
      const data = await result.current.doFetchJSON('/api/test');

      expect(mockGetAccessToken).toHaveBeenCalledTimes(2);
      expect(mockFetch).toHaveBeenCalledTimes(2);

      expect(mockFetch).toHaveBeenNthCalledWith(1, '/api/test', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken1}`,
        },
      });

      expect(mockFetch).toHaveBeenNthCalledWith(2, '/api/test', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken2}`,
        },
      });

      expect(data).toEqual(mockData);
    });

    it('should throw HttpError when the retry also fails', async () => {
      const mockToken1 = 'old-token';
      const mockToken2 = 'new-token';

      const mockResponse1 = makeMockResponse({
        ok: false,
        status: 401,
        text: vi.fn().mockResolvedValue('Unauthorized'),
      });

      const mockResponse2 = makeMockResponse({
        ok: false,
        status: 403,
        text: vi.fn().mockResolvedValue('Forbidden'),
      });

      mockGetAccessToken.mockResolvedValueOnce(mockToken1).mockResolvedValueOnce(mockToken2);

      mockFetch
        .mockResolvedValueOnce(mockResponse1 as unknown as Response)
        .mockResolvedValueOnce(mockResponse2 as unknown as Response);

      mockHandleResponse.mockRejectedValueOnce(new Error('Attempting token refresh'));

      const { result } = renderHook(() => useAuthedFetch());

      const error: any = await result.current.doFetchJSON('/api/test').catch((e) => e);
      expect(error).toBeInstanceOf(HttpError);
      expect(error.status).toBe(403);
      expect(error.body).toBe('Forbidden');
    });

    it('should handle error when response.text() fails', async () => {
      const mockToken = 'test-token';
      const mockResponse = makeMockResponse({
        ok: false,
        status: 500,
        text: vi.fn().mockRejectedValue(new Error('Cannot read body')),
      });

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse as unknown as Response);
      mockHandleResponse.mockRejectedValue(new Error('Server Error'));

      const { result } = renderHook(() => useAuthedFetch());

      await expect(result.current.doFetchJSON('/api/test')).rejects.toMatchObject({
        status: 500,
        body: '',
      });
    });

    it('should handle empty responses correctly', async () => {
      const mockToken = 'test-token';
      const mockResponse = makeMockResponse({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(null),
      });

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse as unknown as Response);
      mockHandleResponse.mockImplementation((_res, callback) => callback(null));

      const { result } = renderHook(() => useAuthedFetch());
      const data = await result.current.doFetchJSON('/api/test');

      expect(data).toBeNull();
    });

    it('should type the generic response correctly', async () => {
      interface TestData {
        id: number;
        name: string;
      }

      const mockToken = 'test-token';
      const mockData: TestData = { id: 1, name: 'Test' };
      const mockResponse = makeMockResponse({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
      });

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse as unknown as Response);
      mockHandleResponse.mockImplementation((_res, callback) => callback(mockData));

      const { result } = renderHook(() => useAuthedFetch());
      const data = await result.current.doFetchJSON<TestData>('/api/test');

      expect(data.id).toBe(1);
      expect(data.name).toBe('Test');
    });
  });
});
