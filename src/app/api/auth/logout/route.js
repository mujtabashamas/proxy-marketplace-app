import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    // Create response object
    const response = NextResponse.json(
      {
        data: true,
        message: "Logged out successfully",
        error: false,
      },
      { status: 200 }
    );

    const cookieStore = await cookies()
    cookieStore.set('auth_token', "", {
      domain:
        process.env.NEXT_PUBLIC_ENVIROMENT.includes("prod") ? "proxymarket.io" : "localhost",
      path: "/",
      secure: true,
      sameSite: "lax",
    });

    // Delete cookie with matching parameters
    cookieStore.delete("auth_token", {
      domain:
        process.env.NEXT_PUBLIC_ENVIROMENT.includes("prod") ? "proxymarket.io" : "localhost",
      path: "/",
      secure: true,
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      {
        data: false,
        message: "Failed to logout",
        error: true,
      },
      { status: 500 }
    );
  }
}
