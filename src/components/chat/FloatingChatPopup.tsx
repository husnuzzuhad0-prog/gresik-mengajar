"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Hash,
  Loader2,
  MessageSquare,
  Send,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ChatGroup, ChatMessage } from "@/types/database";

interface PeerItem {
  id: string;
  full_name: string;
  username: string;
  active_role: string;
  is_online: boolean;
}

export function FloatingChatPopup() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    full_name: string;
    role: string;
  } | null>(null);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [peers, setPeers] = useState<PeerItem[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [tab, setTab] = useState<"group" | "dm">("group");
  const [activeGroupId, setActiveGroupId] = useState("");
  const [activeConvId, setActiveConvId] = useState("");
  const [activePeerName, setActivePeerName] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const bottomRef = useRef<HTMLDivElement>(null);

  const onDragStart = (clientX: number, clientY: number) => {
    dragRef.current = {
      dragging: true,
      startX: clientX,
      startY: clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!dragRef.current.dragging) return;
      const pt = "touches" in e ? e.touches[0] : e;
      setOffset({
        x: dragRef.current.origX + (pt.clientX - dragRef.current.startX),
        y: dragRef.current.origY + (pt.clientY - dragRef.current.startY),
      });
    };
    const onUp = () => {
      dragRef.current.dragging = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    fetch("/api/portal/chat/bootstrap")
      .then((r) => r.json())
      .then((json) => {
        if (!mounted || !json.authenticated) return;
        setCurrentUser(json.currentUser);
        setGroups(json.groups || []);
        setPeers(json.peers || []);
        setMessages(json.messages || []);
        if (json.groups?.[0]?.id) {
          setActiveGroupId(json.groups[0].id);
        }
        setReady(true);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const supabase = createClient();
    const channel = supabase
      .channel("floating-chat-messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const msg = payload.new as ChatMessage;
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [ready]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, open, activeGroupId, activeConvId]);

  const currentMessages = useMemo(() => {
    return messages.filter((m) =>
      tab === "group"
        ? m.group_id === activeGroupId
        : m.conversation_id === activeConvId
    );
  }, [messages, tab, activeGroupId, activeConvId]);

  const openDm = async (peer: PeerItem) => {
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
      setTab("dm");
      setActiveConvId(json.data.id);
      setActivePeerName(peer.full_name);

      const supabase = createClient();
      const { data: dmMsgs } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", json.data.id)
        .order("created_at", { ascending: true });
      if (dmMsgs) {
        setMessages((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          const merged = [...prev];
          (dmMsgs as ChatMessage[]).forEach((m) => {
            if (!ids.has(m.id)) merged.push(m);
          });
          return merged;
        });
      }
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/portal/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_message",
          group_id: tab === "group" ? activeGroupId : null,
          conversation_id: tab === "dm" ? activeConvId : null,
          content: text,
        }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setMessages((prev) =>
          prev.some((m) => m.id === json.data.id) ? prev : [...prev, json.data]
        );
        setText("");
      }
    } finally {
      setSending(false);
    }
  };

  if (!ready || !currentUser) return null;

  return (
    <div
      className="fixed bottom-5 left-5 z-50 print:hidden"
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
    >
      {open ? (
        <div className="w-[340px] sm:w-[390px] h-[500px] rounded-3xl bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          {/* Header (Bisa Digeser / Draggable) */}
          <div
            onMouseDown={(e) => onDragStart(e.clientX, e.clientY)}
            onTouchStart={(e) =>
              onDragStart(e.touches[0].clientX, e.touches[0].clientY)
            }
            className="bg-[#0F294A] text-white px-4 py-3.5 flex items-center justify-between cursor-move select-none"
            title="Geser jendela chat"
          >
            <div>
              <div className="text-sm font-extrabold">
                Chat Komunitas Gresik Mengajar
              </div>
              <div className="text-[10px] text-sky-300">
                Geser untuk memindahkan &bull; Super Admin, Pengurus,
                Kontributor &amp; Relawan
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Switcher Grup / Chat Pribadi */}
          <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold">
            <button
              type="button"
              onClick={() => setTab("group")}
              className={`flex-1 py-2.5 cursor-pointer ${
                tab === "group"
                  ? "bg-white text-[#1E88E5] border-b-2 border-[#1E88E5]"
                  : "text-slate-500"
              }`}
            >
              Grup Diskusi ({groups.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("dm")}
              className={`flex-1 py-2.5 cursor-pointer ${
                tab === "dm"
                  ? "bg-white text-[#1E88E5] border-b-2 border-[#1E88E5]"
                  : "text-slate-500"
              }`}
            >
              Pesan Pribadi ({peers.filter((p) => p.id !== currentUser.id).length})
            </button>
          </div>

          {/* Selector */}
          {tab === "group" ? (
            <div className="px-3 py-2 border-b border-slate-100 flex gap-1.5 overflow-x-auto bg-white">
              {groups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGroupId(g.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold shrink-0 cursor-pointer ${
                    activeGroupId === g.id
                      ? "bg-[#0F294A] text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Hash className="h-3 w-3" />
                  <span>{g.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="px-3 py-2 border-b border-slate-100 flex gap-1.5 overflow-x-auto bg-white">
              {peers
                .filter((p) => p.id !== currentUser.id)
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openDm(p)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold shrink-0 cursor-pointer ${
                      activePeerName === p.full_name
                        ? "bg-[#1E88E5] text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    <User className="h-3 w-3" />
                    <span>{p.full_name}</span>
                    <span className="opacity-70 text-[9px] uppercase">
                      ({p.active_role})
                    </span>
                  </button>
                ))}
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-slate-50/50">
            {tab === "dm" && !activeConvId ? (
              <p className="text-center text-xs text-slate-400 py-14">
                Pilih anggota di atas untuk memulai chat pribadi.
              </p>
            ) : currentMessages.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-14">
                Belum ada pesan. Mulailah berinteraksi!
              </p>
            ) : (
              currentMessages.map((m) => {
                const isMine = m.sender_id === currentUser.id;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      isMine ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs shadow-xs ${
                        isMine
                          ? "bg-[#0F294A] text-white"
                          : "bg-white border border-slate-200 text-slate-800"
                      }`}
                    >
                      {!isMine && (
                        <div className="font-bold text-[10px] text-[#1E88E5] mb-0.5">
                          {m.sender_name}
                        </div>
                      )}
                      <p className="whitespace-pre-line">{m.content}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="p-2.5 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tulis pesan..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1E88E5]"
            />
            <button
              type="submit"
              disabled={sending}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F97316] text-white hover:bg-[#ea660a] cursor-pointer disabled:opacity-50"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-[#0F294A] px-4 py-3 text-sm font-bold text-white shadow-xl hover:bg-[#1E88E5] hover:scale-105 transition-all cursor-pointer border border-white/20"
        >
          <MessageSquare className="h-5 w-5 text-[#F97316]" />
          <span>Chat Komunitas</span>
        </button>
      )}
    </div>
  );
}
