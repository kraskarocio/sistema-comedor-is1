import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { QuantityStepper } from '../../../components/QuantityStepper/QuantityStepper';

describe('QuantityStepper', () => {
  const defaultProps = {
    value: 1,
    onChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders with initial value', () => {
    render(<QuantityStepper {...defaultProps} />);
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('increments value when plus button is clicked', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuantityStepper value={1} onChange={onChange} />);

    const plusButton = screen.getByLabelText('Increase');
    await user.click(plusButton);

    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('decrements value when minus button is clicked', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuantityStepper value={2} onChange={onChange} />);

    const minusButton = screen.getByLabelText('Decrease');
    await user.click(minusButton);

    expect(onChange).toHaveBeenCalledWith(1);
  });

  it('does not decrement below minimum value', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuantityStepper value={1} onChange={onChange} min={1} />);

    const minusButton = screen.getByLabelText('Decrease');
    await user.click(minusButton);

    // ✅ Corrección: no debe llamarse onChange si ya está en el mínimo
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not increment above maximum value', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuantityStepper value={5} onChange={onChange} max={5} />);

    const plusButton = screen.getByLabelText('Increase');
    await user.click(plusButton);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('responds to keyboard controls', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<QuantityStepper value={3} onChange={onChange} min={1} max={5} />);

    const stepper = screen.getByRole('spinbutton');
    stepper.focus();

    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenCalledWith(4);

    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalledWith(4);

    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenCalledWith(2);

    await user.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenCalledWith(2);

    await user.keyboard('{Home}');
    expect(onChange).toHaveBeenCalledWith(1);

    await user.keyboard('{End}');
    expect(onChange).toHaveBeenCalledWith(5);
  });

  it('stops event propagation when stopPropagation is true', async () => {
    const onChange = vi.fn();
    const onParentClick = vi.fn();
    const user = userEvent.setup();

    render(
      <div onClick={onParentClick}>
        <QuantityStepper value={1} onChange={onChange} stopPropagation={true} />
      </div>,
    );

    const plusButton = screen.getByLabelText('Increase');
    await user.click(plusButton);

    expect(onChange).toHaveBeenCalled();
    expect(onParentClick).not.toHaveBeenCalled();
  });

  it('allows event propagation when stopPropagation is false', async () => {
    const onChange = vi.fn();
    const onParentClick = vi.fn();
    const user = userEvent.setup();

    render(
      <div onClick={onParentClick}>
        <QuantityStepper value={1} onChange={onChange} stopPropagation={false} />
      </div>,
    );

    const plusButton = screen.getByLabelText('Increase');
    await user.click(plusButton);

    expect(onChange).toHaveBeenCalled();
    expect(onParentClick).toHaveBeenCalled();
  });
});
