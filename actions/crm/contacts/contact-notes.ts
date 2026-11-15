"use server";

import { revalidatePath } from "next/cache";
import { prismadb } from "@/lib/prisma";
import { invalidateAfterContactWrite } from "@/lib/server/invalidate-after-write";
import {
  requireFeature,
  assertCanWriteContact,
  AuthenticationError,
  AuthorizationError,
} from "@/lib/authz";

const MAX_NOTE = 2000;
const MAX_NOTES = 100;

async function editor(contactId: string) {
  const user = await requireFeature("contacts", "edit");
  await assertCanWriteContact(user, contactId);
  return user;
}

export async function addContactNote(contactId: string, text: string) {
  const note = text.trim().slice(0, MAX_NOTE);
  if (!note) return { error: "Write a note first" };
  try {
    const user = await editor(contactId);
    const current = await prismadb.crm_Contacts.findUnique({
      where: { id: contactId, deletedAt: null },
      select: { notes: true },
    });
    if (!current) return { error: "Contact not found" };
    if (current.notes.length >= MAX_NOTES) return { error: "This contact already has 100 notes" };

    await prismadb.crm_Contacts.update({
      where: { id: contactId },
      data: { notes: [...current.notes, note], updatedBy: user.id },
    });
    invalidateAfterContactWrite(user);
    revalidatePath(`/crm/contacts/${contactId}`);
    return { ok: true as const };
  } catch (error) {
    if (error instanceof AuthenticationError) return { error: "Unauthorized" };
    if (error instanceof AuthorizationError) return { error: "You don't have permission to do this." };
    return { error: "Could not save the note" };
  }
}

export async function deleteContactNote(contactId: string, index: number) {
  if (!Number.isInteger(index) || index < 0) return { error: "Note not found" };
  try {
    const user = await editor(contactId);
    const current = await prismadb.crm_Contacts.findUnique({
      where: { id: contactId, deletedAt: null },
      select: { notes: true },
    });
    if (!current || index >= current.notes.length) return { error: "Note not found" };
    const notes = current.notes.filter((_, noteIndex) => noteIndex !== index);
    await prismadb.crm_Contacts.update({
      where: { id: contactId },
      data: { notes, updatedBy: user.id },
    });
    invalidateAfterContactWrite(user);
    revalidatePath(`/crm/contacts/${contactId}`);
    return { ok: true as const };
  } catch (error) {
    if (error instanceof AuthenticationError) return { error: "Unauthorized" };
    if (error instanceof AuthorizationError) return { error: "You don't have permission to do this." };
    return { error: "Could not delete the note" };
  }
}
