import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCheck, MessageSquare, Mail, Smartphone, ExternalLink, RefreshCw, Send } from 'lucide-react';
import { NotificationService } from '../../services/notifications/notificationService';
import { NotificationChannel, NotificationLogItem } from '../../services/notifications/notificationTypes';

interface NotificationBellProps {
  onNavigateToNotifications?: () => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ onNavigateToNotifications }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [logs, setLogs] = useState<NotificationLogItem[]>([]);
  const [filterChannel, setFilterChannel] = useState<NotificationChannel | 'ALL'>('ALL');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const refreshLogs = () => {
    setLogs(NotificationService.getLogs());
  };

  useEffect(() => {
    refreshLogs();
    const timer = setInterval(refreshLogs, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = NotificationService.getUnreadInAppCount();

  const filteredLogs = logs.filter((item) => {
    if (filterChannel === 'ALL') return true;
    return item.channel === filterChannel;
  });

  const handleMarkAsRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    NotificationService.markAsRead(id);
    refreshLogs();
  };

  const handleMarkAllRead = () => {
    NotificationService.markAllInAppAsRead();
    refreshLogs();
  };

  const getChannelIcon = (ch: NotificationChannel) => {
    switch (ch) {
      case 'WHATSAPP':
        return <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />;
      case 'SMS':
        return <Smartphone className="w-3.5 h-3.5 text-sky-400" />;
      case 'EMAIL':
        return <Mail className="w-3.5 h-3.5 text-indigo-400" />;
      case 'IN_APP':
        return <Bell className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <Send className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const formatTimestamp = (iso: string) => {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          refreshLogs();
        }}
        className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500/50"
        title="Multi-Channel Notifications & Status Alerts"
      >
        <Bell className="w-4 h-4 text-amber-400" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col font-sans">
          {/* Header */}
          <div className="p-3 bg-slate-800/90 border-b border-slate-700/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-slate-100">Notifications & Alerts</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                  {unreadCount} unread
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-[10px] text-sky-400 hover:text-sky-300 flex items-center gap-1 hover:underline"
              >
                <CheckCheck className="w-3 h-3" /> Mark all read
              </button>
            )}
          </div>

          {/* Channel Filters */}
          <div className="px-2 py-1.5 bg-slate-950/60 border-b border-slate-800 flex items-center gap-1 overflow-x-auto text-[11px]">
            {(['ALL', 'IN_APP', 'WHATSAPP', 'SMS', 'EMAIL'] as const).map((ch) => (
              <button
                key={ch}
                onClick={() => setFilterChannel(ch)}
                className={`px-2 py-1 rounded-lg transition-colors whitespace-nowrap ${
                  filterChannel === ch
                    ? 'bg-slate-700 text-white font-semibold'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {ch === 'ALL' ? 'All' : ch === 'WHATSAPP' ? 'WhatsApp' : ch === 'IN_APP' ? 'In-App' : ch}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/80">
            {filteredLogs.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                No notifications found for this filter.
              </div>
            ) : (
              filteredLogs.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  onClick={(e) => handleMarkAsRead(item.id, e)}
                  className={`p-3 transition-colors cursor-pointer hover:bg-slate-800/60 ${
                    item.status !== 'READ' ? 'bg-slate-850/90 border-l-2 border-amber-400' : 'opacity-85'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="p-1 rounded-md bg-slate-800 border border-slate-700">
                        {getChannelIcon(item.channel)}
                      </span>
                      <span className="text-xs font-semibold text-slate-200 truncate max-w-[170px]">
                        {item.templateName}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                      {formatTimestamp(item.sentAt)}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed pl-6">
                    {item.content}
                  </div>

                  <div className="mt-1.5 pl-6 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span className="truncate max-w-[160px]">To: {item.recipientName} ({item.recipientContact})</span>
                    <span
                      className={`px-1.5 py-0.5 rounded uppercase font-bold text-[9px] ${
                        item.status === 'DELIVERED' || item.status === 'READ'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-sky-500/20 text-sky-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Navigation */}
          <div className="p-2.5 bg-slate-950 border-t border-slate-800 text-center">
            <button
              onClick={() => {
                setIsOpen(false);
                if (onNavigateToNotifications) onNavigateToNotifications();
              }}
              className="text-xs font-medium text-amber-400 hover:text-amber-300 flex items-center justify-center gap-1.5 w-full py-1 hover:underline"
            >
              <span>View Full Notification Studio Log & Templates</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
