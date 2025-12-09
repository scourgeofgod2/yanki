'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  HelpCircle, Plus, MessageSquare, Clock, CheckCircle, 
  AlertCircle, Search, Filter, ChevronDown, Send,
  Paperclip, X, Eye, Calendar, User, Tag, ArrowRight
} from 'lucide-react';

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  adminNotes?: string;
}

const CATEGORIES = [
  { value: 'technical', label: 'Teknik Destek', description: 'Uygulama sorunları, hatalar' },
  { value: 'billing', label: 'Faturalama', description: 'Ödeme, abonelik soruları' },
  { value: 'general', label: 'Genel Sorular', description: 'Genel bilgi ve sorular' },
  { value: 'feature_request', label: 'Özellik Talebi', description: 'Yeni özellik önerileri' }
];

const PRIORITIES = [
  { value: 'low', label: 'Düşük', color: 'bg-gray-100 text-gray-700' },
  { value: 'medium', label: 'Orta', color: 'bg-blue-100 text-blue-700' },
  { value: 'high', label: 'Yüksek', color: 'bg-orange-100 text-orange-700' },
  { value: 'urgent', label: 'Acil', color: 'bg-red-100 text-red-700' }
];

const STATUS_CONFIG = {
  open: { label: 'Açık', color: 'bg-green-100 text-green-700', icon: MessageSquare },
  'in-progress': { label: 'İnceleniyor', color: 'bg-blue-100 text-blue-700', icon: Clock },
  in_progress: { label: 'İnceleniyor', color: 'bg-blue-100 text-blue-700', icon: Clock }, // backward compatibility
  answered: { label: 'Yanıtlandı', color: 'bg-orange-100 text-orange-700', icon: ArrowRight },
  resolved: { label: 'Çözüldü', color: 'bg-purple-100 text-purple-700', icon: CheckCircle },
  closed: { label: 'Kapatıldı', color: 'bg-gray-100 text-gray-700', icon: X }
};

export default function SupportPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<'tickets' | 'create'>('tickets');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  
  // Create ticket form states
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    category: 'general',
    priority: 'medium'
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      
      const response = await fetch('/api/support');
      
      if (response.ok) {
        const result = await response.json();
        setTickets(result.data || []);
      } else {
        console.error('Failed to fetch tickets');
        setTickets([]);
      }
    } catch (error) {
      console.error('Tickets fetch error:', error);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage(null);
    
    try {
      const response = await fetch('/api/support', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.subject,
          description: formData.message,
          category: formData.category,
          priority: formData.priority
        })
      });

      if (response.ok) {
        const result = await response.json();
        setSubmitMessage({ type: 'success', text: 'Destek talebiniz başarıyla gönderildi!' });
        setFormData({ subject: '', message: '', category: 'general', priority: 'medium' });
        setActiveTab('tickets');
        fetchTickets(); // Refresh tickets
        setTimeout(() => setSubmitMessage(null), 3000);
      } else {
        setSubmitMessage({ type: 'error', text: 'Talep gönderilemedi. Lütfen tekrar deneyin.' });
        setTimeout(() => setSubmitMessage(null), 3000);
      }
    } catch (error) {
      console.error('Submit ticket error:', error);
      setSubmitMessage({ type: 'error', text: 'Talep gönderilemedi. Lütfen tekrar deneyin.' });
      setTimeout(() => setSubmitMessage(null), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseTicket = async (ticketId: string) => {
    if (!confirm('Bu ticket\'ı kapatmak istediğinizden emin misiniz?')) {
      return;
    }

    try {
      const response = await fetch('/api/support', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ticketId: ticketId,
          status: 'closed'
        })
      });

      if (response.ok) {
        // Tickets listesini yenile
        await fetchTickets();
        alert('Ticket başarıyla kapatıldı.');
      } else {
        const error = await response.json();
        alert(error.error || 'Ticket kapatılamadı.');
      }
    } catch (error) {
      console.error('Close ticket error:', error);
      alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryLabel = (category: string) => {
    return CATEGORIES.find(cat => cat.value === category)?.label || category;
  };

  const getPriorityLabel = (priority: string) => {
    return PRIORITIES.find(p => p.value === priority)?.label || priority;
  };

  const getPriorityColor = (priority: string) => {
    return PRIORITIES.find(p => p.value === priority)?.color || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Destek Merkezi</h1>
          <p className="text-gray-600 mt-2">Sorularınız için bizimle iletişime geçin</p>
        </div>
        
        <button
          onClick={() => setActiveTab('create')}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" />
          Yeni Talep
        </button>
      </div>

      {/* Success/Error Message */}
      {submitMessage && (
        <div className={`p-4 rounded-lg border ${
          submitMessage.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-700' 
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          <div className="flex items-center gap-2">
            {submitMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            {submitMessage.text}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('tickets')}
          className={`px-6 py-2 rounded-md text-sm font-medium transition ${
            activeTab === 'tickets'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Taleplerim ({tickets.length})
        </button>
        <button
          onClick={() => setActiveTab('create')}
          className={`px-6 py-2 rounded-md text-sm font-medium transition ${
            activeTab === 'create'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Yeni Talep Oluştur
        </button>
      </div>

      {/* Content */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Taleplerde ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Tüm Durumlar</option>
                <option value="open">Açık</option>
                <option value="in_progress">İnceleniyor</option>
                <option value="resolved">Çözüldü</option>
                <option value="closed">Kapatıldı</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Tickets List */}
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-3"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3 mb-4"></div>
                    <div className="flex gap-2">
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="text-center py-12">
              <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || statusFilter !== 'all' ? 'Talep bulunamadı' : 'Henüz talep oluşturmadınız'}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Arama kriterlerinizi değiştirmeyi deneyin'
                  : 'İlk destek talebinizi oluşturmak için butona tıklayın'
                }
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <button
                  onClick={() => setActiveTab('create')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Yeni Talep Oluştur
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTickets.map((ticket) => {
                const statusConfig = STATUS_CONFIG[ticket.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.open;
                const StatusIcon = statusConfig.icon;
                
                return (
                  <div key={ticket.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:border-gray-300 transition">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {ticket.subject}
                        </h3>
                        <p className="text-gray-600 text-sm line-clamp-2">
                          {ticket.message}
                        </p>
                      </div>
                      
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="ml-4 p-2 text-gray-400 hover:text-gray-600 transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                        <StatusIcon className="w-3 h-3 inline mr-1" />
                        {statusConfig.label}
                      </span>
                      
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                        {getPriorityLabel(ticket.priority)}
                      </span>
                      
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                        {getCategoryLabel(ticket.category)}
                      </span>
                      
                      <span className="text-xs text-gray-500 ml-auto">
                        {formatDate(ticket.createdAt)}
                      </span>
                    </div>
                    
                    {ticket.adminNotes && (
                      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-900">
                          <strong>Yönetici Notu:</strong> {ticket.adminNotes}
                        </p>
                      </div>
                    )}
                    
                    {/* Ticket kapatma butonu - kapatılmamış ticketlar için */}
                    {ticket.status !== 'closed' && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <button
                          onClick={() => handleCloseTicket(ticket.id)}
                          className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Ticket'ı Kapat
                        </button>
                        <p className="text-xs text-gray-500 mt-2">
                          Sorunuz çözüldü ise ticket'ı kapatabilirsiniz.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'create' && (
        <div className="max-w-2xl">
          <div className="bg-white rounded-xl border border-gray-200 p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Yeni Destek Talebi</h2>
            
            <form onSubmit={handleSubmitTicket} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Konu *
                </label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Sorunuzun başlığını yazın"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kategori *
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {CATEGORIES.find(cat => cat.value === formData.category)?.description}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Öncelik
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mesaj *
                </label>
                <textarea
                  required
                  rows={6}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Sorunuzu detaylı olarak açıklayın..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('tickets')}
                  className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {submitting ? 'Gönderiliyor...' : 'Gönder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedTicket.subject}
                </h3>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4 mb-6">
                <div className="flex flex-wrap gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[selectedTicket.status as keyof typeof STATUS_CONFIG].color}`}>
                    {STATUS_CONFIG[selectedTicket.status as keyof typeof STATUS_CONFIG].label}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedTicket.priority)}`}>
                    {getPriorityLabel(selectedTicket.priority)}
                  </span>
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                    {getCategoryLabel(selectedTicket.category)}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600">
                  <p><strong>Oluşturulma:</strong> {formatDate(selectedTicket.createdAt)}</p>
                  <p><strong>Güncelleme:</strong> {formatDate(selectedTicket.updatedAt)}</p>
                </div>
              </div>
              
              <div className="prose prose-sm max-w-none">
                <h4 className="text-base font-semibold text-gray-900 mb-3">Mesaj</h4>
                <p className="text-gray-700 whitespace-pre-wrap">{selectedTicket.message}</p>
              </div>
              
              {selectedTicket.adminNotes && (
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="text-base font-semibold text-blue-900 mb-2">Yönetici Notu</h4>
                  <p className="text-blue-800 whitespace-pre-wrap">{selectedTicket.adminNotes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}