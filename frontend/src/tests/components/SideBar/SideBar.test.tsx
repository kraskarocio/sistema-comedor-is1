import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Router } from 'wouter';

import { SideBar } from '../../../components/SideBar/SideBar';

describe('SideBar', () => {
  it('renders all navigation items correctly', () => {
    render(
      <Router>
        <SideBar />
      </Router>,
    );

    const expectedItems = [
      'Home',
      'Combos',
      'Products',
      'Side',
      'Coffee',
      'Dessert',
      'Drink',
      'Products Admin',
      'Profile',
    ];

    expectedItems.forEach((item) => {
      expect(screen.getByText(item)).toBeInTheDocument();
    });
  });

  it('has correct navigation links', () => {
    render(
      <Router>
        <SideBar />
      </Router>,
    );

    const expectedLinks = [
      { text: 'Home', href: '/' },
      { text: 'Combos', href: '/combos/' },
      { text: 'Products', href: '/products/' },
      { text: 'Side', href: '/products/side' },
      { text: 'Coffee', href: '/products/coffee' },
      { text: 'Dessert', href: '/products/dessert' },
      { text: 'Drink', href: '/products/drink' },
      { text: 'Products Admin', href: '/admin-products' },
      { text: 'Profile', href: '/profile' },
    ];

    expectedLinks.forEach(({ text, href }) => {
      const link = screen.getByText(text).closest('a');
      expect(link).toHaveAttribute('href', href);
    });
  });

  it('has proper ARIA attributes', () => {
    render(
      <Router>
        <SideBar />
      </Router>,
    );

    const nav = screen.getByLabelText('SideBar');
    expect(nav).toBeInTheDocument();
    expect(nav).toHaveAttribute('data-sidebar');
  });
});
