import { NextResponse } from 'next/server';
import { auth } from '../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// GET /api/favorites - Kullanıcının favori seslerini getir
export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ favorites });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return NextResponse.json(
      { error: 'Favoriler getirilemedi' }, 
      { status: 500 }
    );
  }
}

// POST /api/favorites - Yeni favori ses ekle
const addFavoriteSchema = z.object({
  voiceId: z.string().min(1, 'Voice ID gerekli'),
  voiceName: z.string().min(1, 'Voice name gerekli')
});

export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { voiceId, voiceName } = addFavoriteSchema.parse(body);

    // Kullanıcı bilgilerini al
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { plan: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 });
    }

    // Free kullanıcı için slot kontrolü
    if (user.plan === 'free') {
      const favoriteCount = await prisma.favorite.count({
        where: { userId: session.user.id }
      });

      if (favoriteCount >= 3) {
        return NextResponse.json({ 
          error: 'Free plan kullanıcıları en fazla 3 ses favorilere ekleyebilir',
          requiresUpgrade: true
        }, { status: 403 });
      }
    }

    // Favori ekle (duplicate control Prisma unique constraint ile yapılıyor)
    const favorite = await prisma.favorite.create({
      data: {
        userId: session.user.id,
        voiceId,
        voiceName
      }
    });

    return NextResponse.json({ 
      success: true, 
      favorite,
      message: 'Ses favorilere eklendi'
    });
    
  } catch (error: any) {
    console.error('Error adding favorite:', error);
    
    // Duplicate entry hatası
    if (error?.code === 'P2002') {
      return NextResponse.json({ 
        error: 'Bu ses zaten favorilerinizde mevcut' 
      }, { status: 409 });
    }
    
    // Validation hatası
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: 'Geçersiz veri',
        details: error.issues
      }, { status: 400 });
    }

    return NextResponse.json(
      { error: 'Favori eklenirken hata oluştu' }, 
      { status: 500 }
    );
  }
}

// DELETE /api/favorites - Favori ses sil
export async function DELETE(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const voiceId = searchParams.get('voiceId');

    if (!voiceId) {
      return NextResponse.json({ error: 'Voice ID gerekli' }, { status: 400 });
    }

    // Favoriyi sil
    const deleted = await prisma.favorite.deleteMany({
      where: { 
        userId: session.user.id,
        voiceId: voiceId
      }
    });

    if (deleted.count === 0) {
      return NextResponse.json({ 
        error: 'Favori bulunamadı veya silinmiş' 
      }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true,
      message: 'Ses favorilerden kaldırıldı'
    });
    
  } catch (error) {
    console.error('Error deleting favorite:', error);
    return NextResponse.json(
      { error: 'Favori silinirken hata oluştu' }, 
      { status: 500 }
    );
  }
}