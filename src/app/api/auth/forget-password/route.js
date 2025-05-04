import mongoConnect from "@/lib/mongoConnect";
import { userModel } from "@/models/user.model";

export async function POST(request) {
  try {
    await mongoConnect();
    const { email } = await request.json();

    const user = await userModel.findOne({ email });
    if (!user) {
      return Response.json(
        { message: "User not found", data: null, error: "User not found" },
        { status: 404 }
      );
    }

    if (user.resetCodeExpiry && user.resetCodeExpiry > new Date()) {
      return Response.json(
        {
          message: "Reset code already sent",
          data: null,
          error: "Reset code already sent",
        },
        { status: 400 }
      );
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetCode = resetCode;
    user.resetCodeExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // You can trigger email sending here using a mailer service

    return Response.json(
      { message: "Reset code sent", data: { resetCode }, error: null },
      { status: 200 }
    );
  } catch (err) {
    console.error("[FORGET PASSWORD ERROR]", err);
    return Response.json(
      { message: "Server error", data: null, error: err.message },
      { status: 500 }
    );
  }
}
