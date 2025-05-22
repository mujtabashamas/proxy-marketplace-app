import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import bcrypt from "bcryptjs";
import { digitalProductModel } from "@/models/digital.product.model";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { transactionModel } from "@/models/transaction.model";

const SALT_ROUNDS = 10;

// IMPORTANT: Add authentication/authorization middleware here
// to ensure only admins can access these endpoints.

// --- Helper Functions for CRUD Operations ---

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

async function handleGet(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  let users;
  if (q) {
    users = await userModel
      .find({
        $or: [
          { fullName: { $regex: q, $options: "i" } },
          { email: { $regex: q, $options: "i" } },
        ],
      })
      .select("-password");
  } else {
    users = await userModel.find({}).select("-password");
  }
  if (!users) {
    return NextResponse.json({ message: "No users found" }, { status: 404 });
  }

  return NextResponse.json({
    message: "Users fetched successfully",
    data: users,
    error: false,
  });
}

async function handlePost(request) {
  const body = await request.json();
  if (!body.email || !body.name) {
    return NextResponse.json(
      { message: "Missing required fields (email, name)" },
      { status: 400 }
    );
  }
  const existingUser = await userModel.findOne({ email: body.email });
  if (existingUser) {
    return NextResponse.json(
      { message: "User with this email already exists" },
      { status: 409 }
    );
  }

  // Hash password if provided
  let hashedPassword;
  if (body.password) {
    hashedPassword = await bcrypt.hash(body.password, SALT_ROUNDS);
  } else {
    // Generate a default password if none provided
    const defaultPassword = "REDACTED";
    hashedPassword = await bcrypt.hash(defaultPassword, SALT_ROUNDS);
  }

  // Create user with provided data
  const userData = {
    fullName: body.name,
    email: body.email,
    password: hashedPassword,
    role: body.role || "user",
    status: body.status || "active",
    isAdmin: body.role === "admin", // Set isAdmin flag based on role
  };

  const newUser = new userModel(userData);
  await newUser.save();
  const userResponse = newUser.toObject();
  delete userResponse.password;

  return NextResponse.json(
    { message: "User created successfully", data: userResponse, error: false },
    { status: 201 }
  );
}

async function handlePut(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  if (!userId) {
    return NextResponse.json(
      { message: "User ID is required for update" },
      { status: 400 }
    );
  }

  const updateBody = await request.json();
  const updateData = {};

  // Map name to fullName if provided
  if (updateBody.name) {
    updateData.fullName = updateBody.name;
  }

  console.log(updateBody);

  // Copy other fields
  if (updateBody.email) updateData.email = updateBody.email;
  if (updateBody.role) {
    updateData.role = updateBody.role;
    updateData.isAdmin = updateBody.role === "admin"; // Update isAdmin flag based on role
  }
  if (updateBody.status) updateData.status = updateBody.status;
  if (updateBody.balance >= 0) updateData.balance = updateBody.balance;

  const updatedUser = await userModel.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (updateBody.balanceAdjustment) {
    const transaction = await transactionModel.create({
      userId: userId,
      amount: updateBody.balanceAdjustment,
      type: `Credit ${
        updateBody.adjustmentType === "add" ? "Added" : "Removed"
      }`,
      notes: updateBody.creditNotes,
      currency: "USD",
    });
    await transaction.save();
  }

  if (!updatedUser) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    message: "User updated successfully",
    data: updatedUser,
    error: false,
  });
}

async function handleDelete(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  if (!userId) {
    return NextResponse.json(
      { message: "User ID is required for deletion" },
      { status: 400 }
    );
  }

  const authResult = await authenticateAdmin(request);
  if (!authResult.isValid) {
    return authResult;
  }

  let password = null;
  try {
    const body = await request.json();
    password = body.password;
  } catch (e) {
    return NextResponse.json(
      { data: null, error: true, message: "Password required." },
      { status: 400 }
    );
  }
  if (!password) {
    return NextResponse.json(
      { data: null, error: true, message: "Password required." },
      { status: 400 }
    );
  }

  if (!authResult.userId) {
    return NextResponse.json(
      { data: null, error: true, message: "Admin email required." },
      { status: 400 }
    );
  }
  const admin = await userModel.findOne({
    _id: authResult.userId,
    isAdmin: true,
  });
  if (!admin) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        message: "Admin not found or not authorized.",
      },
      { status: 403 }
    );
  }
  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) {
    return NextResponse.json(
      { data: null, error: true, message: "Incorrect password." },
      { status: 401 }
    );
  }

  const deletedUser = await userModel.findByIdAndDelete(userId);
  if (!deletedUser) {
    return NextResponse.json(
      { data: null, error: true, message: "User not found" },
      { status: 404 }
    );
  }
  // Delete all related ports
  const ports = await digitalProductModel.find({ userId: userId });
  for (const port of ports) {
    await digitalProductModel.findByIdAndUpdate(port._id, {
      $set: {
        userId: null,
      },
    });
  }
  return NextResponse.json({
    message: "User deleted successfully",
    data: { id: userId },
    error: false,
  });
}

export async function GET(request) {
  try {
    const authResult = await authenticateAdmin(request);
    if (!authResult.isValid) {
      return authResult;
    }
    await mongoConnect();
    return await handleGet(request);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message || error },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const authResult = await authenticateAdmin(request);
    if (!authResult.isValid) {
      return authResult;
    }
    await mongoConnect();
    return await handlePost(request);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message || error },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const authResult = await authenticateAdmin(request);
    if (!authResult.isValid) {
      return authResult;
    }
    await mongoConnect();
    return await handlePut(request);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message || error },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    await mongoConnect();
    return await handleDelete(request);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message || error },
      { status: 500 }
    );
  }
}
