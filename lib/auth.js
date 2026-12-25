// NextAuth sozlamalari: admin faqat ruxsat berilgan GitHub akkaunt(lar)i.
import GitHubProvider from 'next-auth/providers/github';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getServerSession } from 'next-auth/next';

// .env: ADMIN_GITHUB_LOGINS="KhondamirMakhmudov,boshqa-login"
const admins = () =>
  (process.env.ADMIN_GITHUB_LOGINS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

const providers = [];
if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providers.push(GitHubProvider({ clientId: process.env.GITHUB_ID, clientSecret: process.env.GITHUB_SECRET }));
}
// Faqat lokal ishlab chiqish uchun: ADMIN_DEV_PASSWORD berilsa, parol bilan kirish mumkin.
// Production'da bu o'zgaruvchini QO'YMANG.
if (process.env.ADMIN_DEV_PASSWORD && process.env.NODE_ENV !== 'production') {
  providers.push(
    CredentialsProvider({
      id: 'dev',
      name: 'Dev parol',
      credentials: { password: { label: 'Parol', type: 'password' } },
      authorize: (c) => (c?.password === process.env.ADMIN_DEV_PASSWORD ? { id: 'dev', name: 'Dev admin', login: admins()[0] || 'dev' } : null),
    })
  );
}

export const authOptions = {
  providers,
  session: { strategy: 'jwt', maxAge: 30 * 24 * 3600 },
  pages: { signIn: '/admin/login', error: '/admin/login' },
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider === 'dev') return true;
      const login = (profile?.login || '').toLowerCase();
      return admins().includes(login); // boshqa GitHub akkauntlar kira olmaydi
    },
    async jwt({ token, profile, user, account }) {
      if (account) {
        token.login = profile?.login || user?.login || '';
        token.isAdmin = account.provider === 'dev' || admins().includes(String(token.login).toLowerCase());
      }
      return token;
    },
    async session({ session, token }) {
      session.user.login = token.login;
      session.user.isAdmin = !!token.isAdmin;
      return session;
    },
  },
};

// API route'lar uchun: admin bo'lmasa 401 qaytaradi
export async function requireAdminApi(req, res) {
  const s = await getServerSession(req, res, authOptions);
  if (!s?.user?.isAdmin) {
    res.status(401).json({ error: "Ruxsat yo'q" });
    return null;
  }
  return s;
}

// Admin sahifalari uchun getServerSideProps
export async function requireAdminPage(ctx) {
  const s = await getServerSession(ctx.req, ctx.res, authOptions);
  if (!s?.user?.isAdmin) return { redirect: { destination: '/admin/login', permanent: false } };
  return { props: { session: JSON.parse(JSON.stringify(s)) } }; // undefined qiymatlarni olib tashlaydi
}
