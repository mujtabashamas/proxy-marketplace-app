import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { productModel } from "@/models/product.model";
import { serverModel } from "@/models/server.model";
import { digitalProductModel } from "@/models/digital.product.model";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// GET all products
export async function GET() {
  try {
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;

    if (!auth_token) {
      return NextResponse.json(
        { data: null, error: true, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { data: null, error: true, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await mongoConnect();
    let products = await productModel.find({}).sort({ createdAt: -1 });

    let availablePorts = 0;
    let totalPorts = 0;

    const assignedServers = products.map(async (product) => {
      await product.assignedServers.map(async (serverId) => {
        const server = await serverModel
          .findById(serverId)
          .populate("digitalProducts");
        availablePorts += server?.digitalProducts?.filter(
          (product) => product.isListed && product.userId === null
        ).length;
        totalPorts += server?.digitalProducts?.length;
        product.availablePorts = availablePorts;
        product.totalPorts = totalPorts;
        await product.save();
      });
    });

    await Promise.all(assignedServers);

    products = await productModel.find({}).sort({ createdAt: -1 });

    return NextResponse.json({
      data: products,
      error: false,
      message: "Products fetched successfully",
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { data: null, error: true, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// POST new product
export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const auth_token = cookieStore.get("auth_token")?.value;

    if (!auth_token) {
      return NextResponse.json(
        { data: null, error: true, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { data: null, error: true, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    await mongoConnect();

    let availablePorts = 0;
    let totalPorts = 0;

    const assignedServers = body.assignedServers.map(async (serverId) => {
      const server = await serverModel
        .findById(serverId)
        .populate("digitalProducts");

      availablePorts += server?.digitalProducts?.filter(
        (product) => product.isListed && product.userId === null
      ).length;
      totalPorts += server?.digitalProducts?.length;
    });

    await Promise.all(assignedServers);

    const product = await productModel.create({
      ...body,
      availablePorts,
      totalPorts,
    });

    await Promise.all(
      body.assignedServers.map(async (serverId) => {
        const server = await serverModel.findById(serverId);
        server.productId = product._id;
        await server.save();

        const digitalProducts = await digitalProductModel.find({
          serverId: serverId,
        });
        digitalProducts.forEach(async (digitalProduct) => {
          digitalProduct.prices = body.prices;
          digitalProduct.productId = product._id;
          await digitalProduct.save();
        });
      })
    );

    return NextResponse.json(
      {
        data: product,
        error: false,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { data: null, error: true, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
