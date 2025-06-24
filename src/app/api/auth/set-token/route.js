import { NextResponse } from "next/server";

export async function POST(req) {
  // Parse request body if needed
  const body = await req.json();
  const { token } = body;

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Token is required" },
      { status: 400 }
    );
  }

  // Set the cookie with the token
  const response = NextResponse.json({
    success: true,
    message: "Cookie set successfully",
  });

  response.cookies.set("auth_token", token, {
    domain:
      process.env.NEXT_ENVIRONMENT === "prod"
        ? "example.com"
        : "localhost",
    httpOnly: true,
    secure: process.env.NEXT_ENVIRONMENT === "prod",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
