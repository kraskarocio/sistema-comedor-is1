import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Router } from 'wouter';

import { UserRole } from '@/common/constants';
import { SideBar } from '@/components/SideBar/SideBar';

vi.mock('../../../services/TokenContext', () => ({
  useToken: () => [null, vi.fn()],
}));

describe('SideBar component', () => {
  let onClose: () => void;

  beforeEach(() => {
    onClose = vi.fn();
  });

  const renderSideBar = (role: UserRole = UserRole.USER) =>
    render(
      <Router>
        <SideBar open={true} onClose={onClose} role={role} />
      </Router>,
    );

  it('renders navigation items and correct links for ROLE_USER', () => {
    renderSideBar(UserRole.USER);
    expect(screen.getByText('Menu').closest('a')).toHaveAttribute('href', '/');
    expect(screen.getByText('Products').closest('a')).toHaveAttribute('href', '/products');
    expect(screen.getByText('Combos').closest('a')).toHaveAttribute('href', '/combos');
    expect(screen.getByText('Promotions').closest('a')).toHaveAttribute('href', '/promotions');
    expect(screen.getByText('Cart').closest('a')).toHaveAttribute('href', '/cart');
  });

  it('renders navigation items and correct links for ROLE_ADMIN', () => {
    renderSideBar(UserRole.ADMIN);
    expect(screen.getByText('Add New Employee').closest('a')).toHaveAttribute('href', '/admin/employees/add');
    expect(screen.getByText('Add New Combo').closest('a')).toHaveAttribute('href', '/admin/combos/add');
    expect(screen.getByText('Add New Ingredient').closest('a')).toHaveAttribute('href', '/admin/ingredients/add');
    expect(screen.getByText('Add New Product').closest('a')).toHaveAttribute('href', '/admin/products/add');
    expect(screen.getByText('Add New Promotion').closest('a')).toHaveAttribute('href', '/admin/promotions/add');
    expect(screen.getByText('Add New Category').closest('a')).toHaveAttribute('href', '/admin/categories/add');
  });

  it('calls onClose when clicking the backdrop', () => {
    renderSideBar();

    const backdrop = document.querySelector('.MuiBackdrop-root');
    expect(backdrop).toBeTruthy();

    fireEvent.click(backdrop!);

    expect(onClose).toHaveBeenCalled();
  });

  it('renders the logout button with correct link', () => {
    renderSideBar();

    const logoutLink = screen.getByText('Log out').closest('a');
    expect(logoutLink).toHaveAttribute('href', '/login');
  });
});
