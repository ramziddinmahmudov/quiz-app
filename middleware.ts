import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function decodeToken(token: string): { role?: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = atob(padded);
    return JSON.parse(json);
  } catch (error) {
    console.error("Failed to decode token", error);
    return null;
  }
}

function redirectAndClear(request: NextRequest, path: string) {
  const response = NextResponse.redirect(new URL(path, request.url));
  response.cookies.delete("token");
  return response;
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const pathname = request.nextUrl.pathname;

  if (!token) {
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (pathname.startsWith("/quiz")) {
      return NextResponse.redirect(new URL("/student/login", request.url));
    }
    return NextResponse.next();
  }

  const payload = decodeToken(token);
  if (!payload || !payload.role) {
    if (pathname.startsWith("/admin")) {
      return redirectAndClear(request, "/login");
    }
    if (pathname.startsWith("/quiz")) {
      return redirectAndClear(request, "/student/login");
    }
    return redirectAndClear(request, "/login");
  }

  const role = payload.role;

  if (pathname.startsWith("/admin") && role !== "admin") {
    return redirectAndClear(request, "/login");
  }

  if (pathname.startsWith("/quiz") && role !== "student") {
    return redirectAndClear(request, "/student/login");
  }

  if (pathname.startsWith("/login") && role === "admin") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (pathname.startsWith("/student/login") && role === "student") {
    return NextResponse.redirect(new URL("/quiz", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"], 
};
