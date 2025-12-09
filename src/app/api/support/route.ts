import { NextResponse } from 'next/server';
import { auth } from '../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

// GET: Kullanıcının support tickets'larını listele
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ success: false, error: 'Oturum gerekli.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');

    // Filter koşulları
    const whereCondition: any = {
      userId: session.user.id,
    };

    if (status && status !== 'all') {
      whereCondition.status = status;
    }

    if (category && category !== 'all') {
      whereCondition.category = category;
    }

    const tickets = await prisma.supportTicket.findMany({
      where: whereCondition,
      select: {
        id: true,
        subject: true,
        message: true,
        category: true,
        priority: true,
        status: true,
        adminNotes: true,
        createdAt: true,
        updatedAt: true,
        resolvedAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({
      success: true,
      data: tickets
    });

  } catch (error: any) {
    console.error('Support GET API Hatası:', error.message);
    return NextResponse.json(
      { success: false, error: 'Destek talepleri alınamadı.' }, 
      { status: 500 }
    );
  }
}

// POST: Yeni support ticket oluştur
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ success: false, error: 'Oturum gerekli.' }, { status: 401 });
    }

    const body = await req.json();
    console.log('POST Support - Raw body:', body);
    
    const { title, description, subject, message, category, priority } = body;
    
    // Frontend'den title/description veya subject/message gelebilir
    const finalSubject = title || subject;
    const finalMessage = description || message;
    
    console.log('POST Support - Parsed:', {
      finalSubject,
      finalMessage,
      category,
      priority,
      userId: session.user.id
    });

    // Validation
    if (!finalSubject || finalSubject.trim().length < 3) {
      console.log('Validation failed - Subject:', finalSubject);
      return NextResponse.json({
        success: false,
        error: 'Konu en az 3 karakter olmalıdır.'
      }, { status: 400 });
    }

    if (!finalMessage || finalMessage.trim().length < 5) {
      console.log('Validation failed - Message:', finalMessage);
      return NextResponse.json({
        success: false,
        error: 'Mesaj en az 5 karakter olmalıdır.'
      }, { status: 400 });
    }

    const validCategories = ['technical', 'billing', 'general', 'feature_request'];
    if (!category || !validCategories.includes(category)) {
      console.log('Validation failed - Category:', category, 'Valid:', validCategories);
      return NextResponse.json({
        success: false,
        error: `Geçerli bir kategori seçiniz. Geçerli kategoriler: ${validCategories.join(', ')}`
      }, { status: 400 });
    }

    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (!priority || !validPriorities.includes(priority)) {
      console.log('Validation failed - Priority:', priority, 'Valid:', validPriorities);
      return NextResponse.json({
        success: false,
        error: `Geçerli bir öncelik seçiniz. Geçerli öncelikler: ${validPriorities.join(', ')}`
      }, { status: 400 });
    }

    // Yeni ticket oluştur
    const newTicket = await prisma.supportTicket.create({
      data: {
        userId: session.user.id,
        subject: finalSubject.trim(),
        message: finalMessage.trim(),
        category,
        priority,
        status: 'open'
      },
      select: {
        id: true,
        subject: true,
        message: true,
        category: true,
        priority: true,
        status: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return NextResponse.json({
      success: true,
      ticket: newTicket,
      message: 'Destek talebiniz başarıyla oluşturuldu.'
    }, { status: 201 });

  } catch (error: any) {
    console.error('Support POST API Hatası:', error.message, error.stack);
    return NextResponse.json(
      { success: false, error: 'Destek talebi oluşturulamadı.' },
      { status: 500 }
    );
  }
}

// PATCH: Kullanıcı ticket'ını kapatır
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ success: false, error: 'Oturum gerekli.' }, { status: 401 });
    }

    const body = await req.json();
    const { ticketId, status } = body;

    if (!ticketId) {
      return NextResponse.json({
        success: false,
        error: 'Ticket ID gerekli.'
      }, { status: 400 });
    }

    // Sadece kullanıcının kendi ticket'ını kapatabileceğini kontrol et
    const existingTicket = await prisma.supportTicket.findFirst({
      where: {
        id: ticketId,
        userId: session.user.id
      }
    });

    if (!existingTicket) {
      return NextResponse.json({
        success: false,
        error: 'Ticket bulunamadı veya erişim yetkiniz yok.'
      }, { status: 404 });
    }

    // Kullanıcı sadece ticket'ını kapatabilir
    if (status !== 'closed') {
      return NextResponse.json({
        success: false,
        error: 'Sadece ticket\'ı kapatma işlemi yapabilirsiniz.'
      }, { status: 400 });
    }

    // Ticket'ı kapat
    const updatedTicket = await prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        status: 'closed',
        updatedAt: new Date()
      },
      select: {
        id: true,
        subject: true,
        status: true,
        updatedAt: true
      }
    });

    return NextResponse.json({
      success: true,
      ticket: updatedTicket,
      message: 'Destek talebi başarıyla kapatıldı.'
    });

  } catch (error: any) {
    console.error('Support PATCH API Hatası:', error.message);
    
    if (error.code === 'P2025') {
      return NextResponse.json({
        success: false,
        error: 'Ticket bulunamadı.'
      }, { status: 404 });
    }

    return NextResponse.json(
      { success: false, error: 'Ticket kapatılamadı.' },
      { status: 500 }
    );
  }
}