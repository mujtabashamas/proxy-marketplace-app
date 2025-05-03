import { NextResponse } from "next/server";
import ProxySDK from "@/proxy-sdk";
import { serverModel } from "@/models/server.model";
import { modemModel } from "@/models/modem.model";
import { digitalProductModel } from "@/models/digital.product.model";
import mongoConnect from "@/lib/mongoConnect";

export async function GET() {
  try {
    await mongoConnect();
    const summary = {
      servers: {
        total: 0,
        processed: 0,
        errors: [],
      },
      modems: {
        total: 0,
        created: 0,
        updated: 0,
        errors: [],
      },
      ports: {
        total: 0,
        created: 0,
        updated: 0,
        errors: [],
      },
    };

    // Step 1: Find all servers
    const servers = await serverModel.find();
    summary.servers.total = servers.length;

    for (const server of servers) {
      try {
        // Step 2: Get all modems for this server
        const modemResponse = await ProxySDK.listModems();

        if (!modemResponse.data || !Array.isArray(modemResponse.data)) {
          summary.servers.errors.push({
            server: server.name,
            error: "Invalid modem response",
          });
          continue;
        }

        const modems = modemResponse.data;
        const syncedModemIMEIs = [];

        // Step 3: Process each modem
        for (const modem of modems) {
          try {
            const imei = modem?.modem_details?.IMEI;
            const nick = modem?.modem_details?.NICK;

            if (!imei) {
              continue;
            }

            // Store the complete modem data instead of just a few fields
            const modemData = {
              imei,
              nick,
              // Save the full objects from the API response
              modem_details: modem.modem_details || {},
              net_details: modem.net_details || {},
              proxy_creds: modem.proxy_creds || {},
              android: modem.android || {},
              // Keep track of which server this came from
              sourceServer: server._id,
            };

            // Check if modem exists and update/create
            const existingModem = await modemModel.findOne({ imei });
            let modemId;

            if (existingModem) {
              await modemModel.findByIdAndUpdate(existingModem._id, {
                $set: modemData,
              });
              modemId = existingModem._id;
              summary.modems.updated++;
            } else {
              const newModem = await modemModel.create(modemData);
              modemId = newModem._id;
              summary.modems.created++;

              // Add modem reference to server
              await serverModel.findByIdAndUpdate(server._id, {
                $addToSet: { modems: modemId },
              });
            }

            syncedModemIMEIs.push(imei);
          } catch (error) {
            console.error(`Error processing modem:`, error);
            summary.modems.errors.push({
              error: error.message || "Unknown error",
            });
          }
        }

        summary.modems.total += syncedModemIMEIs.length;
        summary.servers.processed++;

        // Step 4: Now fetch all active ports
        const portsResponse = await ProxySDK.listActivePorts();

        if (!portsResponse.data) {
          summary.ports.errors.push({
            error: "Invalid ports response",
          });
          continue;
        }

        // The data structure is an object with IMEI keys
        const portsByImei = portsResponse.data;
        let totalPorts = 0;

        // Step 5: Process each modem's ports
        for (const imei of syncedModemIMEIs) {
          try {
            const modem = await modemModel.findOne({ imei });
            if (!modem) continue;

            // Get ports for this modem
            const modemPorts = portsByImei[imei] || [];
            totalPorts += modemPorts.length;

            if (modemPorts.length === 0) {
              console.log(`No ports found for modem ${imei}`);
              continue;
            }

            // Process each port and create/update digital products
            for (const port of modemPorts) {
              // Extract server domain from http_creds
              const domain = port.http_creds
                ? port.http_creds.split(":")[1].replace("//", "")
                : server.url || "example.com";

              // Extract port details
              const portDetails = {
                country: port.country || "USA", // Default country
                carrier:
                  port.carrier || modem.modem_details?.provider || "Unknown",
                region: port.region || "Florida", // Default region
                portID: port.portID,
                ipAddress: domain,
                portHttp: parseInt(port.HTTP_PORT) || 0,
                portSocks5: parseInt(port.SOCKS_PORT) || 0,
                username: port.LOGIN || "proxy",
                password: port.PASSWORD || "proxy",
                proxyType: "mobile", // Default to mobile
                expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
                status: "active",
                modemId: modem._id,
                serverId: server._id,
                portName: port.portName,
              };

              // Check if this port already exists as a digital product
              const existingProduct = await digitalProductModel.findOne({
                ipAddress: portDetails.ipAddress,
                portHttp: portDetails.portHttp,
              });

              if (existingProduct) {
                // Update existing product
                await digitalProductModel.findByIdAndUpdate(
                  existingProduct._id,
                  {
                    $set: {
                      ...portDetails,
                      lastUpdated: new Date(),
                    },
                  }
                );

                // Store digital product ID instead of complete proxy details
                await modemModel.findByIdAndUpdate(modem._id, {
                  $addToSet: { proxies: existingProduct._id },
                });
                summary.ports.updated++;
              } else {
                // Create new digital product
                const newProduct = await digitalProductModel.create({
                  ...portDetails,
                  createdAt: new Date(),
                });

                // Store digital product ID instead of complete proxy details
                await modemModel.findByIdAndUpdate(modem._id, {
                  $addToSet: { proxies: newProduct._id },
                });
                summary.ports.created++;
              }
            }
          } catch (error) {
            console.error(`Error processing ports for modem ${imei}:`, error);
            summary.ports.errors.push({
              modem: imei,
              error: error.message || "Unknown error",
            });
          }
        }

        summary.ports.total += totalPorts;
      } catch (error) {
        console.error(`Error processing server ${server.name}:`, error);
        summary.servers.errors.push({
          server: server.name,
          error: error.message || "Unknown error",
        });
      }
    }

    return NextResponse.json({
      message: "Complete synchronization process completed",
      data: summary,
      error: false,
    });
  } catch (error) {
    console.error("Error in synchronization process:", error);
    return NextResponse.json(
      {
        message: "Error in synchronization process",
        data: null,
        error: error.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}
