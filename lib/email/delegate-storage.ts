import type { Prisma } from "@prisma/client";
import { EmailDelegatePermission } from "@prisma/client";
import { prismadb } from "@/lib/prisma";

/** Prisma select fragment — mailbox delegates live in `EmailAccountDelegate`, not a scalar array. */
export const emailAccountDelegatesSelect = {
  delegates: { select: { userId: true, permission: true } },
} as const;

export type AccountWithDelegates = {
  delegates?: { userId: string; permission?: EmailDelegatePermission }[];
};

export function delegateUserIdsFromAccount(account: AccountWithDelegates | null | undefined): string[] {
  return account?.delegates?.map((d) => d.userId) ?? [];
}

export function delegatedToUserWhere(userId: string): Prisma.EmailAccountWhereInput {
  return { delegates: { some: { userId } } };
}

export function ownerOrDelegateWhere(userId: string): Prisma.EmailAccountWhereInput {
  return {
    OR: [{ userId }, delegatedToUserWhere(userId)],
  };
}

export async function getDelegateUserIdsForAccount(accountId: string): Promise<string[]> {
  const rows = await prismadb.emailAccountDelegate.findMany({
    where: { emailAccountId: accountId },
    select: { userId: true },
  });
  return rows.map((r) => r.userId);
}

export async function replaceEmailAccountDelegates(
  accountId: string,
  userIds: string[],
  permission: EmailDelegatePermission = EmailDelegatePermission.SEND_AS
): Promise<void> {
  const unique = Array.from(new Set(userIds.map((id) => id.trim()).filter(Boolean)));
  await prismadb.$transaction(async (tx) => {
    await tx.emailAccountDelegate.deleteMany({
      where: { emailAccountId: accountId, userId: { notIn: unique } },
    });
    for (const userId of unique) {
      await tx.emailAccountDelegate.upsert({
        where: {
          emailAccountId_userId: { emailAccountId: accountId, userId },
        },
        create: { emailAccountId: accountId, userId, permission },
        update: {},
      });
    }
  });
}

export async function addEmailAccountDelegate(
  accountId: string,
  userId: string,
  permission: EmailDelegatePermission = EmailDelegatePermission.SEND_AS
): Promise<void> {
  await prismadb.emailAccountDelegate.upsert({
    where: {
      emailAccountId_userId: { emailAccountId: accountId, userId },
    },
    create: { emailAccountId: accountId, userId, permission },
    update: {},
  });
}

export async function removeEmailAccountDelegate(accountId: string, userId: string): Promise<void> {
  await prismadb.emailAccountDelegate.deleteMany({
    where: { emailAccountId: accountId, userId },
  });
}