'use client';

// import { useState, useEffect } from 'react';
import { useState, useEffect, useMemo } from 'react';
import { fetchUsers, UserRow } from '../../lib/api';
import debounce from 'lodash/debounce';
import UserRowComponent from './UserRow'; // import จากไฟล์ใน components เดิม


type Props = {
  initialPage?: number;
  initialPageSize?: number;
  debounceDelay?: number; // ✅ เพิ่ม prop สำหรับ test
};


export default function UserTable({ initialPage = 1, initialPageSize = 50, debounceDelay = 250, }: Props) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'created_at' | 'orderTotal'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUsers({ page, pageSize, search, sortBy, sortDir });

      // console.log("========= fetchUsers = ", data)

      setUsers(data.items);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.message || 'Error fetching users');
    } finally {
      setLoading(false);
    }
  };

  // Debounce search input
  const handleSearchChange = debounce((value: string) => {
    setPage(1);
    setSearch(value);
  }, debounceDelay ?? 250);

  // const handleSearchChange = debounce((value: string) => {
  //   setPage(1);
  //   setSearch(value);
  // }, 250);

  useEffect(() => {
    loadData();
  }, [page, pageSize, search, sortBy, sortDir]);



  const totalPages = useMemo(() => Math.ceil(total / pageSize), [total, pageSize]);
  // const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="p-4">
      <input
        placeholder="Search by name or email"
        className="border p-2 mb-4 w-full"
        onChange={(e) => handleSearchChange(e.target.value)}
      />

      {loading && <div>Loading...</div>}
      {error && <div className="text-red-500">{error}</div>}
      {!loading && users.length === 0 && <div>No users found</div>}

      <table className="min-w-full border">
        <thead>
          <tr>
            {['name', 'email', 'created_at', 'orderCount', 'orderTotal'].map((col) => (
              <th
                key={col}
                className="border px-4 py-2 cursor-pointer"
                onClick={() => {
                  if (col === 'orderCount') return; // non-sortable
                  if (sortBy === col) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                  else setSortBy(col as any);
                }}
              >
                {col} {sortBy === col ? (sortDir === 'asc' ? '↑' : '↓') : ''}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {users.map(u => <UserRowComponent key={u.id} user={u} />)}
        </tbody>

        {/* <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="border px-4 py-2">{u.name}</td>
              <td className="border px-4 py-2">{u.email}</td>
              <td className="border px-4 py-2">{new Date(u.created_at).toLocaleDateString()}</td>
              <td className="border px-4 py-2">{u.orderCount}</td>
              <td className="border px-4 py-2">{u.orderTotal}</td>
            </tr>
          ))}
        </tbody> */}


      </table>

      <div className="mt-4 flex justify-between items-center">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
          Prev
        </button>

        {/* ===== เพิ่มตรงนี้ ===== */}
        <div className="mb-4 flex items-center gap-4">
          <span>Page Size:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value)); // อัปเดต state pageSize
              setPage(1); // reset page เป็น 1 ทุกครั้งที่เปลี่ยน page size
            }}
            className="border p-1"
          >
            <option value={50}>50</option>
            <option value={100}>100</option>
            <option value={200}>200</option>
          </select>
        </div>
        {/* ====================== */}

        <span>
          Page {page} / {totalPages}
        </span>
        <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
          Next
        </button>
      </div>
    </div>
  );
}
