import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendEmailVerification } from '@/lib/email';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json();

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Tüm alanlar gerekli' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Şifre en az 6 karakter olmalı' },
        { status: 400 }
      );
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Geçerli bir email adresi girin' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Bu email adresi zaten kullanılıyor' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Email verification token oluştur
    const verificationToken = randomUUID();
    const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 saat

    // Transaction ile kullanıcı ve token oluştur
    const result = await prisma.$transaction(async (tx) => {
      // Kullanıcıyı oluştur (emailVerified = null)
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          credits: 500, // Default: 500 characters for new users
          plan: 'free',
          emailVerified: null // Email doğrulaması gerekli
        },
        select: {
          id: true,
          name: true,
          email: true,
          credits: true,
          plan: true,
          createdAt: true
        }
      });

      // Email verification token oluştur
      await tx.emailVerificationToken.create({
        data: {
          email,
          token: verificationToken,
          expires: tokenExpires
        }
      });

      return user;
    });

    // Email verification gönder (non-blocking - kayıt başarısız olmasın)
    try {
      await sendEmailVerification(email, name, verificationToken);
      console.log(`Email verification sent to ${email}`);
    } catch (emailError) {
      console.warn(`Failed to send verification email to ${email}:`, emailError);
      // Email gönderiminde hata olsa bile kayıt tamamlanır
    }

    return NextResponse.json({
      success: true,
      message: 'Hesabınız başarıyla oluşturuldu! Lütfen email kutunuzu kontrol edin ve hesabınızı doğrulayın.',
      user: result,
      requiresVerification: true
    }, { status: 201 });

  } catch (error: any) {
    console.error('Register API Error:', error);
    return NextResponse.json(
      { error: 'Bir hata oluştu. Lütfen tekrar deneyin.' },
      { status: 500 }
    );
  }
}