import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendPasswordResetEmail } from '@/lib/email';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ 
        error: 'Email adresi gerekli' 
      }, { status: 400 });
    }

    // Email format kontrolü
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ 
        error: 'Geçerli bir email adresi girin' 
      }, { status: 400 });
    }

    // Kullanıcı var mı kontrol et
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      // Güvenlik için, kullanıcı bulunamasa bile başarı mesajı döndür
      return NextResponse.json({
        success: true,
        message: 'Eğer bu email adresi sistemimizde kayıtlıysa, şifre sıfırlama linki gönderilecektir.'
      });
    }

    // Google OAuth kullanıcısı mı kontrol et (password null ise)
    if (!user.password) {
      // OAuth kullanıcıları için farklı mesaj
      return NextResponse.json({
        success: true,
        message: 'Bu hesap Google ile oluşturulmuş. Google hesabınızla giriş yapabilirsiniz.',
        isOAuthUser: true
      });
    }

    // Rate limiting - Son 5 dakikada reset talebi var mı?
    const recentToken = await prisma.passwordResetToken.findFirst({
      where: {
        email,
        createdAt: {
          gte: new Date(Date.now() - 5 * 60 * 1000) // 5 dakika önce
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (recentToken) {
      return NextResponse.json({ 
        error: 'Çok sık şifre sıfırlama talebi gönderiyorsunuz. 5 dakika sonra tekrar deneyin.' 
      }, { status: 429 });
    }

    // Eski reset tokenları sil
    await prisma.passwordResetToken.deleteMany({
      where: { email }
    });

    // Yeni reset token oluştur
    const token = crypto.randomUUID();
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 saat

    await prisma.passwordResetToken.create({
      data: {
        email,
        token,
        expires
      }
    });

    // Şifre sıfırlama emaili gönder
    try {
      await sendPasswordResetEmail(email, token);
    } catch (emailError) {
      console.error('Password reset email sending error:', emailError);
      
      // Email gönderme hatası durumunda token'ı sil
      await prisma.passwordResetToken.delete({
        where: { token }
      });

      return NextResponse.json({
        error: 'Şifre sıfırlama emaili gönderilemedi. Lütfen daha sonra tekrar deneyin.'
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Şifre sıfırlama linki email adresinize gönderildi. Spam kutusunu kontrol etmeyi unutmayın!'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({
      error: 'Şifre sıfırlama talebi işlenirken hata oluştu'
    }, { status: 500 });
  }
}