import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Mail, Calendar, Ban, Trash2, Eye, Loader2, X, User, CheckCircle, UserPlus } from 'lucide-react';
import { adminService } from '../services/admin.service';
import { toast } from 'react-hot-toast';

const Clients = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({ email: '', password: '', firstName: '', lastName: '', phone: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setSearchTerm(q);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const fetchClients = async () => {
    try {
      const data = await adminService.getUsers();
      setClients(data.filter((u: any) => u.role === 'CLIENT'));
    } catch {
      toast.error('Erreur lors du chargement des clients');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, email: string) => {
    if (!confirm(`Supprimer le client ${email} ?`)) return;
    try {
      await adminService.deleteUser(id);
      setClients((prev) => prev.filter((c) => c.id !== id));
      toast.success('Client supprimé');
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.email || !createForm.password) {
      toast.error('Email et mot de passe sont obligatoires');
      return;
    }
    setCreating(true);
    try {
      const newUser = await adminService.createUser({
        email: createForm.email,
        password: createForm.password,
        firstName: createForm.firstName || undefined,
        lastName: createForm.lastName || undefined,
        phone: createForm.phone || undefined,
      });
      setClients(prev => [...prev, newUser]);
      setShowCreateModal(false);
      setCreateForm({ email: '', password: '', firstName: '', lastName: '', phone: '' });
      toast.success('Client créé avec succès');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setCreating(false);
    }
  };

  const handleSuspend = async (id: string) => {
    const client = clients.find(c => c.id === id);
    if (!client) return;
    try {
      await adminService.suspendUser(id);
      setClients(prev => prev.map(c => c.id === id ? { ...c, isSuspended: !c.isSuspended } : c));
      toast.success(client.isSuspended ? 'Client réactivé' : 'Client suspendu');
    } catch {
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  const filtered = clients.filter((c) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      (c.email || '').toLowerCase().includes(term) ||
      (c.firstName || '').toLowerCase().includes(term) ||
      (c.lastName || '').toLowerCase().includes(term) ||
      `${c.firstName || ''} ${c.lastName || ''}`.toLowerCase().includes(term);
    const matchesStatus =
      statusFilter === 'all' ? true :
      statusFilter === 'suspended' ? c.isSuspended :
      !c.isSuspended;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-premium-black">Gestion des Clients</h1>
          <p className="text-premium-gray-500">Visualisez et gérez les utilisateurs de la plateforme.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="premium-button flex items-center gap-2"
        >
          <UserPlus size={18} />
          Créer un client
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-premium-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
            className="premium-input pl-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`premium-button-secondary flex items-center gap-2 ${showFilters ? 'ring-2 ring-premium-orange/30' : ''}`}
          >
            <Filter size={18} />
            Filtres
            {statusFilter !== 'all' && (
              <span className="w-2 h-2 rounded-full bg-premium-orange" />
            )}
          </button>
          {showFilters && (
            <div className="absolute right-0 top-full mt-2 z-20 bg-white border border-premium-gray-200 rounded-xl shadow-lg p-3 min-w-[180px]">
              <p className="text-xs font-semibold text-premium-gray-500 uppercase tracking-wider mb-2 px-1">Statut</p>
              {([
                { key: 'all', label: 'Tous' },
                { key: 'active', label: 'Actifs seulement' },
                { key: 'suspended', label: 'Suspendus seulement' },
              ] as const).map(opt => (
                <button
                  key={opt.key}
                  onClick={() => { setStatusFilter(opt.key); setShowFilters(false); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    statusFilter === opt.key
                      ? 'bg-premium-orange/10 text-premium-orange font-semibold'
                      : 'text-premium-gray-700 hover:bg-premium-gray-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="premium-card overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-premium-orange" size={40} />
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-premium-gray-50 text-premium-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Client</th>
                  <th className="px-6 py-4 font-semibold">Rôle</th>
                  <th className="px-6 py-4 font-semibold">Statut</th>
                  <th className="px-6 py-4 font-semibold">Date d'inscription</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-premium-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-premium-gray-400">Aucun client trouvé</td>
                  </tr>
                ) : (
                  filtered.map((client) => (
                    <tr key={client.id} className="hover:bg-premium-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-premium-gray-100 flex items-center justify-center text-premium-gray-500 font-bold border border-premium-gray-200">
                            {client.email[0].toUpperCase()}
                          </div>
                          <p className="text-sm font-medium text-premium-gray-700 flex items-center gap-1">
                            <Mail size={13} className="text-premium-gray-400" /> {client.email}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600">
                          {client.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {client.isSuspended ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-600">
                            Suspendu
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-600">
                            Actif
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-premium-gray-700 flex items-center gap-1">
                          <Calendar size={13} className="text-premium-gray-400" />
                          {new Date(client.cree_le).toLocaleDateString('fr-FR')}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setSelectedClient(client)}
                            className="p-2 text-premium-gray-400 hover:text-premium-orange hover:bg-premium-gray-50 rounded-lg transition-colors"
                            title="Voir les détails"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => handleSuspend(client.id)}
                            className={`p-2 rounded-lg transition-colors ${
                              client.isSuspended
                                ? 'text-green-600 hover:bg-green-50'
                                : 'text-premium-gray-400 hover:text-orange-600 hover:bg-orange-50'
                            }`}
                            title={client.isSuspended ? 'Réactiver' : 'Suspendre'}
                          >
                            {client.isSuspended ? <CheckCircle size={18} /> : <Ban size={18} />}
                          </button>
                          <button
                            onClick={() => handleDelete(client.id, client.email)}
                            className="p-2 text-premium-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal création client */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={(e) => e.target === e.currentTarget && setShowCreateModal(false)}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-premium-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-premium-orange/10 flex items-center justify-center">
                  <UserPlus size={20} className="text-premium-orange" />
                </div>
                <h2 className="text-lg font-bold text-premium-black">Créer un client</h2>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-premium-gray-100 rounded-lg transition-colors text-premium-gray-400"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-premium-gray-500 mb-1">Prénom</label>
                  <input
                    type="text"
                    className="premium-input"
                    placeholder="Prénom"
                    value={createForm.firstName}
                    onChange={e => setCreateForm(f => ({ ...f, firstName: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-premium-gray-500 mb-1">Nom</label>
                  <input
                    type="text"
                    className="premium-input"
                    placeholder="Nom"
                    value={createForm.lastName}
                    onChange={e => setCreateForm(f => ({ ...f, lastName: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-premium-gray-500 mb-1">Email <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  className="premium-input"
                  placeholder="email@exemple.com"
                  value={createForm.email}
                  onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-premium-gray-500 mb-1">Téléphone</label>
                <input
                  type="tel"
                  className="premium-input"
                  placeholder="+225 XX XX XX XX"
                  value={createForm.phone}
                  onChange={e => setCreateForm(f => ({ ...f, phone: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-premium-gray-500 mb-1">Mot de passe <span className="text-red-500">*</span></label>
                <input
                  type="password"
                  className="premium-input"
                  placeholder="Minimum 8 caractères"
                  value={createForm.password}
                  onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="premium-button-secondary"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="premium-button flex items-center gap-2"
                >
                  {creating ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
                  {creating ? 'Création...' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal détail client */}
      {selectedClient && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={(e) => e.target === e.currentTarget && setSelectedClient(null)}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-premium-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <User size={20} className="text-blue-500" />
                </div>
                <h2 className="text-lg font-bold text-premium-black">Détails du client</h2>
              </div>
              <button
                onClick={() => setSelectedClient(null)}
                className="p-2 hover:bg-premium-gray-100 rounded-lg transition-colors text-premium-gray-400"
              >
                <X size={20} />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="flex flex-col items-center gap-3 pb-4 border-b border-premium-gray-100">
                <div className="w-16 h-16 rounded-full bg-premium-gray-100 flex items-center justify-center text-2xl font-bold text-premium-gray-500 border-2 border-premium-gray-200">
                  {selectedClient.email[0].toUpperCase()}
                </div>
                <div className="text-center">
                  <p className="font-bold text-premium-black">{selectedClient.email}</p>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    selectedClient.isSuspended ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                  }`}>
                    {selectedClient.isSuspended ? 'Suspendu' : 'Actif'}
                  </span>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-premium-gray-500">ID</span>
                  <span className="font-medium text-premium-black font-mono text-xs">{selectedClient.id?.slice(0, 12)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-premium-gray-500">Rôle</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-50 text-blue-600">{selectedClient.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-premium-gray-500">Inscription</span>
                  <span className="font-medium text-premium-black">
                    {new Date(selectedClient.cree_le).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-premium-gray-100 bg-premium-gray-50 rounded-b-2xl">
              <button
                onClick={() => { handleSuspend(selectedClient.id); setSelectedClient(null); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedClient.isSuspended
                    ? 'bg-green-50 text-green-600 hover:bg-green-100'
                    : 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                }`}
              >
                {selectedClient.isSuspended ? <CheckCircle size={15} /> : <Ban size={15} />}
                {selectedClient.isSuspended ? 'Réactiver' : 'Suspendre'}
              </button>
              <button
                onClick={() => setSelectedClient(null)}
                className="premium-button-secondary"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
