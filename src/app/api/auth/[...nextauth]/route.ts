import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth';

// Mongoose (used by the credentials check) needs the Node runtime.
export const runtime = 'nodejs';

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
