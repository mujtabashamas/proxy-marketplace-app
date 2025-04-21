import { NextResponse } from "next/server";

export async function POST() {
  try {
    const response = NextResponse.json(
      {
        data: true,
        message: "Logged out successfully",
        error: false,
      },
      { status: 200 }
    );

    response.cookies.set("auth_token", "", {
      domain:
        process.env.NEXT_ENVIRONMENT === "dev" ? "localhost" : "example.com",
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 0,
      expires: new Date(0), // Optional for extra safety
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
