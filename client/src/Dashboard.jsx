import { useEffect, useState } from 'react';
import API from './api';

export default function Dashboard() {
  const [data, setData] = useState({ total_sales: 0, order_count: 0, product_count: 0 });

  useEffect(() => {
    (async () => {
      const d = await API.get('/api/dashboard/summary');
      setData(d);
    })();
  }, []);

  return (
    <div style={{ padding: 16 }}>
      <h2>Dashboard</h2>
      <div>ยอดขายรวม: {typeof data.total_sales === 'number' ? data.total_sales.toFixed(2) : data.total_sales}</div>
      <div>จำนวนออเดอร์: {data.order_count}</div>
      <div>จำนวนสินค้า: {data.product_count}</div>
    </div>
  );
}
