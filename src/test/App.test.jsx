import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { STORAGE_KEY } from '../services/api';

describe('App integration', () => {
  it('lets a student submit an assignment through the two-step flow, and it persists', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Mock login
    await user.click(await screen.findByRole('button', { name: /Aarav Sharma/i }));

    // Aarav starts with 2 of 4 submitted (seed data)
    expect(await screen.findByText('2 of 4 submitted')).toBeInTheDocument();

    // Step 1: "Yes, I have submitted" on the first pending card
    const card = screen.getByRole('article', { name: /Linear Algebra Problem Set 3/i });
    await user.click(within(card).getByRole('button', { name: /Yes, I have submitted/i }));

    // Step 2: final confirmation dialog
    const dialog = screen.getByRole('dialog', { name: /Confirm submission/i });
    const confirm = within(dialog).getByRole('button', { name: /Confirm submission/i });
    expect(confirm).toBeDisabled();
    await user.click(within(dialog).getByRole('checkbox'));
    await user.click(confirm);

    expect(screen.getByText('3 of 4 submitted')).toBeInTheDocument();
    expect(within(card).getByText('Submitted')).toBeInTheDocument();

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(saved.submissions.as4.s1).toBeTruthy();
  });

  it('shows an admin only their own assignments', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('tab', { name: /Professor/i }));
    await user.click(screen.getByRole('button', { name: /Prof\. Rahul Mehta/i }));

    expect(await screen.findByRole('article', { name: /Linear Algebra Problem Set 3/i })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: /React Fundamentals Lab/i })).not.toBeInTheDocument();
  });

  it('shows an error state for corrupted storage', async () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Couldn't load your data/i);
  });
});
