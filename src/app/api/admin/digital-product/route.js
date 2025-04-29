import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { digitalProductModel } from "@/models/digital.product.model";
import { userModel } from "@/models/user.model";

// Admin authentication middleware function
async function authenticateAdmin(request) {
  const cookieStore = await cookies();
  const auth_token = cookieStore.get("auth_token")?.value;

  if (!auth_token) {
    return NextResponse.json(
      { message: "Unauthorized: Missing token", data: null, error: true },
      { status: 401 }
    );
  }

  try {
    const decoded = jwt.verify(auth_token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { message: "Invalid token payload", data: null, error: true },
        { status: 401 }
      );
    }

    await mongoConnect();
    const user = await userModel.findById(decoded.userId);

    if (!user) {
      return NextResponse.json(
        { message: "User not found", data: null, error: true },
        { status: 404 }
      );
    }

    if (!user.isAdmin) {
      return NextResponse.json(
        {
          message: "Access denied: Admin privileges required",
          data: null,
          error: true,
        },
        { status: 403 }
      );
    }

    return { userId: decoded.userId, isValid: true };
  } catch (error) {
    return NextResponse.json(
      {
        message: `Authentication failed: ${error.message}`,
        data: null,
        error: true,
      },
      { status: 401 }
    );
  }
}

// CRUD handler functions for digital products
async function handleGetDigitalProducts(request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("id");

  // If ID is provided, get a single product
  if (productId) {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { message: "Invalid product ID format", data: null, error: true },
        { status: 400 }
      );
    }

    const product = await digitalProductModel.findById(productId);
    if (!product) {
      return NextResponse.json(
        { message: "Digital product not found", data: null, error: true },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Digital product fetched successfully",
      data: product,
      error: false,
    });
  }

  // Get all products without filters
  const products = await digitalProductModel
    .find({ archived: false })
    .sort({ createdAt: -1 })
    .populate("userId", "fullName email");

  return NextResponse.json({
    message: "Digital products fetched successfully",
    data: products,
    error: false,
  });
}

async function handleCreateDigitalProduct(request) {
  const body = await request.json();

  // Basic validation
  const requiredFields = [
    "country",
    "carrier",
    "region",
    "ipAddress",
    "portHttp",
    "portSocks5",
    "username",
    "password",
    "proxyType",
    "price",
    "expirationDate",
  ];

  const missingFields = requiredFields.filter(
    (field) => !body.hasOwnProperty(field)
  );

  if (missingFields.length > 0) {
    return NextResponse.json(
      {
        message: `Missing required fields: ${missingFields.join(", ")}`,
        data: null,
        error: true,
      },
      { status: 400 }
    );
  }

  // Validate proxyType enum
  if (!["mobile", "residential", "datacenter"].includes(body.proxyType)) {
    return NextResponse.json(
      {
        message:
          "Invalid proxyType. Must be one of: mobile, residential, datacenter",
        data: null,
        error: true,
      },
      { status: 400 }
    );
  }

  // Set default values for fields that weren't provided
  const newProductData = {
    ...body,
    archived: false, // Always create non-archived
    status: body.status || "active", // Default to active
    createdAt: new Date(),
  };

  // Create the new product
  const newProduct = new digitalProductModel(newProductData);
  await newProduct.save();

  return NextResponse.json(
    {
      message: "Digital product created successfully",
      data: newProduct,
      error: false,
    },
    { status: 201 }
  );
}

async function handleUpdateDigitalProduct(request) {
  const body = await request.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json(
      { message: "Product ID is required for update", data: null, error: true },
      { status: 400 }
    );
  }

  // Don't allow updating archived status here (use dedicated endpoint)
  delete updates.archived;

  // Validate proxyType if it's being updated
  if (
    updates.proxyType &&
    !["mobile", "residential", "datacenter"].includes(updates.proxyType)
  ) {
    return NextResponse.json(
      {
        message:
          "Invalid proxyType. Must be one of: mobile, residential, datacenter",
        data: null,
        error: true,
      },
      { status: 400 }
    );
  }

  // Validate status if it's being updated
  if (
    updates.status &&
    !["active", "expired", "suspended"].includes(updates.status)
  ) {
    return NextResponse.json(
      {
        message: "Invalid status. Must be one of: active, expired, suspended",
        data: null,
        error: true,
      },
      { status: 400 }
    );
  }

  const updatedProduct = await digitalProductModel.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updatedProduct) {
    return NextResponse.json(
      { message: "Digital product not found", data: null, error: true },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Digital product updated successfully",
    data: updatedProduct,
    error: false,
  });
}

async function handleArchiveDigitalProduct(request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("id");

  if (!productId) {
    return NextResponse.json(
      {
        message: "Product ID is required for archiving",
        data: null,
        error: true,
      },
      { status: 400 }
    );
  }

  // Dedicated endpoint to set archived to true
  const archivedProduct = await digitalProductModel.findByIdAndUpdate(
    productId,
    { $set: { archived: true } },
    { new: true }
  );

  if (!archivedProduct) {
    return NextResponse.json(
      { message: "Digital product not found", data: null, error: true },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Digital product archived successfully",
    data: { id: productId, archived: true },
    error: false,
  });
}

export async function GET(request) {
  try {
    await mongoConnect();
    const authResult = await authenticateAdmin(request);

    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    return await handleGetDigitalProducts(request);
  } catch (error) {
    console.error("Error in digital product handler:", error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
        data: null,
        error: error.message || "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await mongoConnect();
    await authenticateAdmin(request);
    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    return await handleCreateDigitalProduct(request);
  } catch (error) {
    console.error("Error in digital product handler:", error);

    // Generic server error
    return NextResponse.json(
      {
        message: "Internal Server Error",
        data: null,
        error: error.message || "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await mongoConnect();
    await authenticateAdmin(request);
    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    return await handleUpdateDigitalProduct(request);
  } catch (error) {
    console.error("Error in digital product handler:", error);

    // Generic server error
    return NextResponse.json(
      {
        message: "Internal Server Error",
        data: null,
        error: error.message || "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    await mongoConnect();
    await authenticateAdmin(request);
    if (!authResult.isValid) {
      return authResult; // Return the error response
    }

    return await handleArchiveDigitalProduct(request);
  } catch (error) {
    console.error("Error in digital product handler:", error);

    // Generic server error
    return NextResponse.json(
      {
        message: "Internal Server Error",
        data: null,
        error: error.message || "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}
