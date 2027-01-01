import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { AdminCustomer } from '@/types/admin';
import { exportToCsv, formatDate, formatINR } from '@/utils/format';
import { Button, PageHeader, Panel, SegmentedTabs, StatusText, statusTone } from '@/components/ui/Primitives';

export function CustomersPage() {
  const { customers, toggleCustomerStatus } = useAdmin();
  const [segment, setSegment] = useState<'all' | AdminCustomer['segment']>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (segment !== 'all' && c.segment !== segment) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        (c.gstNumber || '').toLowerCase().includes(q)
      );
    });
  }, [customers, segment, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Management"
        description="Manage residential patrons, interior architects, corporate buyers, GST registrations, and account access."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportToCsv(
                'aaranya-customers.csv',
                filtered.map((c) => ({
                  Name: c.name,
                  Email: c.email,
                  Phone: c.phone,
                  City: c.city,
                  Segment: c.segment,
                  Orders: c.totalOrders,
                  Lifetime_Value_INR: c.lifetimeValue,
                  GST: c.gstNumber || '',
                  Status: c.status,
                }))
              )
            }
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SegmentedTabs
          value={segment}
          onChange={setSegment}
          options={[
            { value: 'all', label: 'All', count: customers.length },
            { value: 'Residential', label: 'Residential' },
            { value: 'Architect / Trade', label: 'Architect / Trade' },
            { value: 'Corporate', label: 'Corporate' },
          ]}
        />
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#78736B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, GST, city…"
            className="w-full h-9 pl-9 pr-3 bg-white border border-[#D0C8BC] text-xs text-[#1F1E1C] focus:border-[#5C402C] focus:outline-none"
          />
        </div>
      </div>

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-4">Segment / GST</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4 text-right">Orders</th>
                <th className="py-3 px-4 text-right">Lifetime Value</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-6 whitespace-nowrap">
                    <p className="font-medium text-[#1F1E1C]">{c.name}</p>
                    <p className="text-[11px] text-[#78736B]">
                      {c.email} · {c.phone}
                    </p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="text-[#1F1E1C]">{c.segment}</p>
                    {c.gstNumber && <p className="text-[11px] font-mono-num text-[#78736B]">GST: {c.gstNumber}</p>}
                  </td>
                  <td className="py-3 px-4 text-[#59554F] whitespace-nowrap">
                    {c.city}, {c.state}
                    <span className="block text-[11px] text-[#78736B] tabular-nums">
                      Last order {formatDate(c.lastOrderAt)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#1F1E1C]">{c.totalOrders}</td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#1F1E1C] whitespace-nowrap">
                    {formatINR(c.lifetimeValue)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText label={c.status} tone={statusTone(c.status)} />
                  </td>
                  <td className="py-3 px-6 text-right">
                    <Button variant="secondary" size="sm" onClick={() => toggleCustomerStatus(c.id)}>
                      {c.status === 'Active' ? 'Block' : 'Restore'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
