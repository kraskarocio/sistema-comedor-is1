import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAuthedFetch, HttpError } from '../../services/useAuthedFetch';
import { useAccessTokenGetter, useHandleResponse } from '@/services/TokenContext';

vi.mock('@/services/TokenContext', () => ({
  useAccessTokenGetter: vi.fn(),
  useHandleResponse: vi.fn(),
}));

type MockResponse = Partial<Response> & {
  ok: boolean;
  status: number;
  json?: () => Promise<unknown>;
  text?: () => Promise<string>;
};

describe('HttpError', () => {
  it('debe crear un error con status y body', () => {
    const error = new HttpError(404, 'Not Found');
    
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(404);
    expect(error.body).toBe('Not Found');
    expect(error.message).toBe('HTTP 404');
  });

  it('debe crear un error sin body', () => {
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
    global.fetch = mockFetch;
    
    // Reset mocks
    mockGetAccessToken.mockReset();
    mockHandleResponse.mockReset();
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('doFetchJSON', () => {
    it('debe realizar un fetch exitoso con token', async () => {
      const mockToken = 'test-token-123';
      const mockData = { id: 1, name: 'Test' };
      const mockResponse: MockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
        text: vi.fn().mockResolvedValue(''),
      };

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse);
      mockHandleResponse.mockImplementation((res, callback) => callback(mockData));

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

    it('debe incluir headers personalizados', async () => {
      const mockToken = 'test-token';
      const mockData = { success: true };
      const mockResponse: MockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
      };

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse);
      mockHandleResponse.mockImplementation((res, callback) => callback(mockData));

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

    it('debe incluir opciones de RequestInit (method, body, etc)', async () => {
      const mockToken = 'test-token';
      const mockData = { created: true };
      const mockResponse: MockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
      };
      const requestBody = { name: 'New Item' };

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse);
      mockHandleResponse.mockImplementation((res, callback) => callback(mockData));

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

    it('debe lanzar HttpError cuando handleResponse falla sin ser refresh', async () => {
      const mockToken = 'test-token';
      const mockResponse: MockResponse = {
        ok: false,
        status: 404,
        text: vi.fn().mockResolvedValue('Not Found'),
      };

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse);
      mockHandleResponse.mockRejectedValue(new Error('Some other error'));

      const { result } = renderHook(() => useAuthedFetch());

      await expect(result.current.doFetchJSON('/api/test')).rejects.toThrow(HttpError);
      await expect(result.current.doFetchJSON('/api/test')).rejects.toMatchObject({
        status: 404,
        body: 'Not Found',
      });
    });

    it('debe reintentar con nuevo token cuando handleResponse señala refresh', async () => {
      const mockToken1 = 'old-token';
      const mockToken2 = 'new-token';
      const mockData = { id: 1, refreshed: true };
      
      const mockResponse1: MockResponse = {
        ok: false,
        status: 401,
        text: vi.fn().mockResolvedValue('Unauthorized'),
      };
      
      const mockResponse2: MockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
      };

      mockGetAccessToken
        .mockResolvedValueOnce(mockToken1)
        .mockResolvedValueOnce(mockToken2);
      
      mockFetch
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);
      
      mockHandleResponse.mockRejectedValueOnce(new Error('Attempting token refresh'));

      const { result } = renderHook(() => useAuthedFetch());
      const data = await result.current.doFetchJSON('/api/test');

      expect(mockGetAccessToken).toHaveBeenCalledTimes(2);
      expect(mockFetch).toHaveBeenCalledTimes(2);
      
      // Primera llamada con token viejo
      expect(mockFetch).toHaveBeenNthCalledWith(1, '/api/test', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken1}`,
        },
      });
      
      // Segunda llamada con token nuevo
      expect(mockFetch).toHaveBeenNthCalledWith(2, '/api/test', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken2}`,
        },
      });

      expect(data).toEqual(mockData);
    });

    it('debe lanzar HttpError cuando el retry también falla', async () => {
      const mockToken1 = 'old-token';
      const mockToken2 = 'new-token';
      
      const mockResponse1: MockResponse = {
        ok: false,
        status: 401,
        text: vi.fn().mockResolvedValue('Unauthorized'),
      };
      
      const mockResponse2: MockResponse = {
        ok: false,
        status: 403,
        text: vi.fn().mockResolvedValue('Forbidden'),
      };

      mockGetAccessToken
        .mockResolvedValueOnce(mockToken1)
        .mockResolvedValueOnce(mockToken2);
      
      mockFetch
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);
      
      mockHandleResponse.mockRejectedValueOnce(new Error('Attempting token refresh'));

      const { result } = renderHook(() => useAuthedFetch());

      const error = await result.current.doFetchJSON('/api/test').catch(e => e);
      
      expect(error).toBeInstanceOf(HttpError);
      expect(error.status).toBe(403);
      expect(error.body).toBe('Forbidden');
    });

    it('debe manejar error cuando response.text() falla', async () => {
      const mockToken = 'test-token';
      const mockResponse: MockResponse = {
        ok: false,
        status: 500,
        text: vi.fn().mockRejectedValue(new Error('Cannot read body')),
      };

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse);
      mockHandleResponse.mockRejectedValue(new Error('Server Error'));

      const { result } = renderHook(() => useAuthedFetch());

      await expect(result.current.doFetchJSON('/api/test')).rejects.toMatchObject({
        status: 500,
        body: '',
      });
    });

    it('debe manejar respuestas vacías correctamente', async () => {
      const mockToken = 'test-token';
      const mockResponse: MockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(null),
      };

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse);
      mockHandleResponse.mockImplementation((res, callback) => callback(null));

      const { result } = renderHook(() => useAuthedFetch());
      const data = await result.current.doFetchJSON('/api/test');

      expect(data).toBeNull();
    });

    it('debe tipar correctamente la respuesta genérica', async () => {
      interface TestData {
        id: number;
        name: string;
      }

      const mockToken = 'test-token';
      const mockData: TestData = { id: 1, name: 'Test' };
      const mockResponse: MockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue(mockData),
      };

      mockGetAccessToken.mockResolvedValue(mockToken);
      mockFetch.mockResolvedValue(mockResponse);
      mockHandleResponse.mockImplementation((res, callback) => callback(mockData));

      const { result } = renderHook(() => useAuthedFetch());
      const data = await result.current.doFetchJSON<TestData>('/api/test');

      expect(data.id).toBe(1);
      expect(data.name).toBe('Test');
    });
  });
});