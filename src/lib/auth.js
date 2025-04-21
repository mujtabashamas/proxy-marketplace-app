import { cookies } from "next/headers";

export const setAuthCookie = (token) => {
  cookies().set("auth_token", token, {
    domain:
      process.env.NEXT_ENVIRONMENT === "dev" ? "localhost" : "example.com",
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
};
