import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const USERS = [
  {
    id: "1",
    name: process.env.USER1_NAME ?? "Kai",
    email: process.env.USER1_EMAIL ?? "kai@cool.local",
    password: process.env.USER1_PASSWORD ?? "kai123",
  },
  {
    id: "2",
    name: process.env.USER2_NAME ?? "GF",
    email: process.env.USER2_EMAIL ?? "gf@cool.local",
    password: process.env.USER2_PASSWORD ?? "gf123",
  },
];

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "密碼", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = USERS.find(
          (u) =>
            u.email === credentials.email &&
            u.password === credentials.password
        );
        return user ?? null;
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.name = user.name;
      return token;
    },
    session({ session, token }) {
      if (session.user) session.user.name = token.name as string;
      return session;
    },
  },
};
