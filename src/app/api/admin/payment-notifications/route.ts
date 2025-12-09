import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendPaymentNotificationApprovedEmail } from '@/lib/email';

export async function GET(request: NextRequest) {
  try {
    // Admin authentication check (should be improved with proper JWT)
    const authHeader = request.headers.get('authorization');
    if (!authHeader || authHeader !== 'Bearer admin-token') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const where = status ? { status } : {};
    
    const [notifications, total] = await Promise.all([
      prisma.paymentNotification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.paymentNotification.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: notifications,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Admin payment notifications error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // Admin authentication check
    const authHeader = request.headers.get('authorization');
    if (!authHeader || authHeader !== 'Bearer admin-token') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, status, adminNotes } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID and status are required' },
        { status: 400 }
      );
    }

    const validStatuses = ['pending', 'approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const updateData: any = {
      status,
      adminNotes,
      updatedAt: new Date()
    };

    if (status === 'approved') {
      updateData.approvedAt = new Date();
    } else if (status === 'rejected') {
      updateData.rejectedAt = new Date();
    }

    const notification = await prisma.paymentNotification.update({
      where: { id },
      data: updateData
    });

    // If approved, update user's plan automatically
    if (status === 'approved') {
      try {
        // Plan configuration mapping
        const planConfigs = {
          'baslangic': {
            characterLimit: 30000,
            voiceCloningLimit: 5,
            subscriptionDuration: 30 // days
          },
          'icerik': {
            characterLimit: 100000,
            voiceCloningLimit: 10,
            subscriptionDuration: 30
          },
          'profesyonel': {
            characterLimit: 250000,
            voiceCloningLimit: 20,
            subscriptionDuration: 30
          },
          'kurumsal': {
            characterLimit: 2000000,
            voiceCloningLimit: 50,
            subscriptionDuration: 30
          }
        };

        const config = planConfigs[notification.plan as keyof typeof planConfigs];
        if (config) {
          // Calculate subscription expiry date
          const subscriptionExpires = new Date();
          subscriptionExpires.setDate(subscriptionExpires.getDate() + config.subscriptionDuration);

          // Önce kullanıcının mevcut kredilerini al
          const currentUser = await prisma.user.findFirst({
            where: { email: notification.email }
          });

          if (!currentUser) {
            console.error(`User not found: ${notification.email}`);
            return;
          }

          const currentCredits = currentUser?.credits || 0;
          const newTotalCredits = currentCredits + config.characterLimit; // Mevcut + yeni

          // Update user plan - krediler mevcut + yeni plan kredisi şeklinde
          await prisma.user.updateMany({
            where: { email: notification.email },
            data: {
              plan: notification.plan,
              characterLimit: config.characterLimit,
              voiceCloningLimit: config.voiceCloningLimit,
              subscriptionExpires,
              usedCharacters: 0, // Reset usage
              credits: newTotalCredits // Mevcut kredi + yeni plan kredisi
            }
          });

          // *** ÖNEMLİ: Subscription tablosuna kayıt ekle ***
          await prisma.subscription.create({
            data: {
              userId: currentUser.id,
              planType: notification.plan,
              characterLimit: config.characterLimit,
              voiceCloneLimit: config.voiceCloningLimit,
              isYearly: false, // Şimdilik aylık olarak varsayalım
              amount: notification.amount,
              currency: "TL",
              status: "active",
              startDate: new Date(),
              endDate: subscriptionExpires,
              cancelAtPeriodEnd: false
            }
          });

          console.log(`User plan updated for ${notification.email}: ${notification.plan} - Credits: ${currentCredits} + ${config.characterLimit} = ${newTotalCredits}`);
          console.log(`Subscription created for user ${currentUser.id}: ${notification.plan}`);
        }
      } catch (error) {
        console.error('Error updating user plan:', error);
        // Continue despite user update error
      }
    }

    // Onaylandı veya reddedildiyse kullanıcıya email gönder
    if (status === 'approved' || status === 'rejected') {
      try {
        // Önce kullanıcıyı bulalım
        const user = await prisma.user.findFirst({
          where: { email: notification.email }
        });

        if (user) {
          if (status === 'approved') {
            // Onay emaili gönder
            await sendPaymentNotificationApprovedEmail(
              notification.email,
              user.name || 'Kullanıcı',
              notification.plan,
              notification.amount
            );
            console.log(`Payment approval email sent to ${notification.email}`);
          } else if (status === 'rejected') {
            // Red için özel bir email template'i yok, genel bilgilendirme email'i gönderebiliriz
            // Şimdilik konsola log
            console.log(`Payment rejected for ${notification.email}, email notification should be implemented`);
          }
        }
      } catch (emailError) {
        console.warn('Failed to send payment notification email:', emailError);
        // Email gönderim hatası admin işlemini engellemez
      }
    }

    return NextResponse.json({
      success: true,
      data: notification
    });

  } catch (error) {
    console.error('Admin payment notification update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}