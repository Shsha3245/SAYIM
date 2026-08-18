import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
    const body = await request.json();
    const { username, password } = body;

    if (username === "bubi" && password === "bubi") {
        const response = NextResponse.json({ success: true });
        response.cookies.set("auth", "true", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: "/",
        });
        return response;
    }

    return NextResponse.json(
        { success: false, message: "Geçersiz kullanıcı adı veya şifre" },
        { status: 401 }
    );
}
