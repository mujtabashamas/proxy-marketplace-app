import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoConnect from "@/lib/mongoConnect";
import { productModel } from "@/models/product.model";
import { userModel } from "@/models/user.model";
import { serverModel } from "@/models/server.model";
import { digitalProductModel } from "@/models/digital.product.model";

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

  const user = await userModel.findById(decoded.userId);

  return user;
}

export async function GET(request) {
  const user = await authenticateUser(request);

  const { searchParams } = new URL(request.url);
  const searchQuery = searchParams.get("query");

  try {
    await mongoConnect();

    const products = await productModel.find({
      status: "active",
    }).populate("assignedServers");

    

    let allProducts = [];
 
    // Prepare a Set of assigned modem IDs as strings for robust comparison
    const assignedModemIds = new Set((user?.assignedModems || []).map(m => m.toString()));

    for (const product of products) {
      let availableModemsList = [];
      for (const server of product.assignedServers) {
        const filtered = server.modems.filter((modem) => {
          const modemId = modem._id ? modem._id.toString() : modem.toString();
          return !assignedModemIds.has(modemId);
        });
        availableModemsList.push(...filtered);
      }
      allProducts.push({
        product,
        availableModems: availableModemsList.length,
        availableModemsList
      });   
    }

    return NextResponse.json(
      {
        message: "Products fetched successfully",
        data: allProducts,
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
