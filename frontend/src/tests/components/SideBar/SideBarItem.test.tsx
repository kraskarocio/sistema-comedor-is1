import { render, screen } from '@testing-library/react';
import { Home } from 'lucide-react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Router, useLocation } from 'wouter';

import { SideBarItem } from '../../../components/SideBar/SideBarItem';

vi.mock('wouter', async () => {
  const actual = await vi.importActual('wouter');
  return {
    ...actual,
    useLocation: vi.fn(),
  };
});

describe('SideBarItem', () => {
  beforeEach(() => {
    vi.mocked(useLocation).mockReturnValue(['/', () => {}]);
  });

  it('renders with correct props', () => {
    render(
      <Router>
        <SideBarItem href="/home" Icon={Home} label="Home" />
      </Router>,
    );

    const link = screen.getByRole('link', { name: /home/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/home');
  });

  it('handles exact match active state', () => {
    vi.mocked(useLocation).mockReturnValue(['/home', () => {}]);

    render(
      <Router>
        <SideBarItem href="/home" Icon={Home} label="Home" match="exact" />
      </Router>,
    );

    const link = screen.getByRole('link', { name: /home/i });
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  it('handles prefix match active state', () => {
    vi.mocked(useLocation).mockReturnValue(['/products/123', () => {}]);

    render(
      <Router>
        <SideBarItem href="/products" Icon={Home} label="Products" match="prefix" />
      </Router>,
    );

    const link = screen.getByRole('link', { name: /products/i });
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  it('renders icon correctly', () => {
    render(
      <Router>
        <SideBarItem href="/home" Icon={Home} label="Home" />
      </Router>,
    );

    // Buscamos el link por el texto visible
    const link = screen.getByRole('link', { name: /home/i });
    expect(link).toBeInTheDocument();

    // Buscamos el icon dentro del link
    const icon = link.querySelector('svg.icon');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveClass('icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('applies active class when current', () => {
    vi.mocked(useLocation).mockReturnValue(['/home', () => {}]);

    render(
      <Router>
        <SideBarItem href="/home" Icon={Home} label="Home" />
      </Router>,
    );

    const listItem = screen.getByRole('listitem');
    expect(listItem.className).toContain('active');
  });

  it('defaults to prefix match mode', () => {
    vi.mocked(useLocation).mockReturnValue(['/home/profile', () => {}]);

    render(
      <Router>
        <SideBarItem href="/home" Icon={Home} label="Home" />
      </Router>,
    );

    const link = screen.getByRole('link', { name: /home/i });
    expect(link).toHaveAttribute('aria-current', 'page');
  });
});
