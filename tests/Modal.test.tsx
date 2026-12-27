import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '@/components/ai/Modal';

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(
      <Modal open={false} onClose={jest.fn()} title="Hidden Dialog">
        <p>Secret body</p>
      </Modal>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders in a portal into document.body with accessible dialog attributes', () => {
    const { container } = render(
      <Modal open onClose={jest.fn()} title="Portfolio Settings" titleId="settings-title">
        <p>Modal content</p>
      </Modal>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'settings-title');
    expect(screen.getByText('Portfolio Settings')).toHaveAttribute('id', 'settings-title');
    expect(dialog.parentElement).toBe(document.body);
    expect(container).toBeEmptyDOMElement();
  });

  it('applies size variant classes', () => {
    const { rerender } = render(
      <Modal open onClose={jest.fn()} title="Small Modal" size="sm">
        <p>Body</p>
      </Modal>
    );
    expect(screen.getByRole('dialog').querySelector('.max-w-sm')).toBeInTheDocument();

    rerender(
      <Modal open onClose={jest.fn()} title="Large Modal" size="3xl">
        <p>Body</p>
      </Modal>
    );
    expect(screen.getByRole('dialog').querySelector('.max-w-3xl')).toBeInTheDocument();
  });

  it('dismisses on Escape and overlay click by default', () => {
    const onClose = jest.fn();
    render(
      <Modal open onClose={onClose} title="Dismissable">
        <p>Body</p>
      </Modal>
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('respects closeOnEscape={false} and closeOnOverlayClick={false}', () => {
    const onClose = jest.fn();
    render(
      <Modal
        open
        onClose={onClose}
        title="Locked Dialog"
        closeOnEscape={false}
        closeOnOverlayClick={false}
      >
        <p>Body</p>
      </Modal>
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('modal-backdrop'));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('traps Tab focus inside the panel and restores focus & body overflow on close', () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Open Trigger';
    document.body.appendChild(trigger);
    trigger.focus();

    const { rerender } = render(
      <Modal
        open
        onClose={jest.fn()}
        title="Focus Trap"
        footer={<button type="button">Confirm</button>}
      >
        <button type="button">Middle Action</button>
      </Modal>
    );

    expect(document.body.style.overflow).toBe('hidden');

    const closeBtn = screen.getByRole('button', { name: 'Close' });
    const confirmBtn = screen.getByRole('button', { name: 'Confirm' });
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab from first focusable wraps to last
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(confirmBtn);

    // Tab from last focusable wraps back to first
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(closeBtn);

    rerender(
      <Modal open={false} onClose={jest.fn()} title="Focus Trap">
        <button type="button">Middle Action</button>
      </Modal>
    );

    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(trigger);
    document.body.removeChild(trigger);
  });

  it('supports compound Header, Body, and Footer subcomponents', () => {
    const onClose = jest.fn();
    render(
      <Modal open onClose={onClose} ariaLabel="Custom composed dialog">
        <Modal.Header onClose={onClose}>
          <h2>Custom Heading</h2>
        </Modal.Header>
        <Modal.Body>
          <p>Custom Body</p>
        </Modal.Body>
        <Modal.Footer>
          <button type="button">Done</button>
        </Modal.Footer>
      </Modal>
    );

    expect(screen.getByRole('dialog', { name: 'Custom composed dialog' })).toBeInTheDocument();
    expect(screen.getByText('Custom Heading')).toBeInTheDocument();
    expect(screen.getByText('Custom Body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();
  });
});
