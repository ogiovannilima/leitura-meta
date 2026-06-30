import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isPublic =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/cadastro" ||
    pathname.startsWith("/api/bible");

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, ativo")
      .eq("id", user.id)
      .single();

    const role = profile?.role;

    if (profile?.role === "membro" && profile.ativo === false) {
      await supabase.auth.signOut();
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("inativo", "1");
      return NextResponse.redirect(url);
    }

    if (pathname === "/login" || pathname === "/cadastro") {
      const url = request.nextUrl.clone();
      url.pathname = role === "pastor" ? "/pastor" : "/leitura";
      return NextResponse.redirect(url);
    }

    if (pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = role === "pastor" ? "/pastor" : "/leitura";
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith("/pastor") && role !== "pastor") {
      const url = request.nextUrl.clone();
      url.pathname = "/leitura";
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith("/leitura") && role === "pastor") {
      const url = request.nextUrl.clone();
      url.pathname = "/pastor";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
