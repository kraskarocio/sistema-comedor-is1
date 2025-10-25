import { renderHook, waitFor, act } from "@testing-library/react";
import { ReactNode } from "react";
import {
  TokenProvider,
  useToken,
  useAccessTokenGetter,
  useDecodedToken,
  useHandleResponse,
} from "../../services/TokenContext";
import { useRefresh } from "../../services/UserServices";
import { jwtDecode } from "jwt-decode";
import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";

// Mockear app-query-client ANTES de importar UserServices
vi.mock("../../config/app-query-client", () => ({
  BASE_API_URL: "http://localhost:3000/api",
  appQueryClient: {
    fetchQuery: vi.fn(),
    prefetchQuery: vi.fn(),
    getQueryData: vi.fn(),
    setQueryData: vi.fn(),
  },
}));

// Mocks
vi.mock("../../services/UserServices");
vi.mock("jwt-decode");

const mockUseRefresh = useRefresh as ReturnType<typeof vi.fn>;
const mockJwtDecode = jwtDecode as ReturnType<typeof vi.fn>;

type MockUseRefreshReturn = {
  mutate: ReturnType<typeof vi.fn>;
};

describe("TokenContext", () => {
  const mockTokens = {
    accessToken: "mock-access-token",
    refreshToken: "mock-refresh-token",
  };

  const mockDecodedToken = {
    sub: "user123",
    iat: 1234567890,
    exp: 1234567890,
    role: "admin",
  };

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockUseRefresh.mockReturnValue({
      mutate: vi.fn(),
    } as MockUseRefreshReturn);
    mockJwtDecode.mockReturnValue(mockDecodedToken);
  });

  afterEach(() => {
    localStorage.clear();
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <TokenProvider>{children}</TokenProvider>
  );

  describe("TokenProvider", () => {
    it("should initialize with LOGGED_OUT state when no tokens in localStorage", () => {
      const { result } = renderHook(() => useToken(), { wrapper });
      const [state] = result.current;

      expect(state.state).toBe("LOGGED_OUT");
    });

    it("should initialize with LOGGED_IN state when valid tokens in localStorage", () => {
      localStorage.setItem("tokens", JSON.stringify(mockTokens));

      const { result } = renderHook(() => useToken(), { wrapper });
      const [state] = result.current;

      expect(state.state).toBe("LOGGED_IN");
      if (state.state === "LOGGED_IN") {
        expect(state.tokens).toEqual(mockTokens);
      }
    });

    it("should initialize with LOGGED_OUT state when invalid tokens in localStorage", () => {
      localStorage.setItem("tokens", "invalid-json");

      const { result } = renderHook(() => useToken(), { wrapper });
      const [state] = result.current;

      expect(state.state).toBe("LOGGED_OUT");
    });

    it("should save tokens to localStorage when state changes to LOGGED_IN", () => {
      const { result } = renderHook(() => useToken(), { wrapper });

      act(() => {
        const [, setState] = result.current;
        setState({ state: "LOGGED_IN", tokens: mockTokens });
      });

      const stored = localStorage.getItem("tokens");
      expect(stored).toBe(JSON.stringify(mockTokens));

      const [state] = result.current;
      expect(state.state).toBe("LOGGED_IN");
    });

    it("should remove tokens from localStorage when state changes to LOGGED_OUT", () => {
      localStorage.setItem("tokens", JSON.stringify(mockTokens));

      const { result } = renderHook(() => useToken(), { wrapper });

      act(() => {
        const [, setState] = result.current;
        setState({ state: "LOGGED_OUT" });
      });

      const stored = localStorage.getItem("tokens");
      expect(stored).toBeNull();
    });

    it("should remove tokens from localStorage when state changes to REFRESHING", () => {
      localStorage.setItem("tokens", JSON.stringify(mockTokens));

      const { result } = renderHook(() => useToken(), { wrapper });

      act(() => {
        const [, setState] = result.current;
        setState({
          state: "REFRESHING",
          tokenPromise: Promise.resolve(mockTokens),
        });
      });

      const stored = localStorage.getItem("tokens");
      expect(stored).toBeNull();
    });
  });

  describe("useToken", () => {
    it("should throw error when used outside TokenProvider", () => {
      // Necesitamos capturar el error del console
      const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

      expect(() => {
        renderHook(() => useToken());
      }).toThrow("React tree should be wrapped in TokenProvider");

      consoleError.mockRestore();
    });

    it("should return context value when used inside TokenProvider", () => {
      const { result } = renderHook(() => useToken(), { wrapper });

      expect(result.current).toBeDefined();
      expect(Array.isArray(result.current)).toBe(true);
      expect(result.current).toHaveLength(2);
    });
  });

  describe("useAccessTokenGetter", () => {
    it("should throw error when state is LOGGED_OUT", async () => {
      const { result } = renderHook(() => useAccessTokenGetter(), { wrapper });

      await expect(result.current()).rejects.toThrow("Auth needed for service");
    });

    it("should return accessToken when state is LOGGED_IN", async () => {
      localStorage.setItem("tokens", JSON.stringify(mockTokens));

      const { result } = renderHook(() => useAccessTokenGetter(), { wrapper });

      const token = await result.current();
      expect(token).toBe(mockTokens.accessToken);
    });

    it("should wait for tokenPromise and return accessToken when state is REFRESHING", async () => {
      const { result } = renderHook(
        () => {
          const [tokenState, setTokenState] = useToken();
          const getAccessToken = useAccessTokenGetter();
          return { tokenState, setTokenState, getAccessToken };
        },
        { wrapper }
      );

      // Cambiar estado a REFRESHING
      await act(async () => {
        result.current.setTokenState({
          state: "REFRESHING",
          tokenPromise: Promise.resolve(mockTokens),
        });
      });

      // Obtener el token mientras está en REFRESHING
      const token = await result.current.getAccessToken();
      expect(token).toBe(mockTokens.accessToken);
    });
  });

  describe("useDecodedToken", () => {
    it("should return null when state is LOGGED_OUT", () => {
      const { result } = renderHook(() => useDecodedToken(), { wrapper });

      expect(result.current).toBeNull();
    });

    it("should return null when state is REFRESHING", () => {
      const { result: tokenResult } = renderHook(() => useToken(), { wrapper });

      act(() => {
        const [, setState] = tokenResult.current;
        setState({
          state: "REFRESHING",
          tokenPromise: Promise.resolve(mockTokens),
        });
      });

      const { result } = renderHook(() => useDecodedToken(), { wrapper });

      expect(result.current).toBeNull();
    });

    it("should return decoded token when state is LOGGED_IN", () => {
      localStorage.setItem("tokens", JSON.stringify(mockTokens));

      const { result } = renderHook(() => useDecodedToken(), { wrapper });

      expect(result.current).toEqual(mockDecodedToken);
      expect(mockJwtDecode).toHaveBeenCalledWith(mockTokens.accessToken);
    });
  });

  describe("useHandleResponse", () => {
    const mockParse = vi.fn((json: unknown) => json);
    const mockMutate = vi.fn();

    beforeEach(() => {
      mockUseRefresh.mockReturnValue({
        mutate: mockMutate,
      } as MockUseRefreshReturn);
      mockParse.mockClear();
      mockMutate.mockClear();
    });

    it("should call mutate and throw error when response status is 401", async () => {
      const { result } = renderHook(() => useHandleResponse(), { wrapper });

      const mockResponse = {
        status: 401,
        ok: false,
      } as Response;

      await expect(result.current(mockResponse, mockParse)).rejects.toThrow(
        "Attempting token refresh"
      );

      expect(mockMutate).toHaveBeenCalled();
      expect(mockParse).not.toHaveBeenCalled();
    });

    it("should parse and return data when response is ok", async () => {
      const { result } = renderHook(() => useHandleResponse(), { wrapper });

      const mockData = { id: 1, name: "Test" };
      const mockResponse = {
        status: 200,
        ok: true,
        json: vi.fn().mockResolvedValue(mockData),
      } as unknown as Response;

      const parsedData = { parsed: true };
      mockParse.mockReturnValue(parsedData);

      const response = await result.current(mockResponse, mockParse);

      expect(response).toEqual(parsedData);
      expect(mockParse).toHaveBeenCalledWith(mockData);
      expect(mockMutate).not.toHaveBeenCalled();
    });

    it("should throw error when response is not ok and not 401", async () => {
      const { result } = renderHook(() => useHandleResponse(), { wrapper });

      const errorText = "Internal Server Error";
      const mockResponse = {
        status: 500,
        ok: false,
        text: vi.fn().mockResolvedValue(errorText),
      } as unknown as Response;

      await expect(result.current(mockResponse, mockParse)).rejects.toThrow(
        `Failed with status 500: ${errorText}`
      );

      expect(mockMutate).not.toHaveBeenCalled();
      expect(mockParse).not.toHaveBeenCalled();
    });

    it("should handle different error status codes", async () => {
      const { result } = renderHook(() => useHandleResponse(), { wrapper });

      const testCases = [
        { status: 400, text: "Bad Request" },
        { status: 403, text: "Forbidden" },
        { status: 404, text: "Not Found" },
      ];

      for (const testCase of testCases) {
        const mockResponse = {
          status: testCase.status,
          ok: false,
          text: vi.fn().mockResolvedValue(testCase.text),
        } as unknown as Response;

        await expect(result.current(mockResponse, mockParse)).rejects.toThrow(
          `Failed with status ${testCase.status}: ${testCase.text}`
        );
      }
    });
  });

  describe("State transitions", () => {
    it("should handle complete login flow", () => {
      const { result } = renderHook(() => useToken(), { wrapper });

      // Initial state: LOGGED_OUT
      expect(result.current[0].state).toBe("LOGGED_OUT");

      // Transition to LOGGED_IN
      act(() => {
        result.current[1]({ state: "LOGGED_IN", tokens: mockTokens });
      });

      expect(result.current[0].state).toBe("LOGGED_IN");
      if (result.current[0].state === "LOGGED_IN") {
        expect(result.current[0].tokens).toEqual(mockTokens);
      }

      // Transition to LOGGED_OUT
      act(() => {
        result.current[1]({ state: "LOGGED_OUT" });
      });

      expect(result.current[0].state).toBe("LOGGED_OUT");
    });

    it("should handle refresh flow", async () => {
      const { result } = renderHook(() => useToken(), { wrapper });

      const newTokens = {
        accessToken: "new-access-token",
        refreshToken: "new-refresh-token",
      };

      // Transition to REFRESHING
      act(() => {
        result.current[1]({
          state: "REFRESHING",
          tokenPromise: Promise.resolve(newTokens),
        });
      });

      expect(result.current[0].state).toBe("REFRESHING");

      // Wait for promise to resolve and transition to LOGGED_IN
      await waitFor(() => {
        act(() => {
          result.current[1]({ state: "LOGGED_IN", tokens: newTokens });
        });
      });

      expect(result.current[0].state).toBe("LOGGED_IN");
      if (result.current[0].state === "LOGGED_IN") {
        expect(result.current[0].tokens).toEqual(newTokens);
      }
    });
  });
});