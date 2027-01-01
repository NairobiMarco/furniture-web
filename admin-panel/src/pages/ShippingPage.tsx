import { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { AdminShipment, ShipmentStatus } from '@/types/admin';
import {
  Button,
  InputField,
  Modal,
  PageHeader,
  Panel,
  SelectField,
  StatusText,
  statusTone,
} from '@/components/ui/Primitives';

export function ShippingPage() {
  const { shipments, updateShipment } = useAdmin();
  const [editing, setEditing] = useState<AdminShipment | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shipping & White-Glove Delivery"
        description="Coordinate in-home assembly crews, luxury freight carriers, AWB tracking numbers, and delivery ETAs."
      />

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                <th className="py-3 px-6">Order / Tracking</th>
                <th className="py-3 px-4">Destination</th>
                <th className="py-3 px-4">Carrier & Crew</th>
                <th className="py-3 px-4 text-right">Weight</th>
                <th className="py-3 px-4">ETA</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {shipments.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-6 whitespace-nowrap">
                    <p className="font-mono-num font-medium text-[#1F1E1C]">{s.orderNumber}</p>
                    <p className="text-[11px] font-mono-num text-[#78736B]">{s.trackingNumber}</p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="text-[#1F1E1C]">{s.customerName}</p>
                    <p className="text-[11px] text-[#78736B]">
                      {s.destination} · {s.pinCode}
                    </p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="text-[#1F1E1C]">{s.carrier}</p>
                    <p className="text-[11px] text-[#78736B]">{s.whiteGloveTeam || 'Unassigned'}</p>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#59554F] whitespace-nowrap">
                    {s.weightKg} kg
                  </td>
                  <td className="py-3 px-4 font-mono-num text-[#59554F] whitespace-nowrap">
                    {s.estimatedDelivery}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText label={s.status} tone={statusTone(s.status)} />
                  </td>
                  <td className="py-3 px-6 text-right">
                    <Button variant="secondary" size="sm" onClick={() => setEditing(s)}>
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={Boolean(editing)}
        title={editing ? `Dispatch ${editing.orderNumber}` : ''}
        subtitle={editing ? `${editing.customerName} · ${editing.destination}` : ''}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateShipment(editing.id, editing);
              setEditing(null);
            }}
            className="space-y-4"
          >
            <InputField
              label="Carrier"
              value={editing.carrier}
              onChange={(e) => setEditing({ ...editing, carrier: e.target.value })}
            />
            <InputField
              label="Tracking / AWB Number"
              value={editing.trackingNumber}
              onChange={(e) => setEditing({ ...editing, trackingNumber: e.target.value })}
            />
            <InputField
              label="Assigned White-Glove Team"
              value={editing.whiteGloveTeam || ''}
              onChange={(e) => setEditing({ ...editing, whiteGloveTeam: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Estimated Delivery"
                type="date"
                value={editing.estimatedDelivery}
                onChange={(e) => setEditing({ ...editing, estimatedDelivery: e.target.value })}
              />
              <SelectField
                label="Shipment Status"
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as ShipmentStatus })}
              >
                <option value="Awaiting Pickup">Awaiting Pickup</option>
                <option value="In Transit">In Transit</option>
                <option value="Out for Delivery">Out for Delivery</option>
                <option value="Delivered">Delivered</option>
                <option value="Delayed">Delayed</option>
              </SelectField>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#E4DFD6]">
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit">Update Dispatch</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
