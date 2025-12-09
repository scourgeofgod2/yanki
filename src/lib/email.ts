import nodemailer from 'nodemailer';

// SMTP Transporter yapılandırması
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

// Email gönderme interface'i
export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  from?: string;
}

// Ana email gönderme fonksiyonu
export const sendEmail = async (options: EmailOptions) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: options.from || `"Yankı AI" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Email gönderimi başarısız oldu');
  }
};

// Email verification emaili gönderme (normal kayıt için)
export const sendEmailVerification = async (to: string, name: string, verificationToken: string) => {
  const verificationUrl = `${process.env.NEXTAUTH_URL}/verify-email?token=${verificationToken}`;
  const subject = '✉️ Email Adresinizi Onaylayın - Yankı AI';
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Email Adresinizi Onaylayın</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 15px 30px; background: #007bff; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✉️ Email Onayı Gerekli</h1>
          <p>Hesabınızı aktifleştirmek için email adresinizi onaylayın</p>
        </div>
        
        <div class="content">
          <p>Merhaba <strong>${name}</strong>,</p>
          
          <p>Yankı AI'ya kayıt olduğunuz için teşekkür ederiz! Hesabınızı aktifleştirmek için aşağıdaki butona tıklayarak email adresinizi onaylamanız gerekmektedir.</p>
          
          <div style="text-align: center;">
            <a href="${verificationUrl}" class="button">📧 Email Adresimi Onayla</a>
          </div>
          
          <p>Eğer buton çalışmıyorsa, aşağıdaki linki tarayıcınıza kopyalayabilirsiniz:</p>
          <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 4px; font-family: monospace;">
            ${verificationUrl}
          </p>
          
          <div class="warning">
            <strong>⚠️ Önemli:</strong> Bu link 24 saat geçerlidir. Eğer bu emaili siz almadıysanız, görmezden gelebilirsiniz.
          </div>
          
          <p><strong>📧 Spam kutusunu kontrol etmeyi unutmayın!</strong> Bazen emailler spam klasörüne düşebilir.</p>
          
          <p>Email onayladıktan sonra 500 karakter ücretsiz kredinizle hemen seslendirmeye başlayabilirsiniz!</p>
          
          <p>Yardıma ihtiyacınız varsa bizimle iletişime geçin.</p>
          
          <p>Saygılarımızla,<br><strong>Yankı AI Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Email Onayı Gerekli - Yankı AI
    
    Merhaba ${name},
    
    Yankı AI'ya kayıt olduğunuz için teşekkür ederiz! Hesabınızı aktifleştirmek için email adresinizi onaylamanız gerekmektedir.
    
    Email adresinizi onaylamak için aşağıdaki linke tıklayın:
    ${verificationUrl}
    
    Bu link 24 saat geçerlidir.
    
    Spam kutusunu kontrol etmeyi unutmayın!
    
    Yankı AI Ekibi
  `;

  return sendEmail({ to, subject, html, text });
};

// Hoşgeldin emaili gönderme (Google OAuth için - verification olmadan)
export const sendWelcomeEmailOAuth = async (to: string, name: string) => {
  const subject = '🎉 Yankı AI\'ya Hoş Geldiniz!';
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Yankı AI'ya Hoş Geldiniz</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #007bff; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .feature { background: white; padding: 20px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #007bff; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Hoş Geldiniz ${name}!</h1>
          <p>Google ile başarıyla giriş yaptınız</p>
        </div>
        
        <div class="content">
          <p>Merhaba <strong>${name}</strong>,</p>
          
          <p>Yankı AI ailesine katıldığınız için teşekkür ederiz! Google hesabınızla başarıyla giriş yaptınız ve hemen kullanmaya başlayabilirsiniz.</p>
          
          <div class="feature">
            <h3>🎤 Size Özel Başlangıç Kredisi</h3>
            <p>Hesabınızda <strong>500 karakter</strong> ücretsiz kredi bulunmaktadır. Hemen seslendirme yapmaya başlayabilirsiniz!</p>
          </div>
          
          <div style="text-align: center;">
            <a href="https://yankitr.com/dashboard" class="button">🚀 Hemen Başla</a>
          </div>
          
          <div class="feature">
            <h3>🚀 Neler Yapabilirsiniz?</h3>
            <ul>
              <li><strong>Metin Seslendirme:</strong> 20+ dilde doğal ses sentezi</li>
              <li><strong>Ses Klonlama:</strong> Kendi sesinizi klonlayın</li>
              <li><strong>Deşifre Hizmeti:</strong> Ses dosyalarını metne çevirin</li>
              <li><strong>HD Kalite:</strong> Profesyonel ses kalitesi</li>
            </ul>
          </div>
          
          <p>Herhangi bir sorunuz varsa bizimle iletişime geçmekten çekinmeyin!</p>
          
          <p>İyi çalışmalar,<br><strong>Yankı AI Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Hoş Geldiniz ${name}!
    
    Google ile başarıyla giriş yaptınız ve Yankı AI'ya katıldınız!
    
    Size Özel Başlangıç Kredisi:
    Hesabınızda 500 karakter ücretsiz kredi bulunmaktadır.
    
    Neler Yapabilirsiniz?
    - Metin Seslendirme: 20+ dilde doğal ses sentezi
    - Ses Klonlama: Kendi sesinizi klonlayın
    - Deşifre Hizmeti: Ses dosyalarını metne çevirin
    - HD Kalite: Profesyonel ses kalitesi
    
    Hemen başlamak için: https://yankitr.com/dashboard
    
    Yankı AI Ekibi
  `;

  return sendEmail({ to, subject, html, text });
};

// Hoşgeldin emaili gönderme (normal kayıt için - verification ile)
export const sendWelcomeEmail = async (to: string, name: string) => {
  const subject = '🎉 Yankı AI\'ya Hoş Geldiniz!';
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Yankı AI'ya Hoş Geldiniz</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #007bff; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .feature { background: white; padding: 20px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #007bff; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Hoş Geldiniz ${name}!</h1>
          <p>Yankı AI ailesine katıldığınız için teşekkür ederiz</p>
        </div>
        
        <div class="content">
          <p>Merhaba <strong>${name}</strong>,</p>
          
          <p>Yankı AI'ya başarıyla kayıt oldunuz! Yapay zeka destekli ses teknolojilerimizle içeriklerinizi bir üst seviyeye taşımaya hazır mısınız?</p>
          
          <div class="feature">
            <h3>🎤 Size Özel Başlangıç Kredisi</h3>
            <p>Hesabınızda <strong>500 karakter</strong> ücretsiz kredi bulunmaktadır. Hemen seslendirme yapmaya başlayabilirsiniz!</p>
          </div>
          
          <div class="feature">
            <h3>🚀 Neler Yapabilirsiniz?</h3>
            <ul>
              <li><strong>Metin Seslendirme:</strong> 20+ dilde doğal ses sentezi</li>
              <li><strong>Ses Klonlama:</strong> Kendi sesinizi klonlayın</li>
              <li><strong>Deşifre Hizmeti:</strong> Ses dosyalarını metne çevirin</li>
              <li><strong>HD Kalite:</strong> Profesyonel ses kalitesi</li>
            </ul>
          </div>
          
          <div style="text-align: center;">
            <a href="https://yankitr.com/dashboard" class="button">🎯 Panele Git ve Başla</a>
          </div>
          
          <div class="feature">
            <div class="warning">
              <strong>⚠️ Önemli:</strong> Hesabınızı kullanabilmek için önce email adresinizi onaylamanız gerekmektedir. Email kutunuzu kontrol edin ve onay linkine tıklayın.
            </div>
            
            <h3>💡 Email Onayladıktan Sonra</h3>
            <ol>
              <li>Dashboard'a giriş yapın</li>
              <li>Seslendirme aracını deneyin</li>
              <li>Farklı ses seçeneklerini keşfedin</li>
              <li>İhtiyacınıza uygun paketi seçin</li>
            </ol>
          </div>
          
          <p>Herhangi bir sorunuz varsa bizimle iletişime geçmekten çekinmeyin. Size yardımcı olmaktan mutluluk duyarız!</p>
          
          <p>Başarılarınızda,<br><strong>Yankı AI Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
          <p>İstanbul, Türkiye</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Hoş Geldiniz ${name}!
    
    Yankı AI'ya başarıyla kayıt oldunuz!
    
    Size Özel Başlangıç Kredisi:
    Hesabınızda 1,000 karakter ücretsiz kredi bulunmaktadır.
    
    Neler Yapabilirsiniz?
    - Metin Seslendirme: 20+ dilde doğal ses sentezi
    - Ses Klonlama: Kendi sesinizi klonlayın  
    - Deşifre Hizmeti: Ses dosyalarını metne çevirin
    - HD Kalite: Profesyonel ses kalitesi
    
    Hemen başlamak için: https://yankitr.com/dashboard
    
    Yankı AI Ekibi
  `;

  return sendEmail({ to, subject, html, text });
};

// Şifre sıfırlama emaili
export const sendPasswordResetEmail = async (to: string, resetToken: string) => {
  const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${resetToken}`;
  const subject = '🔒 Şifre Sıfırlama - Yankı AI';
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Şifre Sıfırlama</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #dc3545; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔒 Şifre Sıfırlama</h1>
          <p>Hesabınızın güvenliği için şifrenizi sıfırlayın</p>
        </div>
        
        <div class="content">
          <p>Merhaba,</p>
          
          <p>Yankı AI hesabınız için şifre sıfırlama talebinde bulundunuz. Eğer bu işlemi siz yapmadıysanız, bu emaili görmezden gelebilirsiniz.</p>
          
          <div class="warning">
            <strong>⚠️ Önemli:</strong> Bu link sadece 1 saat geçerlidir ve tek kullanımlıktır.
          </div>
          
          <div style="text-align: center;">
            <a href="${resetUrl}" class="button">🔑 Şifremi Sıfırla</a>
          </div>
          
          <p>Eğer buton çalışmıyorsa, aşağıdaki linki tarayıcınıza kopyalayabilirsiniz:</p>
          <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 4px; font-family: monospace;">
            ${resetUrl}
          </p>
          
          <p>Güvenliğiniz için:</p>
          <ul>
            <li>Bu linki başka kimseyle paylaşmayın</li>
            <li>Güçlü bir şifre seçin (en az 8 karakter)</li>
            <li>Şifrenizi düzenli olarak güncelleyin</li>
          </ul>
          
          <p>Sorunuz varsa bizimle iletişime geçin.</p>
          
          <p>Saygılarımızla,<br><strong>Yankı AI Güvenlik Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Şifre Sıfırlama - Yankı AI
    
    Hesabınız için şifre sıfırlama talebinde bulundunuz.
    
    Şifrenizi sıfırlamak için aşağıdaki linke tıklayın:
    ${resetUrl}
    
    Bu link 1 saat geçerlidir.
    
    Eğer bu işlemi siz yapmadıysanız, bu emaili görmezden gelebilirsiniz.
    
    Yankı AI Güvenlik Ekibi
  `;

  return sendEmail({ to, subject, html, text });
};

// Ödeme onayı emaili
export const sendPaymentConfirmationEmail = async (to: string, name: string, plan: string, amount: number) => {
  const subject = '✅ Ödemeniz Onaylandı - Yankı AI';
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Ödeme Onayı</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #28a745; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .invoice { background: white; padding: 20px; border: 2px solid #28a745; border-radius: 8px; margin: 20px 0; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Ödemeniz Onaylandı!</h1>
          <p>Premium özellikler aktif edildi</p>
        </div>
        
        <div class="content">
          <p>Sayın <strong>${name}</strong>,</p>
          
          <p>🎉 Harika haber! Ödemeniz başarıyla onaylandı ve <strong>${plan}</strong> paketiniz aktif edildi.</p>
          
          <div class="invoice">
            <h3>📋 Ödeme Detayları</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Paket:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${plan}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Tutar:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">₺${amount.toLocaleString('tr-TR')}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Durum:</strong></td>
                <td style="padding: 8px 0; text-align: right; color: #28a745;"><strong>✅ Onaylandı</strong></td>
              </tr>
            </table>
          </div>
          
          <div style="text-align: center;">
            <a href="https://yankitr.com/dashboard" class="button">🚀 Premium Özelliklerini Kullan</a>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>🎯 Şimdi Neler Yapabilirsiniz?</h3>
            <ul>
              <li>Premium ses kalitesi ile seslendirme</li>
              <li>Gelişmiş ses klonlama özellikleri</li>
              <li>Öncelikli müşteri desteği</li>
              <li>API erişimi (pakete göre)</li>
              <li>Ticari kullanım hakları</li>
            </ul>
          </div>
          
          <p>Herhangi bir sorunuz varsa, destek ekibimizle iletişime geçmekten çekinmeyin.</p>
          
          <p>Teşekkür ederiz,<br><strong>Yankı AI Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Ödemeniz Onaylandı! - Yankı AI
    
    Sayın ${name},
    
    Ödemeniz başarıyla onaylandı ve ${plan} paketiniz aktif edildi.
    
    Ödeme Detayları:
    - Paket: ${plan}
    - Tutar: ₺${amount.toLocaleString('tr-TR')}
    - Durum: Onaylandı
    
    Premium özelliklerinizi kullanmaya başlayın: https://yankitr.com/dashboard
    
    Yankı AI Ekibi
  `;

  return sendEmail({ to, subject, html, text });
};

// Destek talebi oluşturuldu emaili
export const sendSupportTicketCreatedEmail = async (to: string, name: string, ticketId: string, subject: string, category: string) => {
  const emailSubject = '🎫 Destek Talebiniz Alındı - Yankı AI';
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Destek Talebiniz Alındı</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .ticket-info { background: white; padding: 20px; border: 2px solid #007bff; border-radius: 8px; margin: 20px 0; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎫 Destek Talebiniz Alındı</h1>
          <p>En kısa sürede size dönüş yapacağız</p>
        </div>
        
        <div class="content">
          <p>Sayın <strong>${name}</strong>,</p>
          
          <p>Destek talebiniz başarıyla alındı. Uzman ekibimiz en kısa sürede konunuzu inceleyip size geri dönüş yapacaktır.</p>
          
          <div class="ticket-info">
            <h3>📋 Talep Detayları</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Talep No:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">#${ticketId}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Konu:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${subject}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Kategori:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${category}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Durum:</strong></td>
                <td style="padding: 8px 0; text-align: right; color: #ffa500;"><strong>📝 İnceleniyor</strong></td>
              </tr>
            </table>
          </div>
          
          <div style="background: #e7f3ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p><strong>⏱️ Yanıt Süresi:</strong> Genellikle 24 saat içinde size dönüş yapıyoruz. Acil durumlar için daha hızlı yanıt vermeye çalışıyoruz.</p>
          </div>
          
          <p>Bu email'e yanıt vererek ek bilgi gönderebilir veya dashboard'dan talep durumunuzu takip edebilirsiniz.</p>
          
          <p>Desteğiniz için teşekkür ederiz,<br><strong>Yankı AI Destek Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Destek Talebiniz Alındı - Yankı AI
    
    Sayın ${name},
    
    Destek talebiniz başarıyla alındı.
    
    Talep Detayları:
    - Talep No: #${ticketId}
    - Konu: ${subject}
    - Kategori: ${category}
    - Durum: İnceleniyor
    
    Genellikle 24 saat içinde size dönüş yapıyoruz.
    
    Yankı AI Destek Ekibi
  `;

  return sendEmail({ to, subject: emailSubject, html, text });
};

// Destek talebi yanıtlandı emaili
export const sendSupportTicketRepliedEmail = async (to: string, name: string, ticketId: string, subject: string, adminResponse: string) => {
  const emailSubject = '💬 Destek Talebiniz Yanıtlandı - Yankı AI';
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Destek Talebiniz Yanıtlandı</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .response { background: white; padding: 20px; border-left: 4px solid #28a745; border-radius: 8px; margin: 20px 0; }
        .button { display: inline-block; padding: 12px 30px; background: #007bff; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💬 Destek Talebiniz Yanıtlandı</h1>
          <p>Uzman ekibimizden yanıt aldınız</p>
        </div>
        
        <div class="content">
          <p>Sayın <strong>${name}</strong>,</p>
          
          <p><strong>#${ticketId}</strong> numaralı destek talebiniz "<em>${subject}</em>" başlığıyla uzman ekibimiz tarafından yanıtlandı.</p>
          
          <div class="response">
            <h3>🎯 Uzman Yanıtı:</h3>
            <p>${adminResponse}</p>
          </div>
          
          <div style="text-align: center;">
            <a href="https://yankitr.com/dashboard/support" class="button">📋 Destek Panelini Görüntüle</a>
          </div>
          
          <div style="background: #d4edda; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p><strong>💡 İpucu:</strong> Sorunuz tam olarak çözülmediyse, bu email'e yanıt vererek ek sorularınızı sorabilirsiniz.</p>
          </div>
          
          <p>Hizmetimizden memnun kaldığınızı umuyoruz. Başka bir konuda yardıma ihtiyacınız olursa her zaman buradayız!</p>
          
          <p>Saygılarımızla,<br><strong>Yankı AI Destek Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Destek Talebiniz Yanıtlandı - Yankı AI
    
    Sayın ${name},
    
    #${ticketId} numaralı destek talebiniz yanıtlandı.
    Konu: ${subject}
    
    Uzman Yanıtı:
    ${adminResponse}
    
    Destek panelini görüntülemek için: https://yankitr.com/dashboard/support
    
    Yankı AI Destek Ekibi
  `;

  return sendEmail({ to, subject: emailSubject, html, text });
};

// Ödeme bildirimi oluşturuldu emaili
export const sendPaymentNotificationCreatedEmail = async (to: string, customerName: string, plan: string, amount: number) => {
  const subject = '💳 Ödeme Bildiriminiz Alındı - Yankı AI';
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Ödeme Bildiriminiz Alındı</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ffd700 0%, #ffb347 100%); color: #333; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .payment-info { background: white; padding: 20px; border: 2px solid #ffd700; border-radius: 8px; margin: 20px 0; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💳 Ödeme Bildiriminiz Alındı</h1>
          <p>İnceleme süreci başlatıldı</p>
        </div>
        
        <div class="content">
          <p>Sayın <strong>${customerName}</strong>,</p>
          
          <p>Ödeme bildiriminiz başarıyla alındı. Uzman ekibimiz ödemenizi inceleyip en kısa sürede onaylayacaktır.</p>
          
          <div class="payment-info">
            <h3>💰 Ödeme Detayları</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Paket:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${plan}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Tutar:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">₺${amount.toLocaleString('tr-TR')}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Durum:</strong></td>
                <td style="padding: 8px 0; text-align: right; color: #ffa500;"><strong>📝 İnceleniyor</strong></td>
              </tr>
            </table>
          </div>
          
          <div style="background: #fff3cd; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p><strong>⏱️ İnceleme Süresi:</strong> Ödeme bildirimleriniz genellikle 2-24 saat içinde incelenip onaylanır. Bankalar arası işlem saatlerine bağlı olarak bu süre uzayabilir.</p>
          </div>
          
          <p>Ödemeniz onaylandığında size bilgi vereceğiz ve hesabınız yeni paketinizle aktif hale gelecektir.</p>
          
          <p>Herhangi bir sorunuz varsa bizimle iletişime geçebilirsiniz.</p>
          
          <p>Sabırlarınız için teşekkür ederiz,<br><strong>Yankı AI Ödeme Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Ödeme Bildiriminiz Alındı - Yankı AI
    
    Sayın ${customerName},
    
    Ödeme bildiriminiz başarıyla alındı.
    
    Ödeme Detayları:
    - Paket: ${plan}
    - Tutar: ₺${amount.toLocaleString('tr-TR')}
    - Durum: İnceleniyor
    
    Genellikle 2-24 saat içinde onaylanır.
    
    Yankı AI Ödeme Ekibi
  `;

  return sendEmail({ to, subject, html, text });
};

// Ödeme bildirimi onaylandı emaili (PackageInfo interface'i dahil)
interface PackageInfo {
  name: string;
  characterLimit: string;
  voiceCloneLimit: string;
  features: string[];
  validityPeriod: string;
}

export const sendPaymentNotificationApprovedEmail = async (to: string, customerName: string, plan: string, amount: number) => {
  const subject = '🎉 Ödemeniz Onaylandı - Premium Özelliklere Erişin!';
  
  const packageDetails: { [key: string]: PackageInfo } = {
    'baslangic': {
      name: 'Başlangıç Paketi',
      characterLimit: '30.000 karakter',
      voiceCloneLimit: '5 ses klonlama',
      features: ['Temel Ses Üretimi', '30K Karakter', '5 Ses Klonlama', 'Email Desteği'],
      validityPeriod: '30 gün'
    },
    'icerik': {
      name: 'İçerik Üreticisi',
      characterLimit: '100.000 karakter',
      voiceCloneLimit: '10 ses klonlama',
      features: ['Gelişmiş Ses Sentezi', '100K Karakter', '10 Ses Klonlama', 'Öncelikli Destek', 'API Erişimi'],
      validityPeriod: '30 gün'
    },
    'profesyonel': {
      name: 'Profesyonel',
      characterLimit: '250.000 karakter',
      voiceCloneLimit: '20 ses klonlama',
      features: ['Premium Sesler', '250K Karakter', '20 Ses Klonlama', 'Ticari Kullanım', '7/24 Destek'],
      validityPeriod: '30 gün'
    },
    'kurumsal': {
      name: 'Kurumsal',
      characterLimit: '2.000.000 karakter',
      voiceCloneLimit: '50 ses klonlama',
      features: ['Sınırsız Özellik', '2M Karakter', '50 Ses Klonlama', 'API Erişimi', 'Özel Destek', 'Toplu İşlemler'],
      validityPeriod: '30 gün'
    }
  };

  const packageInfo = packageDetails[plan] || packageDetails['baslangic'];
  
  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Ödemeniz Onaylandı - Premium Erişim</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .package-info { background: white; padding: 20px; border: 2px solid #28a745; border-radius: 8px; margin: 20px 0; }
        .features { background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 10px 0; }
        .button { display: inline-block; padding: 15px 30px; background: #007bff; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold; }
        .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Ödemeniz Onaylandı!</h1>
          <p>Premium özellikleriniz aktif edildi</p>
        </div>
        
        <div class="content">
          <p>Sayın <strong>${customerName}</strong>,</p>
          
          <p>Harika haber! Ödemeniz başarıyla onaylandı ve <strong>${packageInfo.name}</strong> paketiniz aktif edildi. Artık tüm premium özelliklerden yararlanabilirsiniz!</p>
          
          <div class="package-info">
            <h3>📦 Paket Bilgileri</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Paket:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${packageInfo.name}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Karakter Limiti:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${packageInfo.characterLimit}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Ses Klonlama:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${packageInfo.voiceCloneLimit}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Geçerlilik:</strong></td>
                <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${packageInfo.validityPeriod}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0;"><strong>Ödenen Tutar:</strong></td>
                <td style="padding: 8px 0; text-align: right; color: #28a745; font-weight: bold;">₺${amount.toLocaleString('tr-TR')}</td>
              </tr>
            </table>

            <div class="features">
              <h4>🚀 Paketinizde Bulunan Özellikler:</h4>
              <ul style="margin: 10px 0; padding-left: 20px;">
                ${packageInfo.features.map(feature => `<li>${feature}</li>`).join('')}
              </ul>
            </div>
          </div>
          
          <div style="text-align: center;">
            <a href="https://yankitr.com/dashboard" class="button">🚀 Premium Özelliklerimi Kullan</a>
          </div>
          
          <div style="background: #d4edda; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h4>🎯 Şimdi Neler Yapabilirsiniz?</h4>
            <ul>
              <li><strong>Arttırılmış Karakter Limiti:</strong> ${packageInfo.characterLimit} karakter ile daha uzun metinleri seslendirebilirsiniz</li>
              <li><strong>Ses Klonlama:</strong> ${packageInfo.voiceCloneLimit} ile kendi sesinizi veya istediğiniz sesi klonlayabilirsiniz</li>
              <li><strong>Premium Sesler:</strong> Daha kaliteli ve doğal ses seçeneklerine erişin</li>
              <li><strong>Öncelikli Destek:</strong> Sorularınız için hızlı yanıt alın</li>
            </ul>
          </div>
          
          <p>Herhangi bir sorunuz veya yardıma ihtiyacınız varsa, premium destek ekibimiz size yardımcı olmaktan mutluluk duyar.</p>
          
          <p>Premium deneyiminizin tadını çıkarın!</p>
          
          <p>Teşekkürler,<br><strong>Yankı AI Premium Ekibi</strong></p>
        </div>
        
        <div class="footer">
          <p>Bu email otomatik olarak gönderilmiştir.</p>
          <p>© 2025 Yankı AI. Tüm hakları saklıdır.</p>
          <p><strong>Fatura</strong> ihtiyacınız için finansal işler departanımıza ulaşabilirsiniz.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    Ödemeniz Onaylandı! - Yankı AI
    
    Sayın ${customerName},
    
    Ödemeniz başarıyla onaylandı ve ${packageInfo.name} paketiniz aktif edildi.
    
    Paket Bilgileri:
    - Paket: ${packageInfo.name}
    - Karakter Limiti: ${packageInfo.characterLimit}
    - Ses Klonlama: ${packageInfo.voiceCloneLimit}
    - Geçerlilik: ${packageInfo.validityPeriod}
    - Ödenen Tutar: ₺${amount.toLocaleString('tr-TR')}
    
    Özellikler: ${packageInfo.features.join(', ')}
    
    Premium özelliklerinizi kullanmaya başlayın: https://yankitr.com/dashboard
    
    Yankı AI Premium Ekibi
  `;

  return sendEmail({ to, subject, html, text });
};

// Test emaili gönderme
export const sendTestEmail = async (to: string) => {
  const subject = '🧪 SMTP Test - Yankı AI';
  const html = `
    <h1>✅ SMTP Testi Başarılı!</h1>
    <p>Bu email, Yankı AI SMTP yapılandırmasının doğru çalıştığını göstermektedir.</p>
    <p><strong>Test Zamanı:</strong> ${new Date().toLocaleString('tr-TR')}</p>
  `;
  const text = 'SMTP Testi Başarılı! Email sistemi çalışıyor.';

  return sendEmail({ to, subject, html, text });
};