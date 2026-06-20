import React, { useState, useEffect } from 'react';
import { Star, EyeOff, Trash2, User, UserSquare2, MessageSquare, Loader2 } from 'lucide-react';
import { adminService } from '../services/admin.service';
import { toast } from 'react-hot-toast';

const Reviews = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const data = await adminService.getReviews();
      setReviews(data);
    } catch {
      toast.error('Erreur lors du chargement des avis');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cet avis ?')) return;
    try {
      await adminService.deleteReview(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast.success('Avis supprimé');
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleToggleVisibility = async (id: string, currentlyVisible: boolean) => {
    try {
      await adminService.toggleReviewVisibility(id);
      setReviews(prev => prev.map(r => r.id === id ? { ...r, visible: !r.visible } : r));
      toast.success(currentlyVisible ? 'Avis masqué' : 'Avis rendu visible');
    } catch {
      toast.error('Erreur lors de la mise à jour de la visibilité');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[400px]">
        <Loader2 className="animate-spin text-premium-orange" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-premium-black">Gestion des Avis</h1>
        <p className="text-premium-gray-500">Modérez les commentaires et notes de la plateforme.</p>
      </div>

      {reviews.length === 0 ? (
        <div className="premium-card p-12 text-center text-premium-gray-400">
          Aucun avis pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {reviews.map((review) => (
            <div key={review.id} className="premium-card p-6 flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                      <span className="flex items-center gap-1.5 font-bold text-premium-black">
                        <User size={14} /> {review.client?.email || '—'}
                      </span>
                      <span className="text-xs text-premium-gray-400">a évalué</span>
                      <span className="flex items-center gap-1.5 font-medium text-premium-gray-600">
                        <UserSquare2 size={14} />
                        {review.Provider ? `${review.Provider.firstName} ${review.Provider.lastName}` : '—'}
                      </span>
                    </div>
                    <div className="h-10 w-[1px] bg-premium-gray-200 hidden md:block"></div>
                    <div className="flex items-center gap-1 text-premium-orange">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          fill={i < review.rating ? 'currentColor' : 'none'}
                          className={i < review.rating ? '' : 'text-premium-gray-200'}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-premium-gray-400 font-medium">
                    {new Date(review.cree_le).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="bg-premium-gray-50 p-4 rounded-xl border border-premium-gray-100 italic text-premium-gray-700 flex gap-3">
                  <MessageSquare className="text-premium-gray-300 min-w-[20px]" size={20} />
                  <p>"{review.comment || 'Aucun commentaire'}"</p>
                </div>
              </div>
              <div className="flex md:flex-col justify-end gap-2">
                <button
                  onClick={() => handleToggleVisibility(review.id, review.visible !== false)}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-white border border-premium-gray-200 rounded-premium text-sm font-medium text-premium-gray-600 hover:bg-premium-gray-50 transition-colors"
                >
                  <EyeOff size={16} /> {review.visible === false ? 'Afficher' : 'Masquer'}
                </button>
                <button
                  onClick={() => handleDelete(review.id)}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-premium text-sm font-medium text-red-600 hover:bg-red-100 transition-colors"
                >
                  <Trash2 size={16} /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reviews;
