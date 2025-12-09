'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  User, Bell, Shield, CreditCard, Globe, Moon, Sun, 
  Save, AlertCircle, CheckCircle, Eye, EyeOff, Mail,
  Smartphone, Lock, Key, Trash2, Download, Upload
} from 'lucide-react';

interface UserSettings {
  notifications: {
    email: boolean;
    browser: boolean;
    marketing: boolean;
    updates: boolean;
  };
  privacy: {
    showProfile: boolean;
    showActivity: boolean;
    dataCollection: boolean;
  };
  preferences: {
    language: string;
    theme: string;
    timezone: string;
  };
}

interface UserData {
  id: string;
  name: string;
  email: string;
  plan: string;
  credits: number;
  characterLimit: number;
  usedCharacters: number;
  subscriptionStatus?: {
    isActive: boolean;
    remainingDays: number;
    expiresAt: Date | null;
    plan: string;
  };
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState('general');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [settings, setSettings] = useState<UserSettings>({
    notifications: {
      email: true,
      browser: true,
      marketing: false,
      updates: true,
    },
    privacy: {
      showProfile: true,
      showActivity: false,
      dataCollection: true,
    },
    preferences: {
      language: 'tr',
      theme: 'system',
      timezone: 'Europe/Istanbul',
    },
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const tabs = [
    { id: 'general', name: 'Genel', icon: User },
    { id: 'plans', name: 'Planlar', icon: CreditCard },
    { id: 'notifications', name: 'Bildirimler', icon: Bell },
    { id: 'privacy', name: 'Gizlilik', icon: Shield },
    { id: 'security', name: 'Güvenlik', icon: Lock },
  ];

  const saveSettings = async () => {
    setLoading(true);
    try {
      // API call simulation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage({ type: 'success', text: 'Ayarlar başarıyla kaydedildi!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Ayarlar kaydedilemedi. Lütfen tekrar deneyin.' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const updateNotification = (key: keyof UserSettings['notifications'], value: boolean) => {
    setSettings(prev => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: value }
    }));
  };

  const updatePrivacy = (key: keyof UserSettings['privacy'], value: boolean) => {
    setSettings(prev => ({
      ...prev,
      privacy: { ...prev.privacy, [key]: value }
    }));
  };

  const updatePreference = (key: keyof UserSettings['preferences'], value: string) => {
    setSettings(prev => ({
      ...prev,
      preferences: { ...prev.preferences, [key]: value }
    }));
  };

  // User data fetch
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/user');
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setUserData(result.user);
          }
        }
      } catch (error) {
        console.error('User data fetch error:', error);
      }
    };

    if (session) fetchUserData();
  }, [session]);

  // Plan hiyerarşisi
  const planHierarchy = ['free', 'baslangic', 'icerik', 'profesyonel', 'kurumsal'];
  const planNames: { [key: string]: string } = {
    'free': 'Ücretsiz',
    'baslangic': 'Başlangıç',
    'icerik': 'İçerik Üreticisi',
    'profesyonel': 'Profesyonel',
    'kurumsal': 'Kurumsal'
  };

  const planFeatures: { [key: string]: { characters: string; voices: string; features: string[] } } = {
    'free': {
      characters: '1,000',
      voices: '0',
      features: ['Temel ses sentezi', 'Sınırlı karakter']
    },
    'baslangic': {
      characters: '100,000',
      voices: '5',
      features: ['Ses klonlama', 'Premium sesler', 'E-posta desteği']
    },
    'icerik': {
      characters: '300,000',
      voices: '10',
      features: ['Gelişmiş ses sentezi', 'Öncelikli destek', 'Ticari kullanım']
    },
    'profesyonel': {
      characters: '750,000',
      voices: '20',
      features: ['API erişimi', '24/7 destek', 'Revizyon hakkı']
    },
    'kurumsal': {
      characters: '3,000,000',
      voices: '50',
      features: ['Özel entegrasyon', 'Dedicated destek', 'Custom AI training']
    }
  };

  const getCurrentPlanIndex = () => {
    return planHierarchy.findIndex(p => p === (userData?.plan || 'free'));
  };

  const getButtonText = (plan: string) => {
    const currentIndex = getCurrentPlanIndex();
    const planIndex = planHierarchy.findIndex(p => p === plan);
    
    if (planIndex === currentIndex) return 'Mevcut Plan';
    if (planIndex < currentIndex) return 'Pakete Düş';
    return 'Yükselt';
  };

  const getButtonColor = (plan: string) => {
    const currentIndex = getCurrentPlanIndex();
    const planIndex = planHierarchy.findIndex(p => p === plan);
    
    if (planIndex === currentIndex) return 'bg-gray-200 text-gray-600 cursor-not-allowed';
    if (planIndex < currentIndex) return 'bg-orange-600 hover:bg-orange-700 text-white';
    return 'bg-blue-600 hover:bg-blue-700 text-white';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ayarlar</h1>
          <p className="text-gray-600 mt-2">Hesabınızı ve tercihlerinizi yönetin</p>
        </div>
      </div>

      {/* Success/Error Message */}
      {message && (
        <div className={`p-4 rounded-lg border ${
          message.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-700' 
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            {message.text}
          </div>
        </div>
      )}

      <div className="flex gap-8">
        {/* Sidebar */}
        <div className="w-64 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.name}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="bg-white rounded-xl border border-gray-200 p-8">
            
            {/* General Settings */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Genel Ayarlar</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dil
                    </label>
                    <select
                      value={settings.preferences.language}
                      onChange={(e) => updatePreference('language', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="tr">Türkçe</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tema
                    </label>
                    <select
                      value={settings.preferences.theme}
                      onChange={(e) => updatePreference('theme', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="system">Sistem Ayarı</option>
                      <option value="light">Açık</option>
                      <option value="dark">Koyu</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Saat Dilimi
                    </label>
                    <select
                      value={settings.preferences.timezone}
                      onChange={(e) => updatePreference('timezone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Europe/Istanbul">İstanbul (GMT+3)</option>
                      <option value="Europe/London">Londra (GMT+0)</option>
                      <option value="America/New_York">New York (GMT-5)</option>
                    </select>
                  </div>
                </div>

                {/* Account Info */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">Hesap Bilgileri</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ad Soyad
                      </label>
                      <input
                        type="text"
                        defaultValue={session?.user?.name || ''}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        E-posta
                      </label>
                      <input
                        type="email"
                        defaultValue={session?.user?.email || ''}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                        disabled
                      />
                      <p className="text-xs text-gray-500 mt-1">E-posta adresi değiştirilemez</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notification Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Bildirim Tercihleri</h3>
                  <p className="text-gray-600 text-sm mb-6">Hangi bildirimleri almak istediğinizi seçin</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="font-medium text-gray-900">E-posta Bildirimleri</p>
                        <p className="text-sm text-gray-600">Önemli güncellemeler ve bilgiler</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.email}
                        onChange={(e) => updateNotification('email', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="font-medium text-gray-900">Tarayıcı Bildirimleri</p>
                        <p className="text-sm text-gray-600">Gerçek zamanlı bildirimler</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.browser}
                        onChange={(e) => updateNotification('browser', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Globe className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="font-medium text-gray-900">Pazarlama E-postaları</p>
                        <p className="text-sm text-gray-600">Yeni özellikler ve promosyonlar</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.marketing}
                        onChange={(e) => updateNotification('marketing', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Smartphone className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="font-medium text-gray-900">Ürün Güncellemeleri</p>
                        <p className="text-sm text-gray-600">Yeni sürümler ve özellikler</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications.updates}
                        onChange={(e) => updateNotification('updates', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Privacy Settings */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Gizlilik Ayarları</h3>
                  <p className="text-gray-600 text-sm mb-6">Verilerinizin nasıl kullanıldığını kontrol edin</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Profil Görünürlüğü</p>
                      <p className="text-sm text-gray-600">Profilinizin diğer kullanıcılara görünür olması</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.privacy.showProfile}
                        onChange={(e) => updatePrivacy('showProfile', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Aktivite Geçmişi</p>
                      <p className="text-sm text-gray-600">Kullanım aktivitelerinin saklanması</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.privacy.showActivity}
                        onChange={(e) => updatePrivacy('showActivity', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Veri Toplama</p>
                      <p className="text-sm text-gray-600">Hizmet geliştirme için anonim veri toplama</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.privacy.dataCollection}
                        onChange={(e) => updatePrivacy('dataCollection', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>

                {/* Data Export */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">Veri Yönetimi</h4>
                  <div className="space-y-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                      <Download className="w-4 h-4" />
                      Verilerimi İndir
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                      <Trash2 className="w-4 h-4" />
                      Hesabımı Sil
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Güvenlik Ayarları</h3>
                  <p className="text-gray-600 text-sm mb-6">Hesabınızın güvenliğini artırın</p>
                </div>

                {/* Password Change */}
                <div className="space-y-4">
                  <h4 className="text-base font-semibold text-gray-900">Şifre Değişikliği</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mevcut Şifre
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4 text-gray-400" />
                          ) : (
                            <Eye className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Yeni Şifre
                      </label>
                      <input
                        type="password"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  
                  <button className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition">
                    Şifreyi Güncelle
                  </button>
                </div>

                {/* Two Factor Auth */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">İki Faktörlü Kimlik Doğrulama</h4>
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">2FA Durumu</p>
                      <p className="text-sm text-gray-600">Ekstra güvenlik katmanı ekle</p>
                    </div>
                    <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                      Etkinleştir
                    </button>
                  </div>
                </div>

                {/* Active Sessions */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">Aktif Oturumlar</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">Bu Cihaz</p>
                        <p className="text-sm text-gray-600">Chrome • İstanbul • Şimdi aktif</p>
                      </div>
                      <span className="text-sm text-green-600 font-medium">Mevcut</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Plans Settings */}
            {activeTab === 'plans' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Plan Yönetimi</h3>
                  <p className="text-gray-600 text-sm mb-6">Planınızı görüntüleyin ve değiştirin</p>
                </div>

                {/* Current Plan */}
                {userData && (
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Mevcut Planınız</h4>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h5 className="text-xl font-bold text-blue-700">{planNames[userData.plan] || userData.plan}</h5>
                        <p className="text-sm text-gray-600 mt-1">
                          {planFeatures[userData.plan]?.characters} karakter • {planFeatures[userData.plan]?.voices} klonlanmış ses
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Kullanım</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {((userData.usedCharacters || 0) / (userData.characterLimit || 1) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    {/* Abonelik Durumu */}
                    {userData.subscriptionStatus?.isActive && (
                      <div className="border-t border-blue-200 pt-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Abonelik Durumu:</span>
                          <div className="text-right">
                            <span className={`text-sm font-semibold ${
                              userData.subscriptionStatus.remainingDays <= 3 ? 'text-red-600' :
                              userData.subscriptionStatus.remainingDays <= 7 ? 'text-orange-600' :
                              'text-green-600'
                            }`}>
                              {userData.subscriptionStatus.remainingDays} gün kaldı
                            </span>
                            {userData.subscriptionStatus.remainingDays <= 7 && (
                              <div className="text-xs text-orange-600 mt-1">
                                {userData.subscriptionStatus.remainingDays <= 3 ? 'Acilen yenileyin!' : 'Yenileme zamanı yaklaşıyor!'}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Available Plans */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {planHierarchy.map((plan) => (
                    <div key={plan} className={`border-2 rounded-xl p-6 ${userData?.plan === plan ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'}`}>
                      <div className="text-center mb-4">
                        <h4 className="text-lg font-semibold text-gray-900">{planNames[plan]}</h4>
                        <div className="mt-2">
                          <span className="text-2xl font-bold text-gray-900">
                            {plan === 'free' ? '₺0' :
                             plan === 'baslangic' ? '₺89' :
                             plan === 'icerik' ? '₺199' :
                             plan === 'profesyonel' ? '₺399' : '₺2999'}
                          </span>
                          {plan !== 'free' && <span className="text-gray-500">/ay</span>}
                        </div>
                      </div>

                      <div className="space-y-3 mb-6">
                        <div className="text-sm">
                          <span className="font-medium text-gray-900">{planFeatures[plan]?.characters}</span>
                          <span className="text-gray-600"> karakter/ay</span>
                        </div>
                        <div className="text-sm">
                          <span className="font-medium text-gray-900">{planFeatures[plan]?.voices}</span>
                          <span className="text-gray-600"> klonlanmış ses</span>
                        </div>
                        <div className="space-y-1">
                          {planFeatures[plan]?.features.map((feature, idx) => (
                            <div key={idx} className="text-sm text-gray-600 flex items-center">
                              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></span>
                              {feature}
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        disabled={userData?.plan === plan}
                        className={`w-full py-2 px-4 rounded-lg font-medium transition ${getButtonColor(plan)}`}
                      >
                        {getButtonText(plan)}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="flex justify-end pt-6 border-t border-gray-200">
              <button
                onClick={saveSettings}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {loading ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}