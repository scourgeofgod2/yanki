import type { Metadata } from "next";
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: "Geri İade Politikası | Yankı",
  description: "Yankı ses teknolojileri platformu geri iade politikası ve şartları.",
};

export default function RefundPolicyPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Geri İade Politikası
          </h1>
          <p className="text-lg text-gray-600">
            Yankı platformu geri iade şartları ve prosedürleri
          </p>
        </div>

        <div className="prose max-w-none">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-blue-900 mb-2">
              💳 İade Garantisi
            </h2>
            <p className="text-blue-800">
              Hizmetlerimizden memnun kalmazsanız, satın alma tarihinden itibaren 
              <strong> 7 gün içinde</strong> koşulsuz iade talep edebilirsiniz.
            </p>
          </div>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              İade Koşulları
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>İade talebi satın alma tarihinden itibaren 7 gün içinde yapılmalıdır</li>
              <li>Kullanılmamış kredi bakiyesi tam olarak iade edilir</li>
              <li>Kullanılan krediler için kısmi iade yapılmaz</li>
              <li>İade talebi e-posta ile yapılmalıdır</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              İade Süreci
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="text-2xl mb-2">1️⃣</div>
                <h3 className="font-semibold mb-2">İade Talebi</h3>
                <p className="text-sm text-gray-600">
                  hello@yankitr.com adresine hesap bilgileriniz ve iade sebebi ile birlikte e-posta gönderin
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="text-2xl mb-2">2️⃣</div>
                <h3 className="font-semibold mb-2">İnceleme</h3>
                <p className="text-sm text-gray-600">
                  Talebinizi 24 saat içinde inceleyip onaylayacağız
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="text-2xl mb-2">3️⃣</div>
                <h3 className="font-semibold mb-2">İade İşlemi</h3>
                <p className="text-sm text-gray-600">
                  Onaylanan iadeler 3-5 iş günü içinde hesabınıza yansır
                </p>
              </div>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              İade Edilemeyen Durumlar
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>7 günlük süre aşıldıktan sonra yapılan talepler</li>
              <li>Tamamen tüketilmiş kredi paketleri</li>
              <li>Özel indirimli kampanya paketleri (belirtildiği durumlar)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              İletişim
            </h2>
            <div className="bg-gray-50 p-6 rounded-lg">
              <p className="text-gray-700 mb-2">
                <strong>E-posta:</strong> hello@yankitr.com
              </p>
              <p className="text-gray-700 mb-2">
                <strong>Konu:</strong> "İade Talebi - [Hesap E-posta Adresiniz]"
              </p>
              <p className="text-gray-600 text-sm">
                İade taleplerini en kısa sürede değerlendirip size geri dönüş yapacağız.
              </p>
            </div>
          </section>

          <div className="text-center pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Son güncelleme: Aralık 2025
            </p>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}