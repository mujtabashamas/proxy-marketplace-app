import { NextResponse } from "next/server";
import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";

// IMPORTANT: Add authentication/authorization middleware here
// to ensure only admins can access these endpoints.

// --- Helper Functions for CRUD Operations ---

async function handleGet(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  let users;
  if (q) {
    users = await userModel.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } }
      ]
    }).select("-password");
  } else {
    users = await userModel.find({}).select("-password");
  }
  if (!users) {
    return NextResponse.json({ message: "No users found" }, { status: 404 });
  }

  return NextResponse.json({
    message: "Users fetched successfully",
    data: users,
    error: false
  });
}

async function handlePost(request) {
  const body = await request.json();
  if (!body.email || !body.password || !body.name) {
    return NextResponse.json(
      { message: "Missing required fields (email, password, name)" },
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
  // TODO: HASH PASSWORD HERE before saving!
  const newUser = new userModel(body);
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
  const userId = searchParams.get("id");
  if (!userId) {
    return NextResponse.json(
      { message: "User ID is required for update" },
      { status: 400 }
    );
  }
  const updateBody = await request.json();
  delete updateBody.password; // Don't update password here
  const updatedUser = await userModel
    .findByIdAndUpdate(
      userId,
      { $set: updateBody },
      { new: true, runValidators: true }
    )
    .select("-password");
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
  const userId = searchParams.get("id");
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
