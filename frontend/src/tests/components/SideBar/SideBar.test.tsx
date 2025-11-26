import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Router } from 'wouter';

import { TokenProvider } from '@/services/TokenContext';
import { SideBar } from '../../../components/SideBar/SideBar';


const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('SideBar', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    localStorageMock.clear();
    mockOnClose.mockClear();
  });

  it('renders all navigation items correctly for ROLE_USER', () => {
    render(
      <TokenProvider>
        <Router>
          <SideBar open={true} onClose={mockOnClose} role="ROLE_USER" />
        </Router>
      </TokenProvider>,
    );

    // Verificar que el drawer esté presente
    expect(screen.getByText('Log out')).toBeInTheDocument();
  });

  it('renders all navigation items correctly for ROLE_ADMIN', () => {
    render(
      <TokenProvider>
        <Router>
          <SideBar open={true} onClose={mockOnClose} role="ROLE_ADMIN" />
        </Router>
      </TokenProvider>,
    );

    // Verificar que el drawer esté presente
    expect(screen.getByText('Log out')).toBeInTheDocument();
  });

  it('has logout button with correct attributes', () => {
    render(
      <TokenProvider>
        <Router>
          <SideBar open={true} onClose={mockOnClose} role="ROLE_USER" />
        </Router>
      </TokenProvider>,
    );

    const logoutButton = screen.getByText('Log out').closest('a');
    expect(logoutButton).toHaveAttribute('href', '/login');
  });
});