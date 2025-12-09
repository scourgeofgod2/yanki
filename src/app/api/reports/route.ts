import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const timeRange = searchParams.get('timeRange') || '30'; // days

    const userId = session.user.id;
    const days = parseInt(timeRange);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Kullanıcı verilerini al
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        credits: true,
        usedCharacters: true,
        characterLimit: true,
        plan: true,
        createdAt: true
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Kullanıcının tamamlanmış klonlanmış seslerini say
    const totalClones = await prisma.clonedVoice.count({
      where: {
        userId,
        status: 'completed'
      }
    });

    // Gerçek kullanım verileri (şimdilik basit hesaplama)
    const totalCharacters = user.usedCharacters || 0;
    const remainingCredits = user.credits || 0;
    const usedCredits = (user.characterLimit || 10000) - remainingCredits;
    
    // Tahmini ses üretim süreleri (1 dakika = ~150 karakter)
    const totalMinutes = Math.round((totalCharacters / 150) * 10) / 10;

    // Plan adları
    const planNames: { [key: string]: string } = {
      'baslangic': 'Başlangıç Paketi',
      'icerik': 'İçerik Üreticisi', 
      'profesyonel': 'Profesyonel',
      'kurumsal': 'Kurumsal'
    };

    const statsData = {
      totalGenerations: Math.max(1, Math.floor(totalCharacters / 100)), // Tahmini nesil sayısı
      totalCharacters,
      totalMinutes,
      totalClones, // Gerçek klonlanmış ses sayısı
      weeklyGrowth: 0, // Geçmiş veriler olmadığı için 0
      currentPlan: user.plan,
      currentPlanName: planNames[user.plan] || user.plan,
      usedCredits,
      remainingCredits,
      characterLimit: user.characterLimit,
      usagePercentage: Math.round((usedCredits / (user.characterLimit || 10000)) * 100),
      monthlyUsage: [
        // Gerçek veriler olmadığı için boş array
      ],
      serviceBreakdown: totalCharacters > 0 ? [
        { service: 'Ses Sentezi', usage: totalCharacters, percentage: 100 },
        { service: 'Ses Klonlama', usage: totalClones > 0 ? totalClones * 100 : 0, percentage: totalClones > 0 ? Math.round((totalClones * 100 / (totalCharacters + totalClones * 100)) * 100) : 0 },
      ].filter(item => item.usage > 0) : [],
      recentActivity: [
        // Gerçek aktivite verisi olmadığı için boş array
      ]
    };

    return NextResponse.json({
      success: true,
      data: statsData
    });

  } catch (error) {
    console.error('Reports API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}