import { NextRequest, NextResponse } from "next/server";

const API_BASE = "https://www.abibliadigital.com.br/api";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ version: string; abbrev: string; chapter: string }> },
) {
  const { version, abbrev, chapter } = await params;
  const url = `${API_BASE}/verses/${version}/${abbrev}/${chapter}`;

  const headers: HeadersInit = {
    Accept: "application/json",
  };

  const token = process.env.BIBLE_API_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      headers,
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: body.msg ?? "Erro ao buscar capítulo" },
        { status: res.status },
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Falha na conexão com a API bíblica." },
      { status: 502 },
    );
  }
}
