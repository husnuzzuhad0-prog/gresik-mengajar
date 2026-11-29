"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import type { ContactMessage, MessageStatus } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { formatDateIndo } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

export function MessageManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);

  const updateStatus = async (id: string, status: MessageStatus) => {
    const { data, error } = await adminCrud<ContactMessage>({
      table: "contact_messages",
      action: "update",
      id,
      payload: { status },
    });
    if (!error && data) {
      setMessages((prev) => prev.map((m) => (m.id === id ? data : m)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus pesan ini?")) return;
    const { error } = await adminCrud({
      table: "contact_messages",
      action: "delete",
      id,
    });
    if (!error) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">Pesan Masuk</h1>
        <p className="text-sm text-slate-500">
          Daftar pesan dan pertanyaan dari pengunjung melalui halaman Kontak
          Kami.
        </p>
      </div>

      <div className="space-y-4">
        {messages.length === 0 ? (
          <Card className="p-10 text-center text-slate-500">
            Belum ada pesan masuk.
          </Card>
        ) : (
          messages.map((m) => (
            <Card key={m.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant={
                        m.status === "unread"
                          ? "orange"
                          : m.status === "replied"
                          ? "green"
                          : "default"
                      }
                    >
                      {m.status}
                    </Badge>
                    <span className="text-xs text-slate-400">
                      {formatDateIndo(m.created_at)}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0F294A]">
                    {m.subject}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Dari: <strong>{m.sender_name}</strong> ({m.sender_email}
                    {m.sender_whatsapp ? ` / ${m.sender_whatsapp}` : ""})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={m.status}
                    onChange={(e) =>
                      updateStatus(m.id, e.target.value as MessageStatus)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold outline-none"
                  >
                    <option value="unread">Belum Dibaca</option>
                    <option value="read">Sudah Dibaca</option>
                    <option value="replied">Sudah Dibalas</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 whitespace-pre-line">
                {m.message}
              </p>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
