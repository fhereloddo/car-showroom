import { NextRequest, NextResponse } from "next/server";
import { listKatalogTersedia } from "@/lib/db";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") ?? "";
    const lokasi = request.nextUrl.searchParams.get("lokasi") ?? "";
    const items = listKatalogTersedia({ q, lokasi });
    return NextResponse.json({
      total: items.length,
      harga_disembunyikan: true,
      items,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memuat katalog";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
