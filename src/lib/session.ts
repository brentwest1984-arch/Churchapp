import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function requireChurch() {
  const session = await getServerSession(authOptions);
  const churchId = session?.user?.churchId;
  if (!churchId) return null;

  const church = await prisma.church.findUnique({ where: { id: churchId } });
  return church;
}
