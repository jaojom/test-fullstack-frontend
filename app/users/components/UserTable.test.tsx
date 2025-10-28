import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';
import UserTable from './UserTable';
import * as api from '../../lib/api';
import { act } from '@testing-library/react';

jest.mock('../../lib/api'); // mock API module

const mockUsers = [
  { id: 1, name: 'Alice', email: 'a@example.com', created_at: '2025-01-01', orderCount: 2, orderTotal: 100 },
  { id: 2, name: 'Bob', email: 'b@example.com', created_at: '2025-01-02', orderCount: 1, orderTotal: 50 },
  { id: 3, name: 'Charlie', email: 'c@example.com', created_at: '2025-01-03', orderCount: 4, orderTotal: 250 },
];

describe('UserTable Component', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    (api.fetchUsers as jest.Mock).mockResolvedValue({
      items: mockUsers,
      total: mockUsers.length,
    });
  });


  // ✅ Render test
  test('renders table and users correctly', async () => {
    render(<UserTable />);
    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });
  });

  // ✅ Pagination bounds
  test('pagination buttons should be disabled correctly', async () => {
    render(<UserTable />);
    await waitFor(() => screen.getByText('Alice'));

    const prevBtn = screen.getByText(/prev/i);
    const nextBtn = screen.getByText(/next/i);

    // Mock total = 3 items, default pageSize = 10 => only 1 page
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeDisabled();
  });


  // ✅ Filter (Search)
  test('filters users by name', async () => {

    jest.useFakeTimers(); // ใช้ fake timers สำหรับ debounce

    render(<UserTable debounceDelay={0} />);
    // render(<UserTable />);

    await waitFor(() => screen.getByText('Alice'));


    const searchValue = 'Bob';
    const filteredUsers = mockUsers.filter(u => u.name.includes(searchValue));

    (api.fetchUsers as jest.Mock).mockResolvedValueOnce({
      items: filteredUsers,
      total: filteredUsers.length,
    });

    const searchInput = screen.getByPlaceholderText(/search/i);

    act(() => {
      fireEvent.change(searchInput, { target: { value: searchValue } });
      jest.advanceTimersByTime(300); // ให้ debounce ทำงาน
    });

    // fireEvent.change(searchInput, { target: { value: 'Bob' } });

    // advance time 300ms เพื่อให้ debounce trigger
    jest.advanceTimersByTime(300);


    await waitFor(() => {
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.queryByText('Alice')).not.toBeInTheDocument();
    });

    jest.useRealTimers();

  });


  // // ✅ Sort stability (ascending / descending toggle)
  // test('toggles sort direction when clicking header', async () => {
  //   render(<UserTable />);
  //   await waitFor(() => screen.getByText('Alice'));

  //   const nameHeader = screen.getByText(/name/i);
  //   fireEvent.click(nameHeader); // asc
  //   fireEvent.click(nameHeader); // desc

  //   expect(api.fetchUsers).toHaveBeenCalledTimes(3); // initial + 2 toggles
  //   expect(api.fetchUsers).toHaveBeenLastCalledWith(
  //     expect.objectContaining({ sortBy: 'name', sortDir: 'desc' })
  //   );
  // });

  // // ✅ Page size change resets to page 1
  // test('changes page size resets to first page', async () => {
  //   render(<UserTable />);
  //   await waitFor(() => screen.getByText('Alice'));

  //   const select = screen.getByRole('combobox');
  //   fireEvent.change(select, { target: { value: '20' } });

  //   expect(api.fetchUsers).toHaveBeenCalledWith(expect.objectContaining({ page: 1, pageSize: 20 }));
  // });

  // // ✅ Edge case: Empty result
  // test('shows "no results" when API returns empty list', async () => {
  //   (api.fetchUsers as jest.Mock).mockResolvedValueOnce({ items: [], total: 0 });
  //   render(<UserTable />);
  //   await waitFor(() => expect(screen.getByText(/no results/i)).toBeInTheDocument());
  // });



});
