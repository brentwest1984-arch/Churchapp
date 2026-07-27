import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user?: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
      churchId?: string;
    };
  }

  interface User {
    churchId: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    churchId?: string;
  }
}
