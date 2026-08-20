import React, { useState, useEffect } from 'react';
import { Users, Search, RefreshCw, Plus, Edit, Trash2, X, Shield, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const UserMgmtPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [userForm, setUserForm] = useState({ id: '', email: '', username: '', password: '', role: 'USER', is_admin: 0, display_name: '' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list', path: 'users', orderByField: 'created_at', orderDir: 'DESC' })
      });
      const data = await res.json();
      setUsers(data.items || []);
    } catch (err) {
      console.error("Error loaded users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAdd = () => {
    setUserForm({ id: '', email: '', username: '', password: '', role: 'USER', is_admin: 0, display_name: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (user: any) => {
    setUserForm({
      id: user.id || '',
      email: user.email || '',
      username: user.username || '',
      password: '', // do not prepopulate for security
      role: user.role || 'USER',
      is_admin: Number(user.isAdmin || user.is_admin || 0),
      display_name: user.displayName || user.display_name || ''
    });
    setShowModal(true);
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user from the MySQL database?")) return;
    try {
      await fetch('/api/mysql-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', path: 'users', id })
      });
      fetchUsers();
    } catch (err) {
      console.error("Failed to delete user:", err);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.email) return;

    try {
      const payload: any = {
        email: userForm.email,
        username: userForm.username || userForm.email.split('@')[0],
        role: userForm.role,
        is_admin: Number(userForm.is_admin),
        display_name: userForm.display_name || userForm.username || userForm.email.split('@')[0]
      };

      if (userForm.password) {
        payload.password = userForm.password;
      }

      if (userForm.id) {
        // Edit flow
        await fetch('/api/mysql-gateway', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'update', path: 'users', id: userForm.id, data: payload })
        });
      } else {
        // Insert flow
        await fetch('/api/mysql-gateway', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'add', path: 'users', data: { ...payload, created_at: new Date().toISOString() } })
        });
      }

      setShowModal(false);
      fetchUsers();
    } catch (err) {
      console.error("Error saving user:", err);
    }
  };

  const filtered = users.filter(u => 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.displayName || u.display_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.username || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" /> User Directory Management
          </h2>
          <p className="text-xs text-white/40 font-bold uppercase tracking-wider font-mono">
            Register administrators, audit compliance login keys, and configure permissions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={fetchUsers} 
            className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white/70 hover:text-white"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-black font-black uppercase text-[10px] tracking-wider rounded-xl transition-all flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create User Account
          </button>
          <button 
            onClick={onClose} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 text-[10px] font-mono font-black uppercase tracking-wider rounded-lg transition-all"
          >
            <X className="w-3.5 h-3.5" /> Close (×)
          </button>
        </div>
      </div>

      {/* Filter and Metrics */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/2 border border-white/5 rounded-2xl p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-white/30 absolute left-3.5 top-3" />
          <input 
            type="text" 
            placeholder="Search email, username, fullname..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/25 focus:border-sky-400/50 focus:outline-none transition-colors"
          />
        </div>
        <div className="text-xs font-mono text-white/50">
          Viewing: <span className="text-sky-400 font-extrabold">{filtered.length} / {users.length}</span> Users registered
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-[#0c0c0f] border border-white/5 rounded-2xl p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-[9px] uppercase tracking-widest text-white/40">
                <th className="py-3 font-bold pl-2">UserID</th>
                <th className="py-3 font-bold">Display Name</th>
                <th className="py-3 font-bold">Email Username</th>
                <th className="py-3 font-bold">Executive Role</th>
                <th className="py-3 font-bold">Admin State</th>
                <th className="py-3 font-bold text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="py-3 text-cyan font-semibold pl-2 select-all font-mono">{u.id}</td>
                  <td className="py-3 text-white font-extrabold uppercase">{u.displayName || u.display_name || 'N/A'}</td>
                  <td className="py-3 text-white/60 font-medium select-all">
                    {u.email} <span className="text-[10px] text-white/30">({u.username})</span>
                  </td>
                  <td className="py-3 text-emerald-400 font-bold uppercase">{u.role || 'USER'}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      Number(u.isAdmin || u.is_admin || 0) === 1 ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-white/5 text-white/30 border border-white/10'
                    }`}>
                      {Number(u.isAdmin || u.is_admin || 0) === 1 ? 'ADMIN' : 'MEMBER'}
                    </span>
                  </td>
                  <td className="py-3 text-right pr-2 space-x-2">
                    <button 
                      onClick={() => handleOpenEdit(u)}
                      className="p-1 px-2.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-lg transition-all text-[10px] font-black uppercase inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit className="w-3 h-3" /> Edit
                    </button>
                    <button 
                      onClick={() => u.id && handleDeleteUser(u.id)}
                      className="p-1 px-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all text-[10px] font-black uppercase inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-white/30 text-xs font-bold font-sans">
                    No matching users located in database. Click Add to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Form Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#08080a] border border-white/15 w-full max-w-md rounded-3xl p-6 relative overflow-hidden flex flex-col"
            >
              <button 
                onClick={() => setShowModal(false)} 
                className="absolute top-4 right-4 text-white/40 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 border-b border-white/5 pb-4 mb-4">
                <Shield className="w-5 h-5 text-sky-400 animate-pulse" />
                <h3 className="text-white font-extrabold text-sm uppercase">
                  {userForm.id ? 'Modify User Profile' : 'Register New User account'}
                </h3>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4 font-sans text-xs">
                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Email address</label>
                  <input 
                    type="email" 
                    value={userForm.email}
                    onChange={e => setUserForm({ ...userForm, email: e.target.value })}
                    className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white" 
                    placeholder="e.g. admin@nexgence_db"
                    required
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Username</label>
                  <input 
                    type="text" 
                    value={userForm.username}
                    onChange={e => setUserForm({ ...userForm, username: e.target.value })}
                    className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-cyan" 
                    placeholder="e.g. admin"
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Display Public Name</label>
                  <input 
                    type="text" 
                    value={userForm.display_name}
                    onChange={e => setUserForm({ ...userForm, display_name: e.target.value })}
                    className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white pb-1" 
                    placeholder="e.g. Sahan Perera"
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">
                    {userForm.id ? 'Change Password (Blank to keep current)' : 'Access Key / Password'}
                  </label>
                  <input 
                    type="password" 
                    value={userForm.password}
                    onChange={e => setUserForm({ ...userForm, password: e.target.value })}
                    className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono" 
                    placeholder="••••••••••"
                    required={!userForm.id}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Executive role</label>
                    <select 
                      value={userForm.role}
                      onChange={e => setUserForm({ ...userForm, role: e.target.value })}
                      className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="USER">USER MEMBER</option>
                      <option value="SUPPLIER">REGIONAL SUPPLIER</option>
                      <option value="BUYER">GLOBAL B2B BUYER</option>
                      <option value="ADMIN">CEYLON EXECUTIVE</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-wider text-white/40 block mb-1 font-bold">Admin status</label>
                    <select 
                      value={userForm.is_admin}
                      onChange={e => setUserForm({ ...userForm, is_admin: Number(e.target.value) })}
                      className="w-full bg-[#0c0c0f] border border-white/10 rounded-xl px-3 py-2 text-xs text-indigo-400 font-bold"
                    >
                      <option value={0}>NO (Regulated)</option>
                      <option value={1}>YES (Root Access)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2 text-xs font-black">
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl uppercase transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 bg-sky-500 hover:bg-sky-400 text-black rounded-xl uppercase transition-colors"
                  >
                    Save User
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
