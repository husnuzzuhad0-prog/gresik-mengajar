"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FileText,
  Forward,
  Hash,
  Loader2,
  MessageCircle,
  Paperclip,
  Plus,
  Reply,
  Search,
  Send,
  Trash2,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ChatGroup, ChatMessage, DomsRole } from "@/types/database";
import { Button, Card } from "@/components/ui/primitives";

interface PeerUser {
  id: string;
  full_name: string;
  username: string;
  is_online: boolean;
  last_seen_at: string | null;
}

export function RuangRelawanClient({
  currentUserId,
  activeRole,
  initialGroups,
  peers,
  initialMessages,
}: {
  currentUserId: string;
  activeRole: DomsRole;
  initialGroups: ChatGroup[];
  peers: PeerUser[];
  initialMessages: ChatMessage[];
}) {
  const isPengurus = activeRole === "pengurus" || activeRole === "super_admin";
  const [groups, setGroups] = useState<ChatGroup[]>(initialGroups);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [activeMode, setActiveMode] = useState<"group" | "dm">("group");
  const [activeGroupId, setActiveGroupId] = useState<string>(
    initialGroups[0]?.id || ""
  );
  const [activeConvId, setActiveConvId] = useState<string>("");
  const [activePeerName, setActivePeerName] = useState<string>("");

  const [text, setText] = useState("");
  const [searchMsg, setSearchMsg] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attachment, setAttachment] = useState<{
    url: string;
    name: string;
    type: string;
  } | null>(null);

  const [newGroupName, setNewGroupName] = useState("");
  const [showNewGroup, setShowNewGroup] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  // Supabase Realtime subscription untuk pesan masuk secara instan
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("ruang-relawan-messages")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newMsg = payload.new as ChatMessage;
            setMessages((prev) =>
              prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
            );
          } else if (payload.eventType === "UPDATE") {
            const updMsg = payload.new as ChatMessage;
            setMessages((prev) =>
              prev.map((m) => (m.id === updMsg.id ? updMsg : m))
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeGroupId, activeConvId]);

  const currentMessages = useMemo(() => {
    return messages.filter((m) => {
      if (activeMode === "group" && m.group_id !== activeGroupId) return false;
      if (activeMode === "dm" && m.conversation_id !== activeConvId)
        return false;
      if (
        searchMsg.trim() &&
        !m.content.toLowerCase().includes(searchMsg.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [messages, activeMode, activeGroupId, activeConvId, searchMsg]);

  const handleOpenDm = async (peer: PeerUser) => {
    const res = await fetch("/api/portal/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "open_conversation",
        target_user_id: peer.id,
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setActiveMode("dm");
      setActiveConvId(json.data.id);
      setActivePeerName(peer.full_name);

      // Muat riwayat pesan DM tersebut
      const supabase = createClient();
      const { data: dmMsgs } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", json.data.id)
        .order("created_at", { ascending: true });
      if (dmMsgs) {
        setMessages((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const merged = [...prev];
          (dmMsgs as ChatMessage[]).forEach((m) => {
            if (!existingIds.has(m.id)) merged.push(m);
          });
          return merged;
        });
      }
    }
  };

  const handleUploadAttachment = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "chat");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (res.ok && json.url) {
        setAttachment({
          url: json.url,
          name: file.name,
          type: file.type.startsWith("image") ? "image" : "document",
        });
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !attachment) return;
    setSending(true);
    try {
      const res = await fetch("/api/portal/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_message",
          group_id: activeMode === "group" ? activeGroupId : null,
          conversation_id: activeMode === "dm" ? activeConvId : null,
          content: text,
          attachment_url: attachment?.url || null,
          attachment_name: attachment?.name || null,
          attachment_type: attachment?.type || null,
          reply_to_id: replyTo?.id || null,
        }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setMessages((prev) =>
          prev.some((m) => m.id === json.data.id) ? prev : [...prev, json.data]
        );
        setText("");
        setAttachment(null);
        setReplyTo(null);
      }
    } finally {
      setSending(false);
    }
  };

  const handleForward = async (msg: ChatMessage) => {
    const targetGroup = groups.find((g) => g.id !== activeGroupId) || groups[0];
    if (!targetGroup) return;
    await fetch("/api/portal/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_message",
        group_id: targetGroup.id,
        content: msg.content,
        attachment_url: msg.attachment_url,
        attachment_name: msg.attachment_name,
        attachment_type: msg.attachment_type,
        forwarded_from: msg.sender_name,
      }),
    });
    window.alert(`Pesan diteruskan ke grup "${targetGroup.name}".`);
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/portal/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_message", message_id: id }),
    });
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    const res = await fetch("/api/portal/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_group",
        name: newGroupName.trim(),
        group_type: "khusus",
      }),
    });
    const json = await res.json();
    if (res.ok && json.data) {
      setGroups((prev) => [...prev, json.data]);
      setNewGroupName("");
      setShowNewGroup(false);
      setActiveMode("group");
      setActiveGroupId(json.data.id);
    }
  };

  const activeGroup = groups.find((g) => g.id === activeGroupId);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          RUANG RELAWAN GRESIK MENGAJAR
        </h1>
        <p className="text-sm text-slate-500">
          Komunikasi internal real-time antar relawan aktif, kontributor, dan
          pengurus.
        </p>
      </div>

      <Card className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden h-[680px]">
        {/* Sidebar Grup & Pesan Pribadi */}
        <div className="lg:col-span-4 border-r border-slate-200 bg-slate-50/60 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-[#0F294A]">
              Grup Diskusi
            </span>
            {isPengurus && (
              <button
                type="button"
                onClick={() => setShowNewGroup(!showNewGroup)}
                className="rounded-lg bg-[#0F294A] p-1 text-white hover:bg-[#1E88E5] cursor-pointer"
                title="Buat Grup Baru"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {showNewGroup && isPengurus && (
            <form
              onSubmit={handleCreateGroup}
              className="p-3 border-b border-slate-200 bg-white flex gap-2"
            >
              <input
                type="text"
                required
                placeholder="Nama grup baru..."
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none"
              />
              <Button type="submit" size="sm" variant="primary">
                Buat
              </Button>
            </form>
          )}

          <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
            <div className="p-2 space-y-1">
              {groups.map((g) => {
                const active =
                  activeMode === "group" && activeGroupId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setActiveMode("group");
                      setActiveGroupId(g.id);
                    }}
                    className={`w-full text-left rounded-xl px-3 py-2.5 text-xs flex items-center gap-2.5 transition cursor-pointer ${
                      active
                        ? "bg-[#0F294A] text-white font-bold"
                        : "text-slate-700 hover:bg-slate-200/60 font-semibold"
                    }`}
                  >
                    <Hash className="h-4 w-4 shrink-0 opacity-75" />
                    <span className="truncate">{g.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-3">
              <div className="text-[11px] font-extrabold uppercase text-slate-400 mb-2">
                Pesan Pribadi (Anggota Aktif)
              </div>
              <div className="space-y-1">
                {peers
                  .filter((p) => p.id !== currentUserId)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleOpenDm(p)}
                      className={`w-full text-left rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                        activeMode === "dm" && activePeerName === p.full_name
                          ? "bg-[#1E88E5] text-white font-bold"
                          : "text-slate-700 hover:bg-slate-200/60"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <User className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{p.full_name}</span>
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          p.is_online ? "bg-emerald-500" : "bg-slate-300"
                        }`}
                        title={p.is_online ? "Online" : "Offline"}
                      />
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Panel Percakapan Real-Time */}
        <div className="lg:col-span-8 flex flex-col bg-white overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <MessageCircle className="h-5 w-5 text-[#1E88E5] shrink-0" />
              <div className="min-w-0">
                <h2 className="font-bold text-sm text-[#0F294A] truncate">
                  {activeMode === "group"
                    ? activeGroup?.name || "Grup Relawan"
                    : `Chat Pribadi: ${activePeerName}`}
                </h2>
                {activeMode === "group" && activeGroup?.description && (
                  <p className="text-[11px] text-slate-400 truncate">
                    {activeGroup.description}
                  </p>
                )}
              </div>
            </div>

            <div className="relative w-44 sm:w-56">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchMsg}
                onChange={(e) => setSearchMsg(e.target.value)}
                placeholder="Cari pesan..."
                className="w-full rounded-lg border border-slate-200 pl-8 pr-2.5 py-1.5 text-xs outline-none"
              />
            </div>
          </div>

          {/* List Pesan */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40">
            {currentMessages.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-16">
                Belum ada pesan di ruang ini. Mulailah percakapan!
              </div>
            ) : (
              currentMessages.map((m) => {
                const isMine = m.sender_id === currentUserId;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      isMine ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-xs ${
                        isMine
                          ? "bg-[#0F294A] text-white"
                          : "bg-white border border-slate-200 text-slate-800"
                      }`}
                    >
                      {!isMine && (
                        <div className="font-extrabold text-[11px] text-[#1E88E5] mb-0.5">
                          {m.sender_name}
                        </div>
                      )}
                      {m.forwarded_from && (
                        <div className="text-[10px] italic opacity-75 mb-1">
                          Diteruskan dari {m.forwarded_from}
                        </div>
                      )}
                      {m.attachment_url && (
                        <div className="mb-2">
                          {m.attachment_type === "image" ? (
                            <img
                              src={m.attachment_url}
                              alt={m.attachment_name || "Lampiran"}
                              className="max-h-48 rounded-xl object-cover"
                            />
                          ) : (
                            <a
                              href={m.attachment_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 underline"
                            >
                              <FileText className="h-4 w-4" />
                              <span>{m.attachment_name || "Dokumen"}</span>
                            </a>
                          )}
                        </div>
                      )}
                      <p className="whitespace-pre-line leading-relaxed">
                        {m.content}
                      </p>
                      <div className="mt-1.5 flex items-center justify-end gap-2 text-[10px] opacity-70">
                        <span>
                          {new Date(m.created_at).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {!m.is_deleted && (
                          <>
                            <button
                              type="button"
                              onClick={() => setReplyTo(m)}
                              title="Balas"
                              className="hover:opacity-100 cursor-pointer"
                            >
                              <Reply className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleForward(m)}
                              title="Teruskan"
                              className="hover:opacity-100 cursor-pointer"
                            >
                              <Forward className="h-3 w-3" />
                            </button>
                            {(isMine || isPengurus) && (
                              <button
                                type="button"
                                onClick={() => handleDelete(m.id)}
                                title="Hapus"
                                className="hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Preview Reply / Attachment */}
          {(replyTo || attachment) && (
            <div className="px-4 py-2 bg-sky-50 border-t border-sky-200 flex items-center justify-between text-xs">
              <div className="truncate text-[#0F294A]">
                {replyTo && (
                  <span>
                    Membalas <strong>{replyTo.sender_name}</strong>:{" "}
                    {replyTo.content.slice(0, 50)}
                  </span>
                )}
                {attachment && (
                  <span>
                    Lampiran siap kirim: <strong>{attachment.name}</strong>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setReplyTo(null);
                  setAttachment(null);
                }}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <label className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Paperclip className="h-4 w-4" />
              )}
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                onChange={handleUploadAttachment}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tulis pesan..."
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
            />
            <Button type="submit" variant="primary" disabled={sending}>
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
