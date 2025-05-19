import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoConnect from "@/lib/mongoConnect";
import { productModel } from "@/models/product.model";

async function authenticateUser(request) {
  const cookieStore = await cookies();
  const auth_token = cookieStore.get("auth_token")?.value;

  if (!auth_token) {
    return NextResponse.json(
      {
        message: "Unauthorized",
        data: null,
        error: true,
      },
      { status: 401 }
    );
  }

  const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
  if (!decoded || !decoded.userId) {
    return NextResponse.json(
      {
        message: "Unauthorized",
        data: null,
        error: true,
      },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      message: "Authenticated",
      data: decoded,
      error: false,
    },
    { status: 200 }
  );
}

export async function GET(request) {
  const { message, data, error } = await authenticateUser(request);

  if (error) {
    return NextResponse.json({ message, data, error }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const searchQuery = searchParams.get("query");

  try {
    await mongoConnect();

    const products = await productModel.find({
      status: "active",
      availablePorts: { $gt: 0 },
    });

    console.log("This is products", products);

    return NextResponse.json(
      {
        message: "Products fetched successfully",
        data: products,
        error: false,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message, data: null, error: true },
      { status: 500 }
    );
  }
}
