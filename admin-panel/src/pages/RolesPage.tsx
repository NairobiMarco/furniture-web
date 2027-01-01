import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { AdminMember, AdminRoleKey, PermissionAction, PermissionModule } from '@/types/admin';
import { formatDateTime } from '@/utils/format';
import {
  Button,
  InputField,
  Modal,
  PageHeader,
  Panel,
  SegmentedTabs,
  SelectField,
  StatusText,
  statusTone,
} from '@/components/ui/Primitives';

const MODULE_LABELS: { key: PermissionModule; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'customers', label: 'Customers' },
  { key: 'products', label: 'Products' },
  { key: 'media_360', label: 'Images & 360°' },
  { key: 'models_3d', label: '3D Models' },
  { key: 'orders', label: 'Orders' },
  { key: 'payments', label: 'Payments' },
  { key: 'refunds', label: 'Refunds' },
  { key: 'shipping', label: 'Shipping' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'coupons', label: 'Coupons' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'cms', label: 'Website CMS' },
  { key: 'reports', label: 'Reports' },
  { key: 'roles', label: 'Roles & RBAC' },
  { key: 'settings', label: 'Settings' },
];

const ACTIONS: PermissionAction[] = ['view', 'create', 'edit', 'delete', 'approve'];

export function RolesPage() {
  const { roles, members, toggleRolePermission, inviteMember, updateMemberStatus } = useAdmin();
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id || '');
  const [tab, setTab] = useState<'matrix' | 'members'>('matrix');
  const [inviting, setInviting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roleKey, setRoleKey] = useState<AdminRoleKey>('catalog_manager');
  const [department, setDepartment] = useState('Operations');

  const activeRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    inviteMember(name.trim(), email.trim(), roleKey, department.trim() || 'Operations');
    setInviting(false);
    setName('');
    setEmail('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Roles & Permissions"
        description="Configure role-based access control across modules and manage team member invitations."
        actions={
          <Button size="sm" onClick={() => setInviting(true)}>
            <Plus className="w-3.5 h-3.5" />
            Invite Admin
          </Button>
        }
      />

      <SegmentedTabs
        value={tab}
        onChange={setTab}
        options={[
          { value: 'matrix', label: 'Permissions Matrix', count: roles.length },
          { value: 'members', label: 'Team Members', count: members.length },
        ]}
      />

      {tab === 'matrix' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Panel className="lg:col-span-4 overflow-hidden">
            <div className="px-5 py-3 border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
              Defined Roles
            </div>
            <ul className="divide-y divide-[#EFECE6]">
              {roles.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedRoleId(r.id)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                      activeRole?.id === r.id ? 'bg-[#F2ECE5]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#1F1E1C]">{r.name}</p>
                      <span className="text-[11px] font-mono-num text-[#78736B]">{r.memberCount} users</span>
                    </div>
                    <p className="text-[11px] text-[#59554F] mt-1">{r.description}</p>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="lg:col-span-8 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E4DFD6]">
              <h2 className="text-sm font-semibold text-[#1F1E1C]">{activeRole?.name} Permissions</h2>
              <p className="text-xs text-[#78736B] mt-0.5">
                Toggle module actions to preview backend RBAC policies.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                    <th className="py-2.5 px-6">Module</th>
                    {ACTIONS.map((a) => (
                      <th key={a} className="py-2.5 px-3 text-center capitalize">
                        {a}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6] text-xs">
                  {MODULE_LABELS.map((mod) => {
                    const granted = activeRole?.permissions[mod.key] || [];
                    return (
                      <tr key={mod.key} className="hover:bg-[#FAF9F6]">
                        <td className="py-2.5 px-6 font-medium text-[#1F1E1C] whitespace-nowrap">
                          {mod.label}
                        </td>
                        {ACTIONS.map((act) => (
                          <td key={act} className="py-2.5 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={granted.includes(act)}
                              onChange={() =>
                                activeRole && toggleRolePermission(activeRole.id, mod.key, act)
                              }
                              aria-label={`${activeRole?.name} ${mod.label} ${act}`}
                              className="w-4 h-4 accent-[#5C402C] cursor-pointer"
                            />
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                  <th className="py-3 px-6">Member</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Last Active</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-xs">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-6 whitespace-nowrap">
                      <p className="font-medium text-[#1F1E1C]">{m.name}</p>
                      <p className="text-[11px] text-[#78736B]">{m.email}</p>
                    </td>
                    <td className="py-3 px-4 text-[#59554F] whitespace-nowrap">
                      {roles.find((r) => r.key === m.roleKey)?.name || m.roleKey}
                    </td>
                    <td className="py-3 px-4 text-[#59554F]">{m.department}</td>
                    <td className="py-3 px-4 font-mono-num text-[#59554F] whitespace-nowrap">
                      {formatDateTime(m.lastActiveAt)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText label={m.status} tone={statusTone(m.status)} />
                    </td>
                    <td className="py-3 px-6 text-right">
                      <select
                        value={m.status}
                        onChange={(e) => updateMemberStatus(m.id, e.target.value as AdminMember['status'])}
                        aria-label={`Status for ${m.name}`}
                        className="h-8 px-2 bg-white border border-[#D0C8BC] text-xs text-[#1F1E1C]"
                      >
                        <option value="Active">Active</option>
                        <option value="Invited">Invited</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Modal open={inviting} title="Invite Admin Team Member" onClose={() => setInviting(false)}>
        <form onSubmit={handleInvite} className="space-y-4">
          <InputField label="Full Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <InputField label="Work Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <SelectField
            label="Assigned Role"
            value={roleKey}
            onChange={(e) => setRoleKey(e.target.value as AdminRoleKey)}
          >
            {roles.map((r) => (
              <option key={r.key} value={r.key}>
                {r.name}
              </option>
            ))}
          </SelectField>
          <InputField label="Department" value={department} onChange={(e) => setDepartment(e.target.value)} />
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E4DFD6]">
            <Button variant="secondary" onClick={() => setInviting(false)}>
              Cancel
            </Button>
            <Button type="submit">Send Invite</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
