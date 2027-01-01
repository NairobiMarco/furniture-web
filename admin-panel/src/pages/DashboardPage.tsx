import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Download } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { CATEGORY_REVENUE, REVENUE_SERIES } from '@/data/seed';
import { exportToCsv, formatDate, formatINR, formatINRCompact } from '@/utils/format';
import { Button, PageHeader, Panel, SafeImg, SegmentedTabs, StatusText, statusTone } from '@/components/ui/Primitives';

export function DashboardPage() {
  const { orders, products, customers, payments, refunds } = useAdmin();
  const [range, setRange] = useState<'6m' | 'q4'>('6m');

  const chartData = range === 'q4' ? REVENUE_SERIES.slice(3) : REVENUE_SERIES;
  const totalRevenue = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + p.amount, 0);
  const homeRevenue = REVENUE_SERIES.reduce((sum, r) => sum + r.home, 0);
  const officeRevenue = REVENUE_SERIES.reduce((sum, r) => sum + r.office, 0);
  const lowStockProducts = products.filter((p) => p.stockCount <= p.reorderLevel);
  const openRefunds = refunds.filter((r) => r.status === 'Requested' || r.status === 'Under Inspection').length;

  const handleExportSummary = () => {
    exportToCsv(
      'aaranya-revenue-summary.csv',
      chartData.map((d) => ({
        Month: d.month,
        Home_Revenue_INR: d.home,
        Office_Revenue_INR: d.office,
        Total_Revenue_INR: d.home + d.office,
        Orders: d.orders,
      }))
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard & Analytics"
        description="Consolidated performance across Home & Office collections, white-glove orders, and Razorpay settlements."
        actions={
          <>
            <SegmentedTabs
              value={range}
              onChange={setRange}
              options={[
                { value: '6m', label: 'Last 6 Months' },
                { value: 'q4', label: 'Q4 Only' },
              ]}
            />
            <Button variant="secondary" size="sm" onClick={handleExportSummary}>
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
          </>
        }
      />

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E4DFD6] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#E4DFD6]">
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Captured Revenue</p>
          <p className="mt-2 text-2xl font-semibold text-[#1F1E1C] font-mono-num">
            {formatINRCompact(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#59554F] tabular-nums">
            {payments.filter((p) => p.status === 'PAID').length} verified payments
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Active Orders</p>
          <p className="mt-2 text-2xl font-semibold text-[#1F1E1C] font-mono-num">
            {orders.length}
          </p>
          <p className="mt-1 text-xs text-[#59554F] tabular-nums">
            {orders.filter((o) => o.status === 'Processing' || o.status === 'Order Placed').length} pending fulfillment
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Catalog & 3D Readiness</p>
          <p className="mt-2 text-2xl font-semibold text-[#1F1E1C] font-mono-num">
            {products.filter((p) => p.model3D.enabled).length}/{products.length}
          </p>
          <p className="mt-1 text-xs text-[#59554F] tabular-nums">
            {lowStockProducts.length} items at or below reorder
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Registered Customers</p>
          <p className="mt-2 text-2xl font-semibold text-[#1F1E1C] font-mono-num">
            {customers.length}
          </p>
          <p className="mt-1 text-xs text-[#59554F] tabular-nums">
            {openRefunds} refund{openRefunds === 1 ? '' : 's'} awaiting review
          </p>
        </div>
      </div>

      {/* Revenue Split & Category Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel className="lg:col-span-2 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-sm font-semibold text-[#1F1E1C]">Revenue by Domain (Home vs Office)</h2>
              <p className="text-xs text-[#78736B] mt-0.5 tabular-nums">
                Home {formatINRCompact(homeRevenue)} · Office {formatINRCompact(officeRevenue)}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#59554F]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#5C402C] inline-block" />
                Home
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#B69A70] inline-block" />
                Office
              </span>
            </div>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#EFECE6" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#78736B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
                  tick={{ fontSize: 12, fill: '#78736B' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatINR(value),
                    name === 'home' ? 'Home Furniture' : 'Office Furniture',
                  ]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E4DFD6',
                    fontSize: '12px',
                    borderRadius: 0,
                  }}
                />
                <Area type="monotone" dataKey="home" stroke="#5C402C" strokeWidth={2} fill="#5C402C" fillOpacity={0.12} />
                <Area type="monotone" dataKey="office" stroke="#B69A70" strokeWidth={2} fill="#B69A70" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="p-6">
          <h2 className="text-sm font-semibold text-[#1F1E1C]">Top Categories</h2>
          <p className="text-xs text-[#78736B] mt-0.5 mb-6">Cumulative 6-month turnover</p>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CATEGORY_REVENUE} layout="vertical" margin={{ top: 0, right: 12, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="#EFECE6" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
                  tick={{ fontSize: 11, fill: '#78736B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  tick={{ fontSize: 11, fill: '#59554F' }}
                  axisLine={false}
                  tickLine={false}
                  width={115}
                />
                <Tooltip
                  formatter={(v: number) => [formatINR(v), 'Revenue']}
                  contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E4DFD6', fontSize: '12px', borderRadius: 0 }}
                />
                <Bar dataKey="revenue" fill="#5C402C" barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Recent Orders & Inventory Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel className="lg:col-span-2 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4DFD6] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1F1E1C]">Recent Orders</h2>
            <Link to="/orders" className="text-xs font-medium text-[#5C402C] hover:underline flex items-center gap-1 whitespace-nowrap">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                  <th className="py-2.5 px-6">Order</th>
                  <th className="py-2.5 px-4">Customer</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-xs">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-6 font-mono-num text-[#1F1E1C] whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 px-4 text-[#1F1E1C] whitespace-nowrap">
                      {order.customerName}
                      <span className="text-[#78736B]"> · {order.city}</span>
                    </td>
                    <td className="py-3 px-4 text-[#59554F] whitespace-nowrap tabular-nums">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText label={order.status} tone={statusTone(order.status)} />
                    </td>
                    <td className="py-3 px-6 text-right font-mono-num text-[#1F1E1C] whitespace-nowrap">
                      {formatINR(order.grandTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4DFD6] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1F1E1C]">Low Stock Attention</h2>
            <Link to="/inventory" className="text-xs font-medium text-[#5C402C] hover:underline whitespace-nowrap">
              Restock
            </Link>
          </div>
          <ul className="divide-y divide-[#EFECE6]">
            {lowStockProducts.length === 0 ? (
              <li className="p-6 text-xs text-[#78736B]">All SKUs are above reorder thresholds.</li>
            ) : (
              lowStockProducts.map((item) => (
                <li key={item.id} className="px-6 py-3.5 flex items-center gap-3">
                  <SafeImg
                    src={item.gallery[0]?.url}
                    alt={item.name}
                    className="w-11 h-11 shrink-0 border border-[#E4DFD6]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#1F1E1C] truncate">{item.name}</p>
                    <p className="text-[11px] font-mono-num text-[#78736B]">
                      {item.sku} · Reorder {item.reorderLevel}
                    </p>
                  </div>
                  <StatusText
                    label={item.stockCount === 0 ? 'Out of stock' : `${item.stockCount} left`}
                    tone={item.stockCount === 0 ? 'danger' : 'warning'}
                  />
                </li>
              ))
            )}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
