import { NextResponse } from "next/server";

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

    response.cookies.set("auth_token", "", {
      domain:
        process.env.NEXT_PUBLIC_ENVIROMENT === "dev"
          ? "localhost"
          : "codescepter.com",
      path: "/",
      secure: true,
      sameSite: "lax",
    });

    // Delete cookie with matching parameters
    response.cookies.delete("auth_token", {
      domain:
        process.env.NEXT_PUBLIC_ENVIROMENT === "dev"
          ? "localhost"
          : "codescepter.com",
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
