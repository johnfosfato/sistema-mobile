import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, AlertCircle } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

interface NotificationProps {
    message: string;
    type?: NotificationType;
    onClose: () => void;
    duration?: number;
}

const Notification: React.FC<NotificationProps> = ({ message, type = 'success', onClose, duration = 3000 }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const styles = {
        success: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-500',
        error: 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/50 text-red-800 dark:text-red-500',
        warning: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/50 text-amber-800 dark:text-amber-500',
        info: 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/50 text-blue-800 dark:text-blue-500',
    };

    const icons = {
        success: <CheckCircle size={24} />,
        error: <XCircle size={24} />,
        warning: <AlertTriangle size={24} />,
        info: <AlertCircle size={24} />,
    };

    return (
        <div className={`fixed top-4 right-4 z-[9999] flex items-center gap-3 px-6 py-4 rounded-xl border backdrop-blur-md shadow-2xl animate-in slide-in-from-right-10 fade-in duration-300 ${styles[type]}`}>
            <div className="shrink-0">{icons[type]}</div>
            <p className="font-bold text-sm tracking-wide">{message}</p>
        </div>
    );
};

export default Notification;
