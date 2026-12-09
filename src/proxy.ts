
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(request: NextRequest) {
    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET,
    });

    const pathname = request.nextUrl.pathname;

    const isAuthRoute =
        pathname.startsWith("/sign-in") ||
        pathname.startsWith("/sign-up") ||
        pathname.startsWith("/verify-user") ||
        pathname.startsWith("/resend-verification");

    const isProtectedRoute =
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/messages");

    // If logged in, don't allow access to auth pages
    if (token && isAuthRoute) {
        return NextResponse.redirect(
            new URL("/dashboard", request.url)
        );
    }

    // If not logged in, don't allow access to protected pages
    if (!token && isProtectedRoute) {
        return NextResponse.redirect(
            new URL("/sign-in", request.url)
        );
    }

    // Allow all other requests
    return NextResponse.next();
}

export const config = {
    matcher: [
        "/sign-in",
        "/sign-up",
        "/verify-user",
        "/dashboard/:path*",
        "/messages/:path*",
    ],
};
