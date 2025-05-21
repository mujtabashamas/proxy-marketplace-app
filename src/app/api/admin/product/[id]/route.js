import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { productModel } from "@/models/product.model";
import { serverModel } from "@/models/server.model";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { digitalProductModel } from "@/models/digital.product.model";

// GET single product
export async function GET(request, { params }) {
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
    const product = await productModel.findById(params.id);

    if (!product) {
      return NextResponse.json(
        { data: null, error: true, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: product,
      error: false,
    });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      { data: null, error: true, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PUT update product
export async function PUT(request, { params }) {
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

    const { id } = await params;

    let availablePorts = 0;
    let totalPorts = 0;

    const assignedServers = body.assignedServers.map(async (serverId) => {
      const server = await serverModel
        .findById(serverId)
        .populate("digitalProducts");
      server.productId = id;

      const digitalProducts = await digitalProductModel.find({
        serverId: serverId,
      });
      for (const digitalProduct of digitalProducts) {
        digitalProduct.prices = body.pricing;
        digitalProduct.productId = id;
        await digitalProduct.save();
      }
      availablePorts += server.digitalProducts.filter(
        (product) => product.isListed && product.userId === null
      ).length;
      totalPorts += server.digitalProducts.length;
      await server.save();
    });

    await Promise.all(assignedServers);
    console.log("this is the body :", body);

    const product = await productModel.findById(id);

    if (product) {
      product.pricing = body.pricing;
      product.name = body.name;
      product.country = body.country;
      product.carrier = body.carrier;
      product.assignedServers = body.assignedServers;
      product.availablePorts = availablePorts;
      product.totalPorts = totalPorts;
      product.status = body.status;
      product.updatedAt = new Date();
      await product.save();
    } else {
      return NextResponse.json(
        { data: null, error: true, message: "Error updating product" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: product,
      error: false,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { data: null, error: true, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// DELETE product
export async function DELETE(request, { params }) {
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
    const product = await productModel.findByIdAndDelete(params.id);

    if (!product) {
      return NextResponse.json(
        { data: null, error: true, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: null,
      error: false,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      { data: null, error: true, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
