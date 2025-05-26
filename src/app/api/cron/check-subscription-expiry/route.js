import { NextResponse } from "next/server";
import { userModel } from "@/models/user.model";
import { productModel } from "@/models/product.model";
import { digitalProductModel } from "@/models/digital.product.model";
import mongoConnect from "@/lib/mongoConnect";

export async function GET(request) {
  try {
    await mongoConnect();

    const users = await userModel.find({
      isSubscribed: true,
    });

    

    

    for (const user of users) {
      const digitalProducts = await digitalProductModel.find({
        userId: user._id,
      });

      for (const digitalProduct of digitalProducts) {
        if (digitalProduct.expiry < new Date()) {
          digitalProduct.userId = null;
          digitalProduct.expiry = null;
          await digitalProduct.save();
          user.digitalProducts = user.digitalProducts.filter(
            (digitalProduct) => digitalProduct.expiry > new Date()
          );
          user.assignedModems = user.assignedModems.filter(
            (modem) => !user.digitalProducts.some((dp) => dp.modemId.toString() === modem.toString())
          );
          await user.save();

          const product = await productModel.findById(digitalProduct.productId);
          if (product) {
            product.assignedPorts = product.assignedPorts.filter(
              (assignedPort) =>
                assignedPort.portId.toString() !== digitalProduct._id.toString()
            );
            product.availablePorts = Math.max(0, (product.availablePorts || 1) + 1);
            await product.save();
          }
        }
      }
      if (user.digitalProducts.length === 0) {
        user.isSubscribed = false;
        user.assignedModems = [];
        user.digitalProducts = [];
        await user.save();
      }
      
    }

    return NextResponse.json({
      message: "Subscription expiry checked",
      data: {
        users,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error", error: error },
      { status: 500 }
    );
  }
}
