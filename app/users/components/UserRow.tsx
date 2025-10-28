'use client';

import React from 'react';
import { UserRow } from '../../lib/api'; // type ของ user

type Props = {
  user: UserRow;
};

// ใช้ React.memo เพื่อป้องกัน re-render ถ้า props ไม่เปลี่ยน
const UserRowComponent = React.memo(({ user }: Props) => {
  return (
    <tr>
      <td className="border px-4 py-2">{user.name}</td>
      <td className="border px-4 py-2">{user.email}</td>
      <td className="border px-4 py-2">{new Date(user.created_at).toLocaleDateString()}</td>
      <td className="border px-4 py-2">{user.orderCount}</td>
      <td className="border px-4 py-2">{user.orderTotal}</td>
    </tr>
  );
});

export default UserRowComponent;
