// Lecturas administrativas que necesitan saltar RLS. Solo se importa desde handlers de servidor.
export type RsvpRow = {
  full_name: string;
  attending: boolean;
  companions: number;
  prediction: string | null;
  message: string | null;
  created_at: string;
};

export async function listRsvps(): Promise<RsvpRow[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("rsvps")
    .select("full_name, attending, companions, prediction, message, created_at")
    .order("created_at", { ascending: true });
  if (error) throw new Error("No se pudo leer las confirmaciones");
  return data ?? [];
}

export async function clearGuestWishes(): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("guest_wishes")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (error) throw new Error("No se pudieron borrar los mensajes");
}
