'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Bell, CreditCard, TrendingUp, CheckCircle, Clock, XCircle, Eye, Mail, Package, Loader, Users, Edit, HeadphonesIcon, MessageSquare, AlertCircle, Star, Send, User, Phone } from 'lucide-react';

// Plan name mapping
const planNames: { [key: string]: string } = {
  'baslangic': 'Başlangıç Paketi',
  'icerik': 'İçerik Üreticisi',
  'profesyonel': 'Profesyonel',
  'kurumsal': 'Kurumsal'
};

// Plan configurations with credits and limits
const planConfigs = {
  'baslangic': { credits: 10000, characterLimit: 10000, voiceCloningLimit: 1 },
  'icerik': { credits: 50000, characterLimit: 50000, voiceCloningLimit: 3 },
  'profesyonel': { credits: 100000, characterLimit: 100000, voiceCloningLimit: 5 },
  'kurumsal': { credits: 500000, characterLimit: 500000, voiceCloningLimit: 20 }
};

interface PaymentNotification {
  id: string;
  customerName: string;
  email: string;
  plan: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
  adminNotes?: string;
}

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in-progress' | 'answered' | 'resolved' | 'closed';
  userId: string;
  createdAt: string;
  updatedAt: string;
  user: {
    name: string;
    email: string;
  };
  adminNotes?: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'resolved';
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<PaymentNotification[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<PaymentNotification | null>(null);
  const [filter, setFilter] = useState('all');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'payments' | 'users' | 'support' | 'contact'>('payments');
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [supportFilter, setSupportFilter] = useState('all');
  const [adminResponse, setAdminResponse] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [selectedContact, setSelectedContact] = useState<ContactMessage | null>(null);
  const [contactFilter, setContactFilter] = useState('all');
  const [contactResponse, setContactResponse] = useState('');

  useEffect(() => {
    // Check admin authentication
    const adminSession = localStorage.getItem('admin_session');
    if (!adminSession) {
      router.push('/admin/login');
      return;
    }

    try {
      const session = JSON.parse(adminSession);
      if (session.email === '061968@yankitr.com') {
        setIsAuthenticated(true);
        if (activeTab === 'payments') {
          fetchNotifications();
        } else if (activeTab === 'users') {
          fetchUsers();
        } else if (activeTab === 'support') {
          fetchSupportTickets();
        } else if (activeTab === 'contact') {
          fetchContactMessages();
        }
      } else {
        router.push('/admin/login');
      }
    } catch {
      router.push('/admin/login');
    }
  }, [router]);

  // Reset admin response when ticket changes
  useEffect(() => {
    setAdminResponse('');
  }, [selectedTicket?.id]);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/payment-notifications', {
        headers: {
          'Authorization': 'Bearer admin-token'
        }
      });

      if (response.ok) {
        const result = await response.json();
        setNotifications(result.data || []);
      } else {
        console.error('Failed to fetch notifications');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': 'Bearer admin-token'
        }
      });

      if (response.ok) {
        const result = await response.json();
        setUsers(result.data || []);
      } else {
        console.error('Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSupportTickets = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/support', {
        headers: {
          'Authorization': 'Bearer admin-token'
        }
      });

      if (response.ok) {
        const result = await response.json();
        setSupportTickets(result.data || []);
      } else {
        console.error('Failed to fetch support tickets');
      }
    } catch (error) {
      console.error('Error fetching support tickets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchContactMessages = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/contact', {
        headers: {
          'Authorization': 'Bearer admin-token'
        }
      });

      if (response.ok) {
        const result = await response.json();
        setContactMessages(result.data || []);
      } else {
        console.error('Failed to fetch contact messages');
      }
    } catch (error) {
      console.error('Error fetching contact messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_session');
    router.push('/admin/login');
  };

  const updateNotificationStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const response = await fetch('/api/admin/payment-notifications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token'
        },
        body: JSON.stringify({ id, status })
      });

      if (response.ok) {
        // Update local state
        setNotifications(prev =>
          prev.map(notification =>
            notification.id === id
              ? { ...notification, status }
              : notification
          )
        );
        setSelectedNotification(null);
        
        // Refresh data
        await fetchNotifications();
      } else {
        alert('Durum güncellenemedi');
      }
    } catch (error) {
      console.error('Error updating notification:', error);
      alert('Bir hata oluştu');
    }
  };

  const updateUserPlan = async (userId: string, newPlan: string) => {
    try {
      const config = planConfigs[newPlan as keyof typeof planConfigs];
      if (!config) {
        alert('Geçersiz plan seçimi');
        return;
      }

      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token'
        },
        body: JSON.stringify({
          plan: newPlan,
          credits: config.credits,
          characterLimit: config.characterLimit,
          voiceCloningLimit: config.voiceCloningLimit
        })
      });

      if (response.ok) {
        // Update local user state
        setUsers(prev =>
          prev.map(user =>
            user.id === userId
              ? { ...user, plan: newPlan, credits: config.credits }
              : user
          )
        );
        
        // Update selected user if it's the same user
        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser({ ...selectedUser, plan: newPlan, credits: config.credits });
        }
        
        alert(`Plan başarıyla ${planNames[newPlan]} olarak güncellendi!`);
      } else {
        alert('Plan güncellenemedi');
      }
    } catch (error) {
      console.error('Error updating user plan:', error);
      alert('Bir hata oluştu');
    }
  };

  const updateTicketStatus = async (ticketId: string, status: SupportTicket['status'], adminResponse?: string) => {
    try {
      const response = await fetch('/api/admin/support', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token'
        },
        body: JSON.stringify({ id: ticketId, status, adminResponse })
      });

      if (response.ok) {
        // Update local state
        setSupportTickets(prev =>
          prev.map(ticket =>
            ticket.id === ticketId
              ? { ...ticket, status, adminResponse }
              : ticket
          )
        );
        setSelectedTicket(null);
        
        // Refresh data
        await fetchSupportTickets();
      } else {
        alert('Ticket durumu güncellenemedi');
      }
    } catch (error) {
      console.error('Error updating ticket:', error);
      alert('Bir hata oluştu');
    }
  };

  const sendAdminResponse = async (ticketId: string, adminResponse: string) => {
    try {
      const response = await fetch('/api/admin/support', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token'
        },
        body: JSON.stringify({ id: ticketId, adminResponse })
      });

      if (response.ok) {
        // Update local state
        setSupportTickets(prev =>
          prev.map(ticket =>
            ticket.id === ticketId
              ? { ...ticket, adminResponse }
              : ticket
          )
        );
        
        // Update selected ticket if it's the same
        if (selectedTicket && selectedTicket.id === ticketId) {
          setSelectedTicket({ ...selectedTicket, adminNotes: adminResponse });
        }
        
        setShowSuccessModal(true);
        
        // Refresh data
        await fetchSupportTickets();
      } else {
        alert('Yanıt gönderilemedi');
      }
    } catch (error) {
      console.error('Error sending response:', error);
      alert('Bir hata oluştu');
    }
  };

  const updateContactStatus = async (messageId: string, status: ContactMessage['status']) => {
    try {
      const response = await fetch('/api/contact', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token'
        },
        body: JSON.stringify({ messageId, status })
      });

      if (response.ok) {
        // Update local state
        setContactMessages(prev =>
          prev.map(message =>
            message.id === messageId
              ? { ...message, status }
              : message
          )
        );
        setSelectedContact(null);
        
        // Refresh data
        await fetchContactMessages();
      } else {
        alert('Mesaj durumu güncellenemedi');
      }
    } catch (error) {
      console.error('Error updating contact message:', error);
      alert('Bir hata oluştu');
    }
  };

  const sendContactResponse = async (messageId: string, response: string) => {
    try {
      const res = await fetch('/api/contact', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token'
        },
        body: JSON.stringify({ messageId, status: 'replied', adminNotes: response })
      });

      if (res.ok) {
        // Update local state
        setContactMessages(prev =>
          prev.map(message =>
            message.id === messageId
              ? { ...message, status: 'replied', adminNotes: response }
              : message
          )
        );
        setSelectedContact(null);
        
        // Refresh data
        await fetchContactMessages();
        alert('Yanıt gönderildi.');
      } else {
        alert('Yanıt gönderilirken bir hata oluştu.');
      }
    } catch (error) {
      console.error('Error sending contact response:', error);
      alert('Yanıt gönderilirken bir hata oluştu.');
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    return notification.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-700 bg-green-50 border-green-200';
      case 'rejected': return 'text-red-700 bg-red-50 border-red-200';
      case 'pending': return 'text-yellow-700 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const stats = {
    total: notifications.length,
    pending: notifications.filter(n => n.status === 'pending').length,
    approved: notifications.filter(n => n.status === 'approved').length,
    rejected: notifications.filter(n => n.status === 'rejected').length,
    totalRevenue: notifications
      .filter(n => n.status === 'approved')
      .reduce((sum, n) => sum + n.amount, 0)
  };

  const supportStats = {
    total: supportTickets.length,
    open: supportTickets.filter(t => t.status === 'open').length,
    inProgress: supportTickets.filter(t => t.status === 'in-progress').length,
    resolved: supportTickets.filter(t => t.status === 'resolved').length,
    closed: supportTickets.filter(t => t.status === 'closed').length,
    high: supportTickets.filter(t => t.priority === 'high' || t.priority === 'urgent').length
  };

  const contactStats = {
    total: contactMessages.length,
    new: contactMessages.filter(m => m.status === 'new').length,
    replied: contactMessages.filter(m => m.status === 'replied').length,
    resolved: contactMessages.filter(m => m.status === 'resolved').length
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Kontrol ediliyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <div className="text-white font-bold">Y</div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
              <p className="text-slate-600 text-sm">Yankı AI Yönetim Sistemi</p>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <LogOut size={18} />
            Çıkış
          </button>
        </div>
      </header>

      <div className="p-6">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Toplam Bildirim</p>
                <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              </div>
              <Bell className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Bekleyen</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Onaylanan</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Reddedilen</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Toplam Gelir</p>
                <p className="text-2xl font-bold text-green-600">₺{stats.totalRevenue.toLocaleString('tr-TR')}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl border border-slate-200 mb-8">
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => {
                setActiveTab('payments');
                fetchNotifications();
              }}
              className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'payments'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bell size={18} />
              Ödeme Bildirimleri
            </button>
            <button
              onClick={() => {
                setActiveTab('users');
                fetchUsers();
              }}
              className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'users'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users size={18} />
              Kullanıcı Yönetimi
            </button>
            <button
              onClick={() => {
                setActiveTab('support');
                fetchSupportTickets();
              }}
              className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'support'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HeadphonesIcon size={18} />
              Destek Talepleri
            </button>
            <button
              onClick={() => {
                setActiveTab('contact');
                fetchContactMessages();
              }}
              className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'contact'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Send size={18} />
              İletişim Mesajları
            </button>
          </div>
        </div>

        {activeTab === 'payments' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Payment Notifications List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-slate-200">
              
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-slate-900">Ödeme Bildirimleri</h2>
                  <div className="flex gap-2">
                    {['all', 'pending', 'approved', 'rejected'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                          filter === status
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {status === 'all' ? 'Tümü' : 
                         status === 'pending' ? 'Bekleyen' :
                         status === 'approved' ? 'Onaylı' : 'Reddedilen'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Notifications List */}
              <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader className="w-6 h-6 animate-spin text-blue-600" />
                    <span className="ml-2 text-slate-600">Yükleniyor...</span>
                  </div>
                ) : filteredNotifications.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    Henüz bildirim bulunmuyor
                  </div>
                ) : (
                  filteredNotifications.map((notification) => (
                    <div 
                      key={notification.id}
                      className="p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                      onClick={() => setSelectedNotification(notification)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{notification.customerName}</p>
                            <p className="text-sm text-slate-600">{planNames[notification.plan] || notification.plan}</p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className="font-bold text-slate-900">₺{notification.amount.toLocaleString('tr-TR')}</p>
                          <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium ${getStatusColor(notification.status)}`}>
                            {getStatusIcon(notification.status)}
                            {notification.status === 'pending' ? 'Bekliyor' :
                             notification.status === 'approved' ? 'Onaylandı' : 'Reddedildi'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Notification Detail Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              {selectedNotification ? (
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <Eye className="w-6 h-6 text-blue-600" />
                    <h3 className="text-lg font-bold text-slate-900">Bildirim Detayı</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Müşteri Adı</label>
                      <p className="text-slate-900 font-medium">{selectedNotification.customerName}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <p className="text-slate-700">{selectedNotification.email}</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Seçilen Paket</label>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-slate-400" />
                        <p className="text-slate-700">{planNames[selectedNotification.plan] || selectedNotification.plan}</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Ödeme Tutarı</label>
                      <p className="text-2xl font-bold text-green-600">₺{selectedNotification.amount.toLocaleString('tr-TR')}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Tarih</label>
                      <p className="text-slate-700">
                        {new Date(selectedNotification.createdAt).toLocaleDateString('tr-TR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Durum</label>
                      <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${getStatusColor(selectedNotification.status)}`}>
                        {getStatusIcon(selectedNotification.status)}
                        {selectedNotification.status === 'pending' ? 'Bekliyor' :
                         selectedNotification.status === 'approved' ? 'Onaylandı' : 'Reddedildi'}
                      </div>
                    </div>

                    {selectedNotification.status === 'pending' && (
                      <div className="pt-4 space-y-3">
                        <button
                          onClick={() => updateNotificationStatus(selectedNotification.id, 'approved')}
                          className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Onayla
                        </button>
                        <button
                          onClick={() => updateNotificationStatus(selectedNotification.id, 'rejected')}
                          className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Reddet
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-500 py-12">
                  <Eye className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p>Detay görüntülemek için bir bildirim seçin</p>
                </div>
              )}
            </div>
          </div>
        </div>
        )}

        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Users List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl border border-slate-200">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="text-xl font-bold text-slate-900">Kullanıcı Listesi</h2>
                </div>

                {/* Users List */}
                <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader className="w-6 h-6 animate-spin text-blue-600" />
                      <span className="ml-2 text-slate-600">Yükleniyor...</span>
                    </div>
                  ) : users.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      Henüz kullanıcı bulunmuyor
                    </div>
                  ) : (
                    users.map((user) => (
                      <div
                        key={user.id}
                        className="p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                        onClick={() => setSelectedUser(user)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <Users className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{user.name || 'Adı Belirtilmemiş'}</p>
                              <p className="text-sm text-slate-600">{user.email}</p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-bold text-slate-900 capitalize">{planNames[user.plan] || user.plan}</p>
                            <p className="text-sm text-slate-500">{user.credits} kredi</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* User Detail Panel */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                {selectedUser ? (
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <Edit className="w-6 h-6 text-green-600" />
                      <h3 className="text-lg font-bold text-slate-900">Kullanıcı Düzenle</h3>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Ad</label>
                        <p className="text-slate-900 font-medium">{selectedUser.name || 'Adı Belirtilmemiş'}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-slate-400" />
                          <p className="text-slate-700">{selectedUser.email}</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Mevcut Plan</label>
                        <p className="text-slate-700 font-medium">{planNames[selectedUser.plan] || selectedUser.plan}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Krediler</label>
                        <p className="text-2xl font-bold text-green-600">{selectedUser.credits.toLocaleString('tr-TR')}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Kayıt Tarihi</label>
                        <p className="text-slate-700">
                          {new Date(selectedUser.createdAt).toLocaleDateString('tr-TR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>

                      <div className="pt-4 space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">Hızlı Plan Değişikliği</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => updateUserPlan(selectedUser.id, 'baslangic')}
                              disabled={selectedUser.plan === 'baslangic'}
                              className={`px-3 py-2 text-xs rounded-lg transition-colors ${
                                selectedUser.plan === 'baslangic'
                                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                              }`}
                            >
                              Başlangıç
                            </button>
                            <button
                              onClick={() => updateUserPlan(selectedUser.id, 'icerik')}
                              disabled={selectedUser.plan === 'icerik'}
                              className={`px-3 py-2 text-xs rounded-lg transition-colors ${
                                selectedUser.plan === 'icerik'
                                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  : 'bg-green-100 text-green-700 hover:bg-green-200'
                              }`}
                            >
                              İçerik
                            </button>
                            <button
                              onClick={() => updateUserPlan(selectedUser.id, 'profesyonel')}
                              disabled={selectedUser.plan === 'profesyonel'}
                              className={`px-3 py-2 text-xs rounded-lg transition-colors ${
                                selectedUser.plan === 'profesyonel'
                                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                              }`}
                            >
                              Profesyonel
                            </button>
                            <button
                              onClick={() => updateUserPlan(selectedUser.id, 'kurumsal')}
                              disabled={selectedUser.plan === 'kurumsal'}
                              className={`px-3 py-2 text-xs rounded-lg transition-colors ${
                                selectedUser.plan === 'kurumsal'
                                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                  : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                              }`}
                            >
                              Kurumsal
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-slate-500 py-12">
                    <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p>Düzenlemek için bir kullanıcı seçin</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Contact Messages List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl border border-slate-200">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-900">İletişim Mesajları</h2>
                    <div className="flex gap-2">
                      {['all', 'new', 'replied', 'resolved'].map((status) => (
                        <button
                          key={status}
                          onClick={() => setContactFilter(status)}
                          className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                            contactFilter === status
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {status === 'all' ? 'Tümü' :
                           status === 'new' ? 'Yeni' :
                           status === 'replied' ? 'Yanıtlandı' : 'Çözüldü'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Contact Stats */}
                  <div className="grid grid-cols-4 gap-4 text-center">
                    <div className="bg-slate-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-slate-900">{contactStats.total}</p>
                      <p className="text-xs text-slate-600">Toplam</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-blue-600">{contactStats.new}</p>
                      <p className="text-xs text-slate-600">Yeni</p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-orange-600">{contactStats.replied}</p>
                      <p className="text-xs text-slate-600">Yanıtlandı</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-green-600">{contactStats.resolved}</p>
                      <p className="text-xs text-slate-600">Çözüldü</p>
                    </div>
                  </div>
                </div>

                {/* Contact Messages List */}
                <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader className="w-6 h-6 animate-spin text-blue-600" />
                      <span className="ml-2 text-slate-600">Yükleniyor...</span>
                    </div>
                  ) : contactMessages.filter(message => {
                    if (contactFilter === 'all') return true;
                    return message.status === contactFilter;
                  }).length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      İletişim mesajı bulunmuyor
                    </div>
                  ) : (
                    contactMessages.filter(message => {
                      if (contactFilter === 'all') return true;
                      return message.status === contactFilter;
                    }).map((message) => (
                      <div
                        key={message.id}
                        className="p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                        onClick={() => setSelectedContact(message)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              message.status === 'new'
                                ? 'bg-blue-100'
                                : message.status === 'replied'
                                  ? 'bg-orange-100'
                                  : 'bg-green-100'
                            }`}>
                              <Mail className={`w-5 h-5 ${
                                message.status === 'new'
                                  ? 'text-blue-600'
                                  : message.status === 'replied'
                                    ? 'text-orange-600'
                                    : 'text-green-600'
                              }`} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-slate-900">{message.subject}</h4>
                                {message.status === 'new' && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                )}
                              </div>
                              <p className="text-sm text-slate-600 mb-1">{message.name} • {message.email}</p>
                              <p className="text-xs text-slate-500">{message.phone || 'Telefon belirtilmedi'}</p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium ${
                              message.status === 'new' ? 'text-blue-700 bg-blue-50 border-blue-200' :
                              message.status === 'replied' ? 'text-orange-700 bg-orange-50 border-orange-200' :
                              'text-green-700 bg-green-50 border-green-200'
                            }`}>
                              {message.status === 'new' ? 'Yeni' :
                               message.status === 'replied' ? 'Yanıtlandı' : 'Çözüldü'}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(message.createdAt).toLocaleDateString('tr-TR')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Contact Message Detail Panel */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                {selectedContact ? (
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <Mail className="w-6 h-6 text-blue-600" />
                      <h3 className="text-lg font-bold text-slate-900">Mesaj Detayı</h3>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Konu</label>
                        <p className="text-slate-900 font-medium">{selectedContact.subject}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Gönderen</label>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-slate-400" />
                            <p className="text-slate-900 font-medium">{selectedContact.name}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <p className="text-slate-700">{selectedContact.email}</p>
                          </div>
                          {selectedContact.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-slate-400" />
                              <p className="text-slate-700">{selectedContact.phone}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Mesaj</label>
                        <div className="bg-slate-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                          <p className="text-slate-700 text-sm whitespace-pre-wrap">{selectedContact.message}</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Durum</label>
                        <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${
                          selectedContact.status === 'new' ? 'text-blue-700 bg-blue-50 border-blue-200' :
                          selectedContact.status === 'replied' ? 'text-orange-700 bg-orange-50 border-orange-200' :
                          'text-green-700 bg-green-50 border-green-200'
                        }`}>
                          {selectedContact.status === 'new' ? 'Yeni' :
                           selectedContact.status === 'replied' ? 'Yanıtlandı' : 'Çözüldü'}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Tarih</label>
                        <p className="text-slate-700">
                          {new Date(selectedContact.createdAt).toLocaleDateString('tr-TR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>

                      {selectedContact.adminNotes && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Admin Yanıtı</label>
                          <div className="bg-green-50 rounded-lg p-3 border border-green-200 max-h-40 overflow-y-auto">
                            <p className="text-green-800 text-sm whitespace-pre-wrap">{selectedContact.adminNotes}</p>
                          </div>
                        </div>
                      )}

                      {selectedContact.status !== 'resolved' && (
                        <div className="pt-4 space-y-3">
                          {selectedContact.status === 'new' && (
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                  Yanıt (İsteğe bağlı)
                                </label>
                                <textarea
                                  value={contactResponse}
                                  onChange={(e) => setContactResponse(e.target.value)}
                                  placeholder="Müşteriye gönderilecek yanıt..."
                                  className="w-full p-3 bg-white text-gray-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none placeholder-gray-500"
                                  rows={4}
                                />
                              </div>
                              <button
                                onClick={() => {
                                  if (contactResponse.trim()) {
                                    sendContactResponse(selectedContact.id, contactResponse.trim());
                                    setContactResponse('');
                                  } else {
                                    updateContactStatus(selectedContact.id, 'resolved');
                                  }
                                }}
                                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                              >
                                {contactResponse.trim() ? 'Yanıt Gönder' : 'Çözüldü Olarak İşaretle'}
                              </button>
                            </div>
                          )}
                          
                          {selectedContact.status === 'replied' && (
                            <button
                              onClick={() => updateContactStatus(selectedContact.id, 'resolved')}
                              className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                            >
                              Çözüldü Olarak İşaretle
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <Mail className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p>Detayları görmek için bir mesaj seçin</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Support Tickets List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl border border-slate-200">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-900">Destek Talepleri</h2>
                    <div className="flex gap-2">
                      {['all', 'open', 'in-progress', 'answered', 'resolved', 'closed'].map((status) => (
                        <button
                          key={status}
                          onClick={() => setSupportFilter(status)}
                          className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                            supportFilter === status
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {status === 'all' ? 'Tümü' :
                           status === 'open' ? 'Açık' :
                           status === 'in-progress' ? 'İnceleniyor' :
                           status === 'answered' ? 'Yanıtlandı' :
                           status === 'resolved' ? 'Çözüldü' : 'Kapalı'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Support Stats */}
                  <div className="grid grid-cols-5 gap-4 text-center">
                    <div className="bg-slate-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-slate-900">{supportStats.total}</p>
                      <p className="text-xs text-slate-600">Toplam</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-blue-600">{supportStats.open}</p>
                      <p className="text-xs text-slate-600">Açık</p>
                    </div>
                    <div className="bg-yellow-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-yellow-600">{supportStats.inProgress}</p>
                      <p className="text-xs text-slate-600">İnceleniyor</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-green-600">{supportStats.resolved}</p>
                      <p className="text-xs text-slate-600">Çözüldü</p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-3">
                      <p className="text-lg font-bold text-red-600">{supportStats.high}</p>
                      <p className="text-xs text-slate-600">Yüksek Öncelik</p>
                    </div>
                  </div>
                </div>

                {/* Support Tickets List */}
                <div className="divide-y divide-slate-200 max-h-96 overflow-y-auto">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader className="w-6 h-6 animate-spin text-blue-600" />
                      <span className="ml-2 text-slate-600">Yükleniyor...</span>
                    </div>
                  ) : supportTickets.filter(ticket => {
                    if (supportFilter === 'all') return true;
                    return ticket.status === supportFilter;
                  }).length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      Destek talebi bulunmuyor
                    </div>
                  ) : (
                    supportTickets.filter(ticket => {
                      if (supportFilter === 'all') return true;
                      return ticket.status === supportFilter;
                    }).map((ticket) => (
                      <div
                        key={ticket.id}
                        className="p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              ticket.priority === 'urgent' || ticket.priority === 'high'
                                ? 'bg-red-100'
                                : ticket.priority === 'medium'
                                  ? 'bg-yellow-100'
                                  : 'bg-blue-100'
                            }`}>
                              <MessageSquare className={`w-5 h-5 ${
                                ticket.priority === 'urgent' || ticket.priority === 'high'
                                  ? 'text-red-600'
                                  : ticket.priority === 'medium'
                                    ? 'text-yellow-600'
                                    : 'text-blue-600'
                              }`} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-slate-900">{ticket.subject}</h4>
                                {(ticket.priority === 'urgent' || ticket.priority === 'high') && (
                                  <AlertCircle className="w-4 h-4 text-red-500" />
                                )}
                              </div>
                              <p className="text-sm text-slate-600 mb-1">{ticket.user.name} • {ticket.user.email}</p>
                              <p className="text-xs text-slate-500">{ticket.category}</p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium ${
                              ticket.status === 'open' ? 'text-blue-700 bg-blue-50 border-blue-200' :
                              ticket.status === 'in-progress' ? 'text-yellow-700 bg-yellow-50 border-yellow-200' :
                              ticket.status === 'answered' ? 'text-orange-700 bg-orange-50 border-orange-200' :
                              ticket.status === 'resolved' ? 'text-green-700 bg-green-50 border-green-200' :
                              'text-gray-700 bg-gray-50 border-gray-200'
                            }`}>
                              {ticket.status === 'open' ? 'Açık' :
                               ticket.status === 'in-progress' ? 'İnceleniyor' :
                               ticket.status === 'answered' ? 'Yanıtlandı' :
                               ticket.status === 'resolved' ? 'Çözüldü' : 'Kapalı'}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(ticket.createdAt).toLocaleDateString('tr-TR')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Support Ticket Detail Panel */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                {selectedTicket ? (
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <MessageSquare className="w-6 h-6 text-blue-600" />
                      <h3 className="text-lg font-bold text-slate-900">Ticket Detayı</h3>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Konu</label>
                        <p className="text-slate-900 font-medium">{selectedTicket.subject}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Kullanıcı</label>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-slate-400" />
                          <div>
                            <p className="text-slate-900 font-medium">{selectedTicket.user.name}</p>
                            <p className="text-xs text-slate-600">{selectedTicket.user.email}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
                        <p className="text-slate-700">{selectedTicket.category}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Öncelik</label>
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium ${
                          selectedTicket.priority === 'urgent' ? 'text-red-700 bg-red-50 border-red-200' :
                          selectedTicket.priority === 'high' ? 'text-red-700 bg-red-50 border-red-200' :
                          selectedTicket.priority === 'medium' ? 'text-yellow-700 bg-yellow-50 border-yellow-200' :
                          'text-green-700 bg-green-50 border-green-200'
                        }`}>
                          <Star className="w-3 h-3" />
                          {selectedTicket.priority === 'urgent' ? 'Acil' :
                           selectedTicket.priority === 'high' ? 'Yüksek' :
                           selectedTicket.priority === 'medium' ? 'Orta' : 'Düşük'}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Mesaj</label>
                        <div className="bg-slate-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                          <p className="text-slate-700 text-sm whitespace-pre-wrap">{selectedTicket.message}</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Durum</label>
                        <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${
                          selectedTicket.status === 'open' ? 'text-blue-700 bg-blue-50 border-blue-200' :
                          selectedTicket.status === 'in-progress' ? 'text-yellow-700 bg-yellow-50 border-yellow-200' :
                          selectedTicket.status === 'answered' ? 'text-orange-700 bg-orange-50 border-orange-200' :
                          selectedTicket.status === 'resolved' ? 'text-green-700 bg-green-50 border-green-200' :
                          'text-gray-700 bg-gray-50 border-gray-200'
                        }`}>
                          {selectedTicket.status === 'open' ? 'Açık' :
                           selectedTicket.status === 'in-progress' ? 'İnceleniyor' :
                           selectedTicket.status === 'answered' ? 'Yanıtlandı' :
                           selectedTicket.status === 'resolved' ? 'Çözüldü' : 'Kapalı'}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Tarih</label>
                        <p className="text-slate-700">
                          {new Date(selectedTicket.createdAt).toLocaleDateString('tr-TR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>

                      {selectedTicket.adminNotes && (
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Admin Yanıtı</label>
                          <div className="bg-green-50 rounded-lg p-3 border border-green-200 max-h-40 overflow-y-auto">
                            <p className="text-green-800 text-sm whitespace-pre-wrap">{selectedTicket.adminNotes}</p>
                          </div>
                        </div>
                      )}

                      {selectedTicket.status !== 'closed' && (
                        <div className="pt-4 space-y-3">
                          {selectedTicket.status === 'open' && (
                            <button
                              onClick={() => updateTicketStatus(selectedTicket.id, 'in-progress')}
                              className="w-full bg-yellow-600 text-white py-2 px-4 rounded-lg hover:bg-yellow-700 transition-colors"
                            >
                              İncelemeye Al
                            </button>
                          )}
                          
                          {selectedTicket.status === 'in-progress' && (
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                  Admin Yanıtı (İsteğe bağlı)
                                </label>
                                <textarea
                                  value={adminResponse}
                                  onChange={(e) => setAdminResponse(e.target.value)}
                                  placeholder="Müşteriye iletilecek çözüm açıklaması..."
                                  className="w-full p-3 bg-white text-gray-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none placeholder-gray-500"
                                  rows={4}
                                />
                              </div>
                              <button
                                onClick={() => {
                                  if (adminResponse.trim()) {
                                    sendAdminResponse(selectedTicket.id, adminResponse.trim());
                                    setAdminResponse(''); // Reset after sending
                                  } else {
                                    alert('Lütfen bir yanıt yazın.');
                                  }
                                }}
                                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                              >
                                Yanıt Gönder
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p>Detayları görmek için bir ticket seçin</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Yanıt Gönderildi!
              </h3>
              <p className="text-slate-600 mb-4">
                Müşteri yanıtınızı alacak ve ticket durumu güncellendi.
              </p>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}