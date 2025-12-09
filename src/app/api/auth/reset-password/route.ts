import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { token, password, confirmPassword } = await request.json();

    if (!token || !password || !confirmPassword) {
      return NextResponse.json({ 
        error: 'Token, şifre ve şifre onayı gerekli' 
      }, { status: 400 });
    }

    // Şifre eşleşme kontrolü
    if (password !== confirmPassword) {
      return NextResponse.json({ 
        error: 'Şifreler eşleşmiyor' 
      }, { status: 400 });
    }

    // Şifre güçlülük kontrolü
    if (password.length < 8) {
      return NextResponse.json({ 
        error: 'Şifre en az 8 karakter olmalıdır' 
      }, { status: 400 });
    }

    // Şifre karmaşıklık kontrolü
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasLowerCase || !hasNumbers) {
      return NextResponse.json({ 
        error: 'Şifre en az bir küçük harf ve bir rakam içermelidir' 
      }, { status: 400 });
    }

    // Token'ı veritabanında ara
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token }
    });

    if (!resetToken) {
      return NextResponse.json({ 
        error: 'Geçersiz veya süresi dolmuş şifre sıfırlama kodu' 
      }, { status: 400 });
    }

    // Token süresi kontrolü
    if (resetToken.expires < new Date()) {
      // Süresi dolmuş token'ı sil
      await prisma.passwordResetToken.delete({
        where: { token }
      });
      
      return NextResponse.json({ 
        error: 'Şifre sıfırlama kodunun süresi dolmuş. Lütfen yeni bir kod isteyin.' 
      }, { status: 400 });
    }

    // Token zaten kullanılmış mı?
    if (resetToken.used) {
      return NextResponse.json({ 
        error: 'Bu şifre sıfırlama kodu zaten kullanılmış' 
      }, { status: 400 });
    }

    // Kullanıcıyı bul
    const user = await prisma.user.findUnique({
      where: { email: resetToken.email }
    });

    if (!user) {
      return NextResponse.json({ 
        error: 'Kullanıcı bulunamadı' 
      }, { status: 404 });
    }

    // Google OAuth kullanıcısı mı kontrol et
    if (!user.password) {
      return NextResponse.json({ 
        error: 'Bu hesap Google ile oluşturulmuş. Google hesabınızla giriş yapabilirsiniz.' 
      }, { status: 400 });
    }

    // Şifreyi hash'le
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Transaction içinde güncelleme yap
    await prisma.$transaction(async (tx) => {
      // Kullanıcının şifresini güncelle
      await tx.user.update({
        where: { email: resetToken.email },
        data: { 
          password: hashedPassword
        }
      });

      // Token'ı kullanılmış olarak işaretle
      await tx.passwordResetToken.update({
        where: { token },
        data: { used: true }
      });

      // Güvenlik için diğer tüm reset tokenlarını sil
      await tx.passwordResetToken.deleteMany({
        where: { 
          email: resetToken.email,
          id: { not: resetToken.id }
        }
      });
    });

    return NextResponse.json({
      success: true,
      message: 'Şifreniz başarıyla güncellendi! Artık yeni şifrenizle giriş yapabilirsiniz.'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({
      error: 'Şifre sıfırlama sırasında bir hata oluştu. Lütfen tekrar deneyin.'
    }, { status: 500 });
  }
}

// Token geçerliliğini kontrol eden GET endpoint'i
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json({ 
        error: 'Token eksik' 
      }, { status: 400 });
    }

    // Token'ı veritabanında ara
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token }
    });

    if (!resetToken) {
      return NextResponse.json({ 
        valid: false,
        error: 'Geçersiz şifre sıfırlama kodu' 
      });
    }

    // Token süresi kontrolü
    if (resetToken.expires < new Date()) {
      // Süresi dolmuş token'ı sil
      await prisma.passwordResetToken.delete({
        where: { token }
      });
      
      return NextResponse.json({ 
        valid: false,
        error: 'Şifre sıfırlama kodunun süresi dolmuş' 
      });
    }

    // Token zaten kullanılmış mı?
    if (resetToken.used) {
      return NextResponse.json({ 
        valid: false,
        error: 'Bu şifre sıfırlama kodu zaten kullanılmış' 
      });
    }

    return NextResponse.json({
      valid: true,
      email: resetToken.email.replace(/(.{3}).*(@.*)/, '$1***$2') // Email'i maskeleyerek göster
    });

  } catch (error) {
    console.error('Token validation error:', error);
    return NextResponse.json({
      valid: false,
      error: 'Token doğrulama hatası'
    }, { status: 500 });
  }
}