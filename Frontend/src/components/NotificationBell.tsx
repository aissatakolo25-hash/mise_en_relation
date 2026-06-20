import { useState, useRef, useEffect } from 'react';
import { Bell, X, CheckCheck, ShoppingBag, CreditCard, AlertTriangle, UserCheck, Wallet, Info, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { markAllRead, markOneRead } from '../store/slices/notificationSlice';
import type { NotificationItem } from '../store/slices/notificationSlice';
import type { AppDispatch, RootState } from '../store';

function timeAgo(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1)  return "À l'instant";
    if (m < 60) return `Il y a ${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `Il y a ${h}h`;
    return `Il y a ${Math.floor(h / 24)}j`;
}

function getIcon(type: string) {
    switch (type) {
        case 'ORDER_CREATED':
        case 'ORDER_ACCEPTED':
        case 'ORDER_COMPLETED':
            return { Icon: ShoppingBag, color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400' };
        case 'PAYMENT_SUCCESS':
        case 'ESCROW_RELEASED':
            return { Icon: CreditCard, color: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400' };
        case 'PAYMENT_FAILED':
            return { Icon: CreditCard, color: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400' };
        case 'ESCROW_HELD':
            return { Icon: Wallet, color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400' };
        case 'DISPUTE_OPENED':
            return { Icon: AlertTriangle, color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400' };
        case 'DISPUTE_RESOLVED':
            return { Icon: CheckCircle2, color: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400' };
        case 'PROVIDER_REGISTERED':
            return { Icon: UserCheck, color: 'bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400' };
        default:
            return { Icon: Info, color: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400' };
    }
}

const NotifItem = ({ notif, onRead }: { notif: NotificationItem; onRead: (id: string) => void }) => {
    const { Icon, color } = getIcon(notif.type);
    return (
        <button
            onClick={() => !notif.isRead && onRead(notif.id)}
            className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                !notif.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''
            }`}
        >
            <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center mt-0.5 ${color}`}>
                <Icon size={16} />
            </div>
            <div className="flex-1 min-w-0">
                <p className={`text-sm leading-snug truncate ${!notif.isRead ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                    {notif.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                    {notif.message}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium">
                    {timeAgo(notif.created_at)}
                </p>
            </div>
            {!notif.isRead && (
                <span className="shrink-0 w-2 h-2 bg-primary-500 rounded-full mt-2" />
            )}
        </button>
    );
};

const NotificationBell = () => {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const dispatch = useDispatch<AppDispatch>();
    const { items, unreadCount } = useSelector((s: RootState) => s.notifications);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleMarkAll = () => dispatch(markAllRead());
    const handleMarkOne = (id: string) => dispatch(markOneRead(id));

    const displayCount = unreadCount > 99 ? '99+' : unreadCount;

    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen(v => !v)}
                className="relative p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                aria-label="Notifications"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 border-2 border-white dark:border-slate-900"
                    >
                        {displayCount}
                    </motion.span>
                )}
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl dark:shadow-slate-900/80 border border-slate-100 dark:border-slate-700 overflow-hidden z-50"
                    >
                        {/* En-tête */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-2">
                                <Bell size={16} className="text-primary-500" />
                                <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wide">Notifications</span>
                                {unreadCount > 0 && (
                                    <span className="text-[10px] font-black bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 px-1.5 py-0.5 rounded-full">
                                        {displayCount}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={handleMarkAll}
                                        title="Tout marquer comme lu"
                                        className="p-1.5 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                                    >
                                        <CheckCheck size={15} />
                                    </button>
                                )}
                                <button
                                    onClick={() => setOpen(false)}
                                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                                >
                                    <X size={15} />
                                </button>
                            </div>
                        </div>

                        {/* Liste */}
                        <div className="overflow-y-auto max-h-80 divide-y divide-slate-100 dark:divide-slate-800">
                            {items.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10 text-slate-400 dark:text-slate-500">
                                    <Bell size={28} className="mb-2 opacity-30" />
                                    <p className="text-xs font-bold uppercase tracking-wide">Aucune notification</p>
                                </div>
                            ) : (
                                items.slice(0, 20).map(n => (
                                    <NotifItem key={n.id} notif={n} onRead={handleMarkOne} />
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationBell;
