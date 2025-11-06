import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { CartFab } from '../../../components/CartFab/CartFab';
import styles from '../../../components/CartFab/CartFab.module.css';

describe('CartFab', () => {
  it('renders with empty cart', () => {
    render(<CartFab />);
    const button = screen.getByRole('button', { name: 'Open cart' });
    expect(button).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('renders with items in cart', () => {
    const count = 3;
    render(<CartFab count={count} />);
    const button = screen.getByRole('button', { name: `Open cart, ${count} items` });
    expect(button).toBeInTheDocument();

    const badge = screen.getByText(`${count}`);
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass(styles.badge);
  });

  it('calls onClick handler when clicked', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<CartFab onClick={onClick} />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('updates badge when count changes', () => {
    const { rerender } = render(<CartFab count={1} />);
    const badge1 = screen.getByText('1');
    expect(badge1).toBeInTheDocument();
    expect(badge1).toHaveClass(styles.badge);

    rerender(<CartFab count={2} />);
    const badge2 = screen.getByText('2');
    expect(badge2).toBeInTheDocument();
    expect(badge2).toHaveClass(styles.badge);
  });

  it('hides badge when count is 0', () => {
    render(<CartFab count={0} />);

    const badge = screen.queryByText('0');
    expect(badge).not.toBeInTheDocument();
  });

  it('shows badge when count is greater than 0', () => {
    render(<CartFab count={1} />);
    const badge = screen.getByText('1');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass(styles.badge);
  });
});
