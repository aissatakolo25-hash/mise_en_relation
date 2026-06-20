import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Info, User, UserSquare2, Loader2, X, FileText, Calendar, Search } from 'lucide-react';
import { adminService } from '../services/admin.service';
import { toast } from 'react-hot-toast';

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'En attente',
  ACCEPTED: 'Accepté',
  REJECTED: 'Refusé',
};

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-orange-100 text-orange-600',
  ACCEPTED: 'bg-green-100 text-green-600',
  REJECTED: 'bg-red-100 text-red-600',
};

const StatusIcon = ({ status }: { status: string }) => {
  if (status === 'PENDING') return <Clock size={12} />;
  if (status === 'ACCEPTED') return <CheckCircle size={12} />;
  return <XCircle size={12} />;
};

const FILTERS = [
  { key: 'all', label: 'Toutes' },
  { key: 'PENDING', label: 'En attente' },
  { key: 'ACCEPTED', label: 'Acceptées' },
  { key: 'REJECTED', label: 'Refusées' },
];

const Requests = () => {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await adminService.getRequests();
      setRequests(data);
    } catch {
      toast.error('Erreur lors du chargement des demandes');
    } finally {
      setLoading(false);
    }
  };

  const filtered = requests.filter((r) => {
    const matchesStatus = filter === 'all' || r.status === filter;
    const term = searchTerm.toLowerCase();
    const matchesSearch = !term ||
      (r.client?.email || '').toLowerCase().includes(term) ||
      (r.Provider ? `${r.Provider.firstName} ${r.Provider.lastName}`.toLowerCase().includes(term) : false) ||
      (r.description || '').toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-premium-black">Gestion des Demandes</h1>
          <p className="text-premium-gray-500">Suivi en temps réel des prestations de service.</p>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-premium-gray-400" size={18} />
        <input
          type="text"
          placeholder="Rechercher par client, prestataire..."
          className="premium-input pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === f.key
                ? 'bg-premium-orange text-white shadow-lg shadow-premium-orange/20'
                : 'bg-white text-premium-gray-600 border border-premium-gray-200 hover:bg-premium-gray-50'
            }`}
          >
            {f.label}
          </button>
        ))}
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
                  <th className="px-6 py-4 font-semibold">Référence & Date</th>
                  <th className="px-6 py-4 font-semibold">Client</th>
                  <th className="px-6 py-4 font-semibold">Prestataire</th>
                  <th className="px-6 py-4 font-semibold">Description</th>
                  <th className="px-6 py-4 font-semibold">Statut</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-premium-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-premium-gray-400">Aucune demande trouvée</td>
                  </tr>
                ) : (
                  filtered.map((req) => (
                    <tr key={req.id} className="hover:bg-premium-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-premium-black">#{req.id.slice(0, 8)}</p>
                        <p className="text-xs text-premium-gray-500">{new Date(req.cree_le).toLocaleDateString('fr-FR')}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-premium-gray-400" />
                          <span className="text-sm font-medium text-premium-gray-700">
                            {req.client?.email || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <UserSquare2 size={14} className="text-premium-gray-400" />
                          <span className="text-sm font-medium text-premium-gray-700">
                            {req.Provider ? `${req.Provider.firstName} ${req.Provider.lastName}` : '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-premium-gray-600 max-w-[180px] truncate">{req.description}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${STATUS_STYLES[req.status] || 'bg-gray-100 text-gray-600'}`}>
                          <StatusIcon status={req.status} />
                          {STATUS_LABELS[req.status] || req.status}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedRequest(req)}
                          className="p-2 text-premium-gray-400 hover:text-premium-orange hover:bg-premium-gray-50 rounded-lg transition-colors"
                          title="Voir les détails"
                        >
                          <Info size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal détail demande */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={(e) => e.target === e.currentTarget && setSelectedRequest(null)}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-premium-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-premium-orange/10 flex items-center justify-center">
                  <FileText size={20} className="text-premium-orange" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-premium-black">Détails de la demande</h2>
                  <p className="text-xs text-premium-gray-500">#{selectedRequest.id.slice(0, 8)}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-2 hover:bg-premium-gray-100 rounded-lg transition-colors text-premium-gray-400"
              >
                <X size={20} />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="flex justify-center">
                <div className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold ${STATUS_STYLES[selectedRequest.status] || 'bg-gray-100 text-gray-600'}`}>
                  <StatusIcon status={selectedRequest.status} />
                  {STATUS_LABELS[selectedRequest.status] || selectedRequest.status}
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-start">
                  <span className="text-premium-gray-500 flex items-center gap-1.5"><User size={13} /> Client</span>
                  <span className="font-medium text-premium-black">{selectedRequest.client?.email || '—'}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-premium-gray-500 flex items-center gap-1.5"><UserSquare2 size={13} /> Prestataire</span>
                  <span className="font-medium text-premium-black">
                    {selectedRequest.Provider ? `${selectedRequest.Provider.firstName} ${selectedRequest.Provider.lastName}` : '—'}
                  </span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-premium-gray-500 flex items-center gap-1.5"><Calendar size={13} /> Date</span>
                  <span className="font-medium text-premium-black">
                    {new Date(selectedRequest.cree_le).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                {selectedRequest.description && (
                  <div className="pt-2 border-t border-premium-gray-100">
                    <p className="text-premium-gray-500 mb-1.5 flex items-center gap-1.5"><FileText size={13} /> Description</p>
                    <p className="text-premium-gray-700 bg-premium-gray-50 rounded-xl p-3 text-sm leading-relaxed">
                      {selectedRequest.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end px-6 py-4 border-t border-premium-gray-100 bg-premium-gray-50 rounded-b-2xl">
              <button
                onClick={() => setSelectedRequest(null)}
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

export default Requests;
