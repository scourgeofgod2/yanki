import { NextResponse } from 'next/server';
import { auth } from '../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

// Abonelik durumu kontrol fonksiyonu
async function checkAndUpdateSubscriptionStatus(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      plan: true,
      subscriptionExpires: true,
      credits: true,
      voiceCloningLimit: true
    }
  });

  if (!user || user.plan === 'free') {
    return user; // Free plan için kontrol gerekmez
  }

  // Abonelik süresi kontrolü
  const now = new Date();
  const subscriptionExpires = user.subscriptionExpires;

  if (subscriptionExpires && now > subscriptionExpires) {
    // Abonelik süresi dolmuş - free plana düşür ve sıfırla
    console.log(`User ${userId} subscription expired, downgrading to free plan`);
    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        plan: 'free',
        credits: 500, // Free plan kredisi
        voiceCloningLimit: 0, // Free plan klonlama hakkı
        characterLimit: 500, // Free plan karakter limiti
        usedCharacters: 0, // Kullanımı sıfırla
        subscriptionExpires: null // Abonelik tarihini temizle
      }
    });

    return updatedUser;
  }

  return user;
}

// Kalan gün hesaplama fonksiyonu
function calculateRemainingDays(subscriptionExpires: Date | null): number {
  if (!subscriptionExpires) return 0;
  
  const now = new Date();
  const diffTime = subscriptionExpires.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return Math.max(0, diffDays);
}

// GET: Kullanıcı bilgilerini al
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ success: false, error: 'Oturum gerekli.' }, { status: 401 });
    }

    // Önce abonelik durumu kontrolü yap
    await checkAndUpdateSubscriptionStatus(session.user.id);

    // Güncellenmiş kullanıcı bilgilerini al
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        credits: true,
        plan: true,
        voiceCloningLimit: true,
        characterLimit: true,
        usedCharacters: true,
        subscriptionExpires: true,
        createdAt: true,
        _count: {
          select: {
            history: true
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'Kullanıcı bulunamadı.' }, { status: 404 });
    }

    // Kalan gün sayısını hesapla
    const remainingDays = calculateRemainingDays(user.subscriptionExpires);

    // Abonelik durumu
    const subscriptionStatus = {
      isActive: user.plan !== 'free',
      remainingDays: remainingDays,
      expiresAt: user.subscriptionExpires,
      plan: user.plan
    };

    return NextResponse.json({
      success: true,
      user: {
        ...user,
        totalGenerations: user._count.history,
        subscriptionStatus
      }
    });

  } catch (error: any) {
    console.error('User GET API Hatası:', error.message);
    return NextResponse.json(
      { success: false, error: 'Kullanıcı bilgileri alınamadı.' },
      { status: 500 }
    );
  }
}

// PUT: Kullanıcı bilgilerini güncelle
export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ success: false, error: 'Oturum gerekli.' }, { status: 401 });
    }

    const body = await req.json();
    const { name, plan, credits } = body;

    // Güvenlik: Sadece name güncellenmesine izin ver (plan ve credits admin işi)
    const updateData: any = {};
    if (name && typeof name === 'string') {
      updateData.name = name.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: false, error: 'Güncellenecek veri bulunamadı.' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        credits: true,
        plan: true,
        voiceCloningLimit: true,
        characterLimit: true,
        usedCharacters: true,
        createdAt: true
      }
    });

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: 'Profil başarıyla güncellendi.'
    });

  } catch (error: any) {
    console.error('User PUT API Hatası:', error.message);
    return NextResponse.json(
      { success: false, error: 'Profil güncellenemedi.' }, 
      { status: 500 }
    );
  }
}