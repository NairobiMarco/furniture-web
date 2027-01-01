import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAdmin } from '@/context/AdminContext';
import { REVENUE_SERIES } from '@/data/seed';
import { exportToCsv, formatINR } from '@/utils/format';
import { Button, PageHeader, Panel } from '@/components/ui/Primitives';

export function ReportsPage() {
  const { products, orders, payments, refunds, customers } = useAdmin();

  const inventoryValuation = products.reduce((sum, p) => sum + p.price * p.stockCount, 0);
  const gstCollected = orders
    .filter((o) => o.paymentStatus === 'PAID')
    .reduce((sum, o) => sum + o.taxAmount, 0);
  const totalRefunded = refunds
    .filter((r) => r.status === 'Processed')
    .reduce((sum, r) => sum + r.amount, 0);
  const modelCoveragePct = Math.round(
    (products.filter((p) => p.model3D.enabled).length / Math.max(1, products.length)) * 100
  );

  const reportPacks = [
    {
      title: 'Sales & Revenue Register',
      description: 'Order-level breakdown of subtotals, coupon discounts, GST, and grand totals.',
      action: () =>
        exportToCsv(
          'sales-register.csv',
          orders.map((o) => ({
            Order: o.orderNumber,
            Customer: o.customerName,
            Subtotal: o.subtotal,
            Discount: o.discountAmount,
            GST: o.taxAmount,
            Total: o.grandTotal,
            Status: o.status,
          }))
        ),
    },
    {
      title: 'Razorpay Reconciliation Sheet',
      description: 'Gateway order IDs, payment IDs, MDR fees, GST on fees, and net INR payout.',
      action: () =>
        exportToCsv(
          'razorpay-reconciliation.csv',
          payments.map((p) => ({
            Order: p.orderNumber,
            RZP_Order: p.razorpayOrderId,
            RZP_Payment: p.razorpayPaymentId || '',
            Gross: p.amount,
            Fee: p.fee,
            Tax_On_Fee: p.taxOnFee,
            Net: p.netSettlement,
            Status: p.status,
          }))
        ),
    },
    {
      title: 'Inventory Valuation Report',
      description: 'Current stock counts, hub locations, and retail stock valuation per SKU.',
      action: () =>
        exportToCsv(
          'inventory-valuation.csv',
          products.map((p) => ({
            SKU: p.sku,
            Name: p.name,
            Domain: p.domain,
            Stock: p.stockCount,
            Unit_Price: p.price,
            Stock_Value_INR: p.price * p.stockCount,
          }))
        ),
    },
    {
      title: 'Customer & Trade Directory',
      description: 'Lifetime value, order frequency, and corporate/architect GST numbers.',
      action: () =>
        exportToCsv(
          'customer-ltv.csv',
          customers.map((c) => ({
            Name: c.name,
            Segment: c.segment,
            City: c.city,
            Orders: c.totalOrders,
            LTV_INR: c.lifetimeValue,
            GST: c.gstNumber || '',
          }))
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Financial Exports"
        description="Download audit-ready CSV exports for GST filing, inventory audits, and payment reconciliation."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E4DFD6] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#E4DFD6]">
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Inventory Valuation</p>
          <p className="mt-1.5 text-xl font-semibold font-mono-num text-[#1F1E1C]">
            {formatINR(inventoryValuation)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#78736B]">GST Collected (Paid)</p>
          <p className="mt-1.5 text-xl font-semibold font-mono-num text-[#1F1E1C]">
            {formatINR(gstCollected)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Processed Refunds</p>
          <p className="mt-1.5 text-xl font-semibold font-mono-num text-[#991B1B]">
            {formatINR(totalRefunded)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#78736B]">3D Studio Coverage</p>
          <p className="mt-1.5 text-xl font-semibold font-mono-num text-[#1F1E1C]">
            {modelCoveragePct}%
          </p>
        </div>
      </div>

      <Panel className="p-6">
        <h2 className="text-sm font-semibold text-[#1F1E1C] mb-1">Monthly Order Volume</h2>
        <p className="text-xs text-[#78736B] mb-5">Combined Home & Office orders fulfilled per month</p>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={REVENUE_SERIES}>
              <CartesianGrid stroke="#EFECE6" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#78736B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#78736B' }} axisLine={false} tickLine={false} width={36} />
              <Tooltip
                contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E4DFD6', fontSize: '12px', borderRadius: 0 }}
              />
              <Bar dataKey="orders" name="Orders" fill="#5C402C" barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reportPacks.map((pack) => (
          <Panel key={pack.title} className="p-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1F1E1C]">{pack.title}</h3>
              <p className="text-xs text-[#59554F] mt-1">{pack.description}</p>
            </div>
            <Button variant="secondary" size="sm" onClick={pack.action}>
              <Download className="w-3.5 h-3.5" />
              CSV
            </Button>
          </Panel>
        ))}
      </div>
    </div>
  );
}
