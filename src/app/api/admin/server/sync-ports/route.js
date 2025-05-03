import { NextResponse } from "next/server";
import ProxySDK from "@/proxy-sdk";
import { modemModel } from "@/models/modem.model";
import { digitalProductModel } from "@/models/digital.product.model";
import mongoConnect from "@/lib/mongoConnect";

export async function GET() {
  try {
    await mongoConnect();

    // Step 1: Get all modems from the database
    const modems = await modemModel.find();
    const summary = {
      totalModems: modems.length,
      processedModems: 0,
      portsFound: 0,
      productsCreated: 0,
      productsUpdated: 0,
      errors: [],
    };

    console.log(modems);

    // Step 2: Fetch all active ports once
    const portsResponse = await ProxySDK.listActivePorts();

    if (!portsResponse.data) {
      return NextResponse.json(
        {
          message: "Failed to fetch ports",
          data: null,
          error: "Invalid ports response",
        },
        { status: 500 }
      );
    }

    console.log(portsResponse.data);

    // The data structure is an object with IMEI keys
    const portsByImei = portsResponse.data;

    // Step 3: Process each modem using the already fetched ports
    for (const modem of modems) {
      try {
        // Get ports for this modem from the response
        const modemPorts = portsByImei[modem.imei] || [];

        summary.portsFound += modemPorts.length;

        if (modemPorts.length === 0) {
          console.log(`No ports found for modem ${modem.imei}`);
          continue;
        }

        // Save the raw ports data to the modem document
        await modemModel.findByIdAndUpdate(modem._id, {
          $set: { proxies: modemPorts },
        });

        // Process each port and create/update digital products
        for (const port of modemPorts) {
          // Extract server domain from http_creds
          const domain = port.http_creds
            ? port.http_creds.split(":")[1].replace("//", "")
            : "example.com";

          // Extract port details
          const portDetails = {
            country: port.country || "USA", // Default country
            carrier: port.carrier || modem.provider || "Unknown",
            region: port.region || "Florida", // Default region
            ipAddress: domain,
            portHttp: parseInt(port.HTTP_PORT) || 0,
            portSocks5: parseInt(port.SOCKS_PORT) || 0,
            username: port.LOGIN || "proxy",
            password: port.PASSWORD || "proxy",
            proxyType: "mobile", // Default to mobile
            expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            status: "active",
          };

          // Using port ID as unique identifier
          const portId = port.portID || `${modem.imei}-${portDetails.portHttp}`;

          // Check if this port already exists as a digital product
          const existingProduct = await digitalProductModel.findOne({
            ipAddress: portDetails.ipAddress,
            portHttp: portDetails.portHttp,
          });

          if (existingProduct) {
            // Update existing product
            await digitalProductModel.findByIdAndUpdate(existingProduct._id, {
              $set: {
                ...portDetails,
                modemId: modem._id, // Reference to the modem
                lastUpdated: new Date(),
              },
            });
            summary.productsUpdated++;
          } else {
            // Create new digital product
            await digitalProductModel.create({
              ...portDetails,
              modemId: modem._id, // Reference to the modem
              createdAt: new Date(),
            });
            summary.productsCreated++;
          }
        }

        summary.processedModems++;
      } catch (error) {
        console.error(`Error processing modem ${modem.imei}:`, error);
        summary.errors.push({
          modem: modem.imei,
          error: error.message || "Unknown error",
        });
      }
    }

    return NextResponse.json({
      message: "Port synchronization completed",
      data: summary,
      error: false,
    });
  } catch (error) {
    console.error("Error syncing ports:", error);
    return NextResponse.json(
      {
        message: "Failed to sync ports",
        data: null,
        error: error.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}
