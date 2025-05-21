import { NextResponse } from "next/server";
import { serverModel } from "@/models/server.model";
import { modemModel } from "@/models/modem.model";
import { digitalProductModel } from "@/models/digital.product.model";
import mongoConnect from "@/lib/mongoConnect";
import ProxySDK from "@/proxy-sdk";

export async function GET() {
  await mongoConnect();

  const servers = await serverModel.find({});

  for (const server of servers) {
    const auth = {
      username: server.username,
      password: server.password,
      baseURL: server.url,
    };
    const modemResponse = await ProxySDK.listModems(auth);
    if (!modemResponse.data || !Array.isArray(modemResponse.data)) {
      await serverModel.findByIdAndUpdate(server._id, {
        $set: { status: "Failed", failedReason: "No modems found" },
      });
      return NextResponse.json(
        {
          message: "Error in synchronization process",
          data: null,
          error: "No modems found",
        },
        { status: 500 }
      );
    }

    const modems = modemResponse.data;
    const portsResponse = await ProxySDK.listActivePorts(auth);
    const portsByImei = portsResponse.data || {};

    for (const modem of modems) {
      try {
        const imei = modem?.modem_details?.IMEI;
        const nick = modem?.modem_details?.NICK;
        if (!imei) {
          continue;
        }
        const modemData = {
          imei,
          nick,
          modem_details: modem.modem_details || {},
          net_details: modem.net_details || {},
          proxy_creds: modem.proxy_creds || {},
          android: modem.android || {},
          sourceServer: server._id,
        };
        let modemDoc = await modemModel.findOne({ imei });
        if (modemDoc) {
          await modemModel.findByIdAndUpdate(modemDoc._id, { $set: modemData });
        } else {
          modemDoc = await modemModel.create(modemData);
          await serverModel.findByIdAndUpdate(server._id, {
            $addToSet: { modems: modemDoc._id },
          });
        }
        // Immediately fetch and save ports for this modem
        const modemPorts = portsByImei[imei] || [];
        if (modemPorts.length > 0) {
          for (const port of modemPorts) {
            try {
              const domain = port.http_creds
                ? port.http_creds.split(":")[1].replace("//", "")
                : "example.com";
              const portDetails = {
                // country: port.country || "USA",
                carrier: port.carrier || modem.provider || "Unknown",
                // region: port.region || "Florida",
                ipAddress: domain,
                portID: port.portID,
                portName: port.portID,
                portHttp: parseInt(port.HTTP_PORT) || 0,
                portSocks5: parseInt(port.SOCKS_PORT) || 0,
                username: port.LOGIN || "proxy",
                password: port.PASSWORD || "proxy",
                proxyType: "mobile",
                status: "active",
                result: port || {},
                bandwidthlimin: settings.defaultSettings.downloadLimit || 0,
                bandwidthlimout: settings.defaultSettings.uploadLimit || 0,
                bw_quota: settings.defaultSettings.quota || 0,
                quotaType: settings.defaultSettings.quotaType || "daily",
              };
              const portId = port.portID || `${imei}-${portDetails.portHttp}`;
              const existingProduct = await digitalProductModel.findOne({
                ipAddress: portDetails.ipAddress,
                portHttp: portDetails.portHttp,
              });
              if (existingProduct) {
                await digitalProductModel.findByIdAndUpdate(
                  existingProduct._id,
                  {
                    $set: {
                      ...portDetails,
                      modemId: modemDoc._id,
                      serverId: server._id,
                      lastUpdated: new Date(),
                    },
                  }
                );

                await modemModel.findByIdAndUpdate(modemDoc._id, {
                  $addToSet: { digitalProducts: existingProduct._id },
                });

                await serverModel.findByIdAndUpdate(server._id, {
                  $addToSet: { digitalProducts: existingProduct._id },
                });
              } else {
                const createdProduct = await digitalProductModel.create({
                  ...portDetails,
                  modemId: modemDoc._id,
                  serverId: server._id,
                  portId: portId,
                  lastUpdated: new Date(),
                });

                await modemModel.findByIdAndUpdate(modemDoc._id, {
                  $addToSet: { digitalProducts: createdProduct._id },
                });

                await serverModel.findByIdAndUpdate(server._id, {
                  $addToSet: { digitalProducts: createdProduct._id },
                });
              }
            } catch (error) {
              // Ignore errors for ports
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
        }
      } catch (error) {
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
  }

  return NextResponse.json({
    message: "Synchronization process completed",
    data: null,
    error: false,
  });
}
