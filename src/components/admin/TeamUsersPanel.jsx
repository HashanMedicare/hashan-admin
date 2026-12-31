import { useCallback, useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { adminFetch } from '../../lib/adminAuth';

const ROLES = [
  { value: 'Inventory Manager', label: 'Employee — Inventory Manager (Products, Stock, Sale)' },
  { value: 'Order Manager', label: 'Employee — Order & Enquiry Manager (Orders, Enquiries, Requests)' },
  { value: 'Content Manager', label: 'Employee — Content Manager (Products, Categories, Projects, Sale)' },
  { value: 'Enquiry Manager', label: 'Employee — Enquiry Manager (Bulk Enquiries & Requests)' },
  { value: 'Super Admin', label: 'Owner — Super Admin (Full Access + Team Logins)' },
];

export default function TeamUsersPanel({ currentUser }) {
  const isOwner = currentUser?.role === 'Super Admin';
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Inventory Manager');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Change own password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const loadUsers = useCallback(async () => {
    if (!isOwner) return;
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/users');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load team accounts.');
      setUsers(Array.isArray(data.users) ? data.users : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load team accounts.');
    } finally {
      setLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleSaveUser(e) {
    e.preventDefault();
    setBusy(true);
    setFeedback('');
    setError('');
    try {
      const res = await adminFetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          password,
          role,
          active: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save account.');
      setFeedback(`Saved login "${data.user.username}" (${data.user.role}).`);
      setUsername('');
      setPassword('');
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Unable to save account.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleActive(u) {
    setFeedback('');
    setError('');
    try {
      const res = await adminFetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: u.username,
          role: u.role,
          active: !u.active,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');
      setFeedback(`${u.username} is now ${!u.active ? 'active' : 'disabled'}.`);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteUser(uname) {
    setFeedback('');
    setError('');
    try {
      const res = await adminFetch(`/api/admin/users/${encodeURIComponent(uname)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to remove account.');
      setFeedback(`Removed account "${uname}".`);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleChangeMyPassword(e) {
    e.preventDefault();
    setPwBusy(true);
    setPwMsg('');
    setPwErr('');
    try {
      const res = await adminFetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to update password.');
      setPwMsg('Your password has been updated and hashed securely in MongoDB.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwErr(err.message || 'Password update failed.');
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {isOwner && (
        <>
          <form
            onSubmit={handleSaveUser}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-electric-600" />
              <h2 className="font-display text-lg font-bold text-navy-900">
                Create or Update Owner / Employee Login
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              Create separate logins for your staff. Employees only access sections allowed by their
              assigned role; only Owners (Super Admin) can manage team logins.
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. karthick or staff1"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Set login password"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {feedback && (
              <p className="rounded-xl bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
                {feedback}
              </p>
            )}
            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-electric-700 disabled:opacity-50"
            >
              {busy ? 'Saving…' : 'Save Login Account'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-navy-900" />
                <h3 className="font-display text-base font-bold text-navy-900">
                  Team Accounts ({users.length})
                </h3>
              </div>
            </div>

            {loading ? (
              <p className="mt-4 text-sm text-slate-500">Loading accounts…</p>
            ) : users.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No custom MongoDB team accounts added yet. Add your first employee or owner login
                above.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-200">
                {users.map((u) => (
                  <div
                    key={u.username}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-navy-900">
                        {u.username}{' '}
                        <span className="ml-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {u.role}
                        </span>
                        <span
                          className={`ml-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            u.active
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.active ? 'Active' : 'Disabled'}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {u.username !== currentUser?.username && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(u)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                          >
                            {u.active ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.username)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Change My Password (Owner & Employees) */}
      <form
        onSubmit={handleChangeMyPassword}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-teal-600" />
          <h3 className="font-display text-base font-bold text-navy-900">
            Change My Password ({currentUser?.username})
          </h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        {pwMsg && (
          <p className="flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
            <ShieldCheck className="h-4 w-4" />
            {pwMsg}
          </p>
        )}
        {pwErr && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {pwErr}
          </p>
        )}
        <button
          type="submit"
          disabled={pwBusy}
          className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-50"
        >
          {pwBusy ? 'Updating…' : 'Update My Password'}
        </button>
      </form>
    </div>
  );
}
