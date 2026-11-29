export async function adminCrud<T = unknown>(params: {
  table: string;
  action: "insert" | "insert_many" | "update" | "delete";
  id?: string;
  payload?: unknown;
}): Promise<{ data?: T; error?: string }> {
  const res = await fetch("/api/admin/crud", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const json = await res.json();
  if (!res.ok) {
    return { error: json.error || "Operasi gagal." };
  }
  return { data: json.data as T };
}
