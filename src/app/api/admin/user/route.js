import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";
import bcrypt from "bcryptjs";
import { digitalProductModel } from "@/models/digital.product.model";
const SALT_ROUNDS = 10;

// IMPORTANT: Add authentication/authorization middleware here
// to ensure only admins can access these endpoints.

// --- Helper Functions for CRUD Operations ---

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

  // Copy other fields
  if (updateBody.email) updateData.email = updateBody.email;
  if (updateBody.role) {
    updateData.role = updateBody.role;
    updateData.isAdmin = updateBody.role === "admin"; // Update isAdmin flag based on role
  }
  if (updateBody.status) updateData.status = updateBody.status;
  if (updateBody.balance) updateData.balance = updateBody.balance;

  const updatedUser = await userModel.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true }
  );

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
  const deletedUser = await userModel.findByIdAndDelete(userId);
  if (!deletedUser) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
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
