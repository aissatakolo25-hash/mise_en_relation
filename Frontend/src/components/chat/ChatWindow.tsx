import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, X, Loader2, AlertCircle, Lock } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import api from '../../api/axios';

interface Msg {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  created_at: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  providerId: string;
  providerName: string;
  providerAvatar?: string;
}

const SOCKET_URL = (import.meta.env.VITE_API_URL as string).replace('/api', '');

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Aujourd'hui";
  if (d.toDateString() === yesterday.toDateString()) return 'Hier';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

const ChatWindow = ({ isOpen, onClose, providerId, providerName, providerAvatar }: Props) => {
  const { user, token, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [messages, setMessages]         = useState<Msg[]>([]);
  const [conversationId, setConvId]     = useState<string | null>(null);
  const [input, setInput]               = useState('');
  const [loading, setLoading]           = useState(true);
  const [sending, setSending]           = useState(false);
  const [peerTyping, setPeerTyping]     = useState(false);
  const [error, setError]               = useState('');

  const socketRef    = useRef<Socket | null>(null);
  const bottomRef    = useRef<HTMLDivElement>(null);
  const typingTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef     = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // ── Initialise la conversation + Socket.IO ────────────────────────────────
  useEffect(() => {
    if (!isOpen || !isAuthenticated || !token) return;

    let active = true;

    const init = async () => {
      setLoading(true);
      setError('');
      try {
        // Crée ou récupère la conversation REST
        const { data: conv } = await api.post('/chat/conversations', { providerId });
        if (!active) return;
        setConvId(conv.id);

        // Charge les messages existants
        const { data: msgs } = await api.get(`/chat/conversations/${conv.id}/messages`);
        if (!active) return;
        setMessages(msgs);

        // Connecte Socket.IO
        const socket = io(SOCKET_URL, {
          auth: { token },
          transports: ['websocket'],
        });
        socketRef.current = socket;

        socket.on('connect', () => {
          socket.emit('join_conversation', conv.id);
        });

        socket.on('new_message', (msg: Msg) => {
          setMessages(prev => {
            if (prev.some(m => m.id === msg.id)) return prev;
            return [...prev, msg];
          });
        });

        socket.on('user_typing', () => {
          setPeerTyping(true);
        });

        socket.on('user_stop_typing', () => {
          setPeerTyping(false);
        });

        socket.on('connect_error', () => {
          setError('Connexion temps réel indisponible — mode dégradé.');
        });

      } catch {
        if (active) setError('Impossible de charger la conversation.');
      } finally {
        if (active) setLoading(false);
      }
    };

    init();

    return () => {
      active = false;
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [isOpen, isAuthenticated, token, providerId]);

  // Auto-scroll quand les messages changent
  useEffect(() => {
    scrollToBottom();
  }, [messages, peerTyping, scrollToBottom]);

  // ── Envoi d'un message ────────────────────────────────────────────────────
  const handleSend = useCallback(async () => {
    const content = input.trim();
    if (!content || !conversationId || sending) return;

    // Annule l'indicateur de saisie avant d'envoyer
    if (typingTimer.current) clearTimeout(typingTimer.current);
    socketRef.current?.emit('stop_typing', conversationId);

    setSending(true);
    setInput('');

    try {
      if (socketRef.current?.connected) {
        // Envoi via Socket.IO (temps réel)
        socketRef.current.emit('send_message', { conversationId, content });
      } else {
        // Fallback REST si le socket est déconnecté
        const { data: msg } = await api.post(`/chat/conversations/${conversationId}/messages`, { content });
        setMessages(prev => [...prev, msg]);
      }
    } catch {
      setError('Impossible d\'envoyer le message.');
      setInput(content); // Restaure la saisie en cas d'erreur
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }, [input, conversationId, sending]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Indicateur de saisie ──────────────────────────────────────────────────
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    if (!conversationId || !socketRef.current?.connected) return;

    socketRef.current.emit('typing', conversationId);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketRef.current?.emit('stop_typing', conversationId);
    }, 1500);
  };

  if (!isOpen) return null;

  // ── Initiales pour l'avatar ───────────────────────────────────────────────
  const providerInitials = providerName
    .split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  const myInitials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : 'M';

  // ── Groupement des messages par date ─────────────────────────────────────
  type Group = { date: string; msgs: Msg[] };
  const groups: Group[] = messages.reduce<Group[]>((acc, msg) => {
    const label = formatDate(msg.created_at);
    const last  = acc[acc.length - 1];
    if (last && last.date === label) last.msgs.push(msg);
    else acc.push({ date: label, msgs: [msg] });
    return acc;
  }, []);

  return (
    <div className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 w-full sm:w-96 h-[100dvh] sm:h-[520px] bg-white sm:rounded-2xl shadow-2xl border border-slate-100 flex flex-col z-[100] overflow-hidden">

      {/* ── En-tête ── */}
      <div className="p-4 bg-primary-600 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm overflow-hidden shrink-0">
            {providerAvatar
              ? <img src={providerAvatar} alt={providerName} className="w-full h-full object-cover" />
              : providerInitials}
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">{providerName}</p>
            <p className="text-[10px] text-primary-100 flex items-center gap-1">
              {peerTyping
                ? <span className="italic animate-pulse">est en train d'écrire...</span>
                : <><span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" /> En ligne</>
              }
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* ── Corps ── */}
      <div className="flex-grow overflow-y-auto bg-slate-50 px-4 py-3 space-y-4">

        {/* Non connecté */}
        {!isAuthenticated && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center text-slate-500">
            <Lock size={32} className="text-slate-300" />
            <p className="font-bold text-slate-700">Connectez-vous pour discuter</p>
            <p className="text-xs">Vous devez être connecté pour envoyer des messages au prestataire.</p>
          </div>
        )}

        {/* Chargement */}
        {isAuthenticated && loading && (
          <div className="flex items-center justify-center h-full">
            <Loader2 size={28} className="animate-spin text-primary-500" />
          </div>
        )}

        {/* Erreur */}
        {isAuthenticated && !loading && error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-xs p-3 rounded-xl">
            <AlertCircle size={14} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Aucun message */}
        {isAuthenticated && !loading && messages.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-400 text-center">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
              <Send size={20} className="text-slate-300" />
            </div>
            <p className="text-sm font-medium text-slate-500">Commencez la conversation</p>
            <p className="text-xs">Posez vos questions à {providerName.split(' ')[0]}.</p>
          </div>
        )}

        {/* Groupes de messages par date */}
        {isAuthenticated && !loading && groups.map(group => (
          <div key={group.date}>
            <div className="flex justify-center mb-3">
              <span className="px-3 py-1 bg-slate-200 text-slate-500 text-[10px] font-bold rounded-full">
                {group.date}
              </span>
            </div>
            <div className="space-y-2">
              {group.msgs.map(msg => {
                const isMine = msg.senderId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2 items-end ${isMine ? 'flex-row-reverse' : ''}`}
                  >
                    {/* Avatar */}
                    <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold overflow-hidden ${
                      isMine ? 'bg-primary-600 text-white' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {isMine
                        ? (user?.avatar
                          ? <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                          : myInitials)
                        : (providerAvatar
                          ? <img src={providerAvatar} alt="" className="w-full h-full object-cover" />
                          : providerInitials)
                      }
                    </div>
                    {/* Bulle */}
                    <div className={`max-w-[72%] group`}>
                      <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed break-words ${
                        isMine
                          ? 'bg-primary-600 text-white rounded-tr-none'
                          : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none shadow-sm'
                      }`}>
                        {msg.content}
                      </div>
                      <p className={`text-[10px] text-slate-400 mt-0.5 ${isMine ? 'text-right' : ''}`}>
                        {formatTime(msg.created_at)}
                        {isMine && msg.isRead && <span className="ml-1 text-primary-400">✓✓</span>}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Indicateur de saisie de l'autre */}
        {peerTyping && (
          <div className="flex gap-2 items-end">
            <div className="w-7 h-7 rounded-full shrink-0 bg-slate-200 text-slate-500 flex items-center justify-center text-[10px] font-bold overflow-hidden">
              {providerAvatar
                ? <img src={providerAvatar} alt="" className="w-full h-full object-cover" />
                : providerInitials}
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
              <div className="flex gap-1 items-center">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Barre de saisie ── */}
      {isAuthenticated && (
        <div className="p-3 bg-white border-t border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Écrivez votre message..."
              disabled={!conversationId || loading}
              className="flex-1 pl-4 pr-3 py-2.5 bg-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500/20 disabled:opacity-50 transition-all"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || !conversationId || sending}
              className="w-9 h-9 bg-primary-600 text-white rounded-xl flex items-center justify-center hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-primary-500/20 shrink-0"
            >
              {sending
                ? <Loader2 size={15} className="animate-spin" />
                : <Send size={15} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWindow;
