import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/app/api/auth/[...nextauth]/route';
import { sendSupportTicketRepliedEmail } from '@/lib/email';

// GET: Tüm support ticketları getir (Admin için)
export async function GET(req: NextRequest) {
  try {
    console.log('Admin Support API - GET request received');
    
    // Admin authentication check
    const authHeader = req.headers.get('authorization');
    console.log('Admin Support API - Auth header:', authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('Admin Support API - Auth header missing or invalid format');
      return NextResponse.json({ success: false, error: 'Yetkisiz erişim.' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    console.log('Admin Support API - Token:', token);
    
    if (token !== 'admin-token') {
      console.log('Admin Support API - Invalid token');
      return NextResponse.json({ success: false, error: 'Geçersiz token.' }, { status: 401 });
    }
    
    console.log('Admin Support API - Auth successful');

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const priority = searchParams.get('priority');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    // Filter koşulları
    const whereCondition: any = {};

    if (status && status !== 'all') {
      whereCondition.status = status;
    }

    if (category && category !== 'all') {
      whereCondition.category = category;
    }

    if (priority && priority !== 'all') {
      whereCondition.priority = priority;
    }

    // Toplam sayı ve tickets'ları al
    const [totalCount, tickets] = await Promise.all([
      prisma.supportTicket.count({ where: whereCondition }),
      prisma.supportTicket.findMany({
        where: whereCondition,
        select: {
          id: true,
          subject: true,
          message: true,
          category: true,
          priority: true,
          status: true,
          adminNotes: true,
          adminId: true,
          createdAt: true,
          updatedAt: true,
          resolvedAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              plan: true
            }
          }
        },
        orderBy: [
          { status: 'asc' }, // Açık olanlar üstte
          { createdAt: 'desc' }
        ],
        take: limit,
        skip: offset
      })
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    console.log('Admin Support API - Returning tickets:', {
      ticketCount: tickets.length,
      totalCount,
      page,
      totalPages
    });

    return NextResponse.json({
      success: true,
      data: tickets,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit
      }
    });

  } catch (error: any) {
    console.error('Admin Support GET API Hatası:', error.message, error.stack);
    return NextResponse.json(
      { success: false, error: 'Destek talepleri alınamadı.' },
      { status: 500 }
    );
  }
}

// PUT: Ticket güncelle (Admin only - Token based auth)
export async function PUT(req: NextRequest) {
  try {
    console.log('Admin Support API - PUT request received');
    
    // Admin authentication check
    const authHeader = req.headers.get('authorization');
    console.log('Admin Support API - PUT Auth header:', authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('Admin Support API - PUT Auth header missing or invalid format');
      return NextResponse.json({ success: false, error: 'Yetkisiz erişim.' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    console.log('Admin Support API - PUT Token:', token);
    
    if (token !== 'admin-token') {
      console.log('Admin Support API - PUT Invalid token');
      return NextResponse.json({ success: false, error: 'Geçersiz token.' }, { status: 401 });
    }
    
    console.log('Admin Support API - PUT Auth successful');

    const body = await req.json();
    const { ticketId, status, adminNotes, priority } = body;

    if (!ticketId) {
      return NextResponse.json({ 
        success: false, 
        error: 'Ticket ID gerekli.' 
      }, { status: 400 });
    }

    const validStatuses = ['open', 'in_progress', 'resolved', 'closed'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ 
        success: false, 
        error: 'Geçerli bir durum seçiniz.' 
      }, { status: 400 });
    }

    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (priority && !validPriorities.includes(priority)) {
      return NextResponse.json({ 
        success: false, 
        error: 'Geçerli bir öncelik seçiniz.' 
      }, { status: 400 });
    }

    // Güncelleme verilerini hazırla
    const updateData: any = {
      updatedAt: new Date()
    };

    if (status) {
      updateData.status = status;
      
      // Eğer resolved veya closed ise resolvedAt ekle
      if (status === 'resolved' || status === 'closed') {
        updateData.resolvedAt = new Date();
      }
    }

    if (adminNotes !== undefined) {
      updateData.adminNotes = adminNotes.trim();
    }

    if (priority) {
      updateData.priority = priority;
    }

    // Ticket'ı güncelle
    const updatedTicket = await prisma.supportTicket.update({
      where: { id: ticketId },
      data: updateData,
      select: {
        id: true,
        subject: true,
        status: true,
        priority: true,
        adminNotes: true,
        resolvedAt: true,
        updatedAt: true,
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      ticket: updatedTicket,
      message: 'Destek talebi başarıyla güncellendi.'
    });

  } catch (error: any) {
    console.error('Admin Support PUT API Hatası:', error.message);
    
    if (error.code === 'P2025') {
      return NextResponse.json({ 
        success: false, 
        error: 'Destek talebi bulunamadı.' 
      }, { status: 404 });
    }

    return NextResponse.json(
      { success: false, error: 'Destek talebi güncellenemedi.' }, 
      { status: 500 }
    );
  }
}

// PATCH: Ticket güncelle (Admin only - Token based auth)
export async function PATCH(req: NextRequest) {
  try {
    console.log('Admin Support API - PATCH request received');
    
    // Admin authentication check
    const authHeader = req.headers.get('authorization');
    console.log('Admin Support API - PATCH Auth header:', authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('Admin Support API - PATCH Auth header missing or invalid format');
      return NextResponse.json({ success: false, error: 'Yetkisiz erişim.' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    console.log('Admin Support API - PATCH Token:', token);
    
    if (token !== 'admin-token') {
      console.log('Admin Support API - PATCH Invalid token');
      return NextResponse.json({ success: false, error: 'Geçersiz token.' }, { status: 401 });
    }
    
    console.log('Admin Support API - PATCH Auth successful');

    const body = await req.json();
    const { id, status, adminResponse, adminNotes, priority } = body;

    if (!id) {
      return NextResponse.json({ 
        success: false, 
        error: 'Ticket ID gerekli.' 
      }, { status: 400 });
    }

    const validStatuses = ['open', 'in-progress', 'resolved', 'closed'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ 
        success: false, 
        error: 'Geçerli bir durum seçiniz.' 
      }, { status: 400 });
    }

    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (priority && !validPriorities.includes(priority)) {
      return NextResponse.json({ 
        success: false, 
        error: 'Geçerli bir öncelik seçiniz.' 
      }, { status: 400 });
    }

    // Güncelleme verilerini hazırla
    const updateData: any = {
      updatedAt: new Date()
    };

    if (status) {
      updateData.status = status;
      
      // Eğer resolved veya closed ise resolvedAt ekle
      if (status === 'resolved' || status === 'closed') {
        updateData.resolvedAt = new Date();
      }
    }

    // adminResponse ve adminNotes parametrelerini destekle
    if (adminResponse !== undefined) {
      updateData.adminNotes = adminResponse.trim();
      // Admin yanıt gönderdiğinde status'u "answered" yap
      if (adminResponse.trim() && !status) {
        updateData.status = 'answered';
      }
    } else if (adminNotes !== undefined) {
      updateData.adminNotes = adminNotes.trim();
      // Admin yanıt gönderdiğinde status'u "answered" yap
      if (adminNotes.trim() && !status) {
        updateData.status = 'answered';
      }
    }

    if (priority) {
      updateData.priority = priority;
    }

    console.log('Admin Support API - PATCH Update data:', updateData);

    // Ticket'ı güncelle
    const updatedTicket = await prisma.supportTicket.update({
      where: { id: id },
      data: updateData,
      select: {
        id: true,
        subject: true,
        message: true,
        category: true,
        priority: true,
        status: true,
        adminNotes: true,
        resolvedAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            plan: true
          }
        }
      }
    });

    console.log('Admin Support API - PATCH Ticket updated successfully:', updatedTicket.id);

    // Admin yanıt verdiyse kullanıcıya email gönder
    if (adminResponse?.trim() || adminNotes?.trim()) {
      try {
        await sendSupportTicketRepliedEmail(
          updatedTicket.user.email,
          updatedTicket.user.name || 'Kullanıcı',
          updatedTicket.id.toString(),
          updatedTicket.subject,
          adminResponse?.trim() || adminNotes?.trim() || ''
        );
        console.log('Admin Support API - Reply email sent to user:', updatedTicket.user.email);
      } catch (emailError) {
        console.warn('Admin Support API - Failed to send reply email:', emailError);
        // Email gönderim hatası ticket güncellemesini engellemez
      }
    }

    return NextResponse.json({
      success: true,
      ticket: updatedTicket,
      message: 'Destek talebi başarıyla güncellendi ve kullanıcıya email gönderildi.'
    });

  } catch (error: any) {
    console.error('Admin Support PATCH API Hatası:', error.message, error.stack);
    
    if (error.code === 'P2025') {
      return NextResponse.json({ 
        success: false, 
        error: 'Destek talebi bulunamadı.' 
      }, { status: 404 });
    }

    return NextResponse.json(
      { success: false, error: 'Destek talebi güncellenemedi.' }, 
      { status: 500 }
    );
  }
}