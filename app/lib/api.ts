export type UserRow = {
  id: number;
  name: string;
  email: string;
  created_at: string;
  orderCount: number;
  orderTotal: number;
};

export type UsersResponse = {
  items: UserRow[];
  total: number;
  page: number;
  pageSize: number;
};

export async function fetchUsers(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}): Promise<UsersResponse> {
  const query = new URLSearchParams({
    page: String(params.page || 1),
    pageSize: String(params.pageSize || 50),
    search: params.search || '',
    sortBy: params.sortBy || '',
    sortDir: params.sortDir || 'asc',
  }).toString();


  const res = await fetch(`http://localhost:3001/api/users?${query}`);
  // const res = await fetch(`/api/users?${query}`);

  console.log("fetch this = ", `http://localhost:3001/api/users?${query}`)

  if (!res.ok) throw new Error('Failed to fetch users');
  return res.json();
}
