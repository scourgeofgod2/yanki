import { NextRequest, NextResponse } from 'next/server';
import { sendEmail, sendWelcomeEmail, sendPasswordResetEmail, sendPaymentConfirmationEmail, sendTestEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    const { type, ...data } = await req.json();

    let result;

    switch (type) {
      case 'welcome':
        if (!data.to || !data.name) {
          return NextResponse.json({ error: 'to ve name parametreleri gerekli' }, { status: 400 });
        }
        result = await sendWelcomeEmail(data.to, data.name);
        break;

      case 'password-reset':
        if (!data.to || !data.resetToken) {
          return NextResponse.json({ error: 'to ve resetToken parametreleri gerekli' }, { status: 400 });
        }
        result = await sendPasswordResetEmail(data.to, data.resetToken);
        break;

      case 'payment-confirmation':
        if (!data.to || !data.name || !data.plan || !data.amount) {
          return NextResponse.json({ error: 'to, name, plan ve amount parametreleri gerekli' }, { status: 400 });
        }
        result = await sendPaymentConfirmationEmail(data.to, data.name, data.plan, data.amount);
        break;

      case 'test':
        if (!data.to) {
          return NextResponse.json({ error: 'to parametresi gerekli' }, { status: 400 });
        }
        result = await sendTestEmail(data.to);
        break;

      case 'custom':
        if (!data.to || !data.subject || (!data.text && !data.html)) {
          return NextResponse.json({ error: 'to, subject ve text/html parametreleri gerekli' }, { status: 400 });
        }
        result = await sendEmail({
          to: data.to,
          subject: data.subject,
          text: data.text,
          html: data.html,
          from: data.from
        });
        break;

      default:
        return NextResponse.json({ error: 'Geçersiz email tipi' }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      messageId: result.messageId,
      message: 'Email başarıyla gönderildi' 
    });

  } catch (error) {
    console.error('Email API Error:', error);
    return NextResponse.json({ 
      error: 'Email gönderimi başarısız oldu',
      details: error instanceof Error ? error.message : 'Bilinmeyen hata'
    }, { status: 500 });
  }
}

// GET endpoint for email configuration test
export async function GET() {
  try {
    // SMTP yapılandırmasını kontrol et
    const requiredEnvVars = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
    const missing = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missing.length > 0) {
      return NextResponse.json({
        configured: false,
        missing: missing,
        message: `Eksik SMTP ayarları: ${missing.join(', ')}`
      }, { status: 400 });
    }

    return NextResponse.json({
      configured: true,
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER,
      secure: process.env.SMTP_SECURE === 'true',
      message: 'SMTP yapılandırması tamamlanmış'
    });

  } catch (error) {
    console.error('SMTP Config Check Error:', error);
    return NextResponse.json({ 
      error: 'SMTP yapılandırması kontrol edilemedi',
      details: error instanceof Error ? error.message : 'Bilinmeyen hata'
    }, { status: 500 });
  }
}