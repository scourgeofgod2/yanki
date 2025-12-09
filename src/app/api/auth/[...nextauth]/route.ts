import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/prisma';
import { sendWelcomeEmailOAuth } from '@/lib/email';
import bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma) as any,
  trustHost: true, // <--- KANKA BU SATIRI EKLEMEN LAZIM, EKSİK OLAN BU!
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        });

        if (!user || !user.password) {
          // Kullanıcı yok veya password null (Google OAuth kullanıcısı)
          return null;
        }

        // Email doğrulaması kontrolü
        if (!user.emailVerified) {
          throw new Error('EMAIL_NOT_VERIFIED');
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          credits: user.credits,
          plan: user.plan,
          characterLimit: user.characterLimit,
          usedCharacters: user.usedCharacters
        };
      }
    })
  ],
  session: {
    strategy: 'jwt'
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      // Google OAuth ile giriş - yeni kullanıcı kontrolü
      if (account?.provider === 'google' && user.email && user.name) {
        try {
          // Kullanıcının daha önce kayıt olup olmadığını kontrol et
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email }
          });
          
          // Yeni kullanıcıysa hoş geldin emaili gönder
          if (!existingUser) {
            await sendWelcomeEmailOAuth(user.email, user.name);
            console.log(`OAuth welcome email sent to ${user.email}`);
          }
        } catch (emailError) {
          console.warn(`Failed to send OAuth welcome email to ${user.email}:`, emailError);
          // Email gönderim hatası login'i engellemez
        }
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.credits = (user as any).credits;
        token.plan = (user as any).plan;
        token.characterLimit = (user as any).characterLimit;
        token.usedCharacters = (user as any).usedCharacters;
      }
      
      // Her JWT token yenilendiğinde kullanıcı bilgilerini veritabanından al
      if (token.id && (trigger === 'update' || !token.plan)) {
        try {
          const freshUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { credits: true, plan: true, name: true, characterLimit: true, usedCharacters: true }
          });
          
          if (freshUser) {
            token.credits = freshUser.credits;
            token.plan = freshUser.plan;
            token.name = freshUser.name;
            token.characterLimit = freshUser.characterLimit;
            token.usedCharacters = freshUser.usedCharacters;
          }
        } catch (error) {
          console.error('JWT refresh error:', error);
        }
      }
      
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.credits = token.credits as number;
        session.user.plan = token.plan as string;
        session.user.characterLimit = token.characterLimit as number;
        session.user.usedCharacters = token.usedCharacters as number;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
    signOut: '/auth/signout'
  }
});

export const { GET, POST } = handlers;