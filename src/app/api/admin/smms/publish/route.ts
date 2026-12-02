import { NextResponse } from "next/server";
import { createClient, getAuthenticatedStaff } from "@/lib/supabase/server";
import type { SocialAccount, SocialPost } from "@/types/database";

export async function POST(request: Request) {
  const auth = await getAuthenticatedStaff();
  if (auth.role !== "super_admin") {
    return NextResponse.json(
      { error: "Hanya Super Admin yang dapat menjalankan Auto Publish." },
      { status: 403 }
    );
  }

  try {
    const { postId } = await request.json();
    if (!postId) {
      return NextResponse.json(
        { error: "ID konten wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: post, error: postErr } = await supabase
      .from("social_posts")
      .select("*")
      .eq("id", postId)
      .single();

    if (postErr || !post) {
      return NextResponse.json(
        { error: "Konten tidak ditemukan." },
        { status: 404 }
      );
    }

    const typedPost = post as SocialPost;
    const { data: accounts } = await supabase
      .from("social_accounts")
      .select("*")
      .in("platform", typedPost.platforms || []);

    const dispatchLogs: Array<{
      platform: string;
      status: string;
      detail: string;
    }> = [];

    for (const platform of typedPost.platforms || []) {
      const account = (accounts as SocialAccount[] | null)?.find(
        (a) => a.platform === platform
      );

      if (account?.webhook_url) {
        try {
          const hookRes = await fetch(account.webhook_url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              platform,
              account_handle: account.account_handle,
              title: typedPost.title,
              caption: `${typedPost.caption}\n\n${typedPost.hashtags}`.trim(),
              media_urls: typedPost.media_urls,
              media_type: typedPost.media_type,
              published_at: new Date().toISOString(),
            }),
          });
          dispatchLogs.push({
            platform,
            status: hookRes.ok ? "webhook_sent" : "webhook_error",
            detail: hookRes.ok
              ? "Terkirim ke webhook auto-publish."
              : `HTTP ${hookRes.status}`,
          });
        } catch {
          dispatchLogs.push({
            platform,
            status: "webhook_error",
            detail: "Gagal menghubungi webhook.",
          });
        }
      } else {
        dispatchLogs.push({
          platform,
          status: "queued_internal",
          detail:
            "Status dipublikasikan di SMMS. Hubungkan Webhook/API OAuth pada tab Akun Terhubung untuk unggah otomatis ke platform eksternal.",
        });
      }
    }

    const { data: updated, error: updateErr } = await supabase
      .from("social_posts")
      .update({
        status: "published",
        published_at: new Date().toISOString(),
        approved_by_email: auth.user?.email || "husnuzzuhad0@gmail.com",
      })
      .eq("id", postId)
      .select()
      .single();

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }

    return NextResponse.json({ data: updated, dispatchLogs });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses Auto Publish." },
      { status: 500 }
    );
  }
}
