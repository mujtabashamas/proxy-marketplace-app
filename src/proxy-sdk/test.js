import ProxySDK from "./index.js";

(async () => {
  try {
    // ✅ List all modems
    // const modems = await ProxySDK.listModems();
    // console.log("\nModems:", JSON.stringify(modems, null, 2));

    // // ✅ List all active ports
    // const ports = await ProxySDK.listActivePorts();
    // console.log("\nActive Ports:", JSON.stringify(ports, null, 2));

    // // ✅ Get modem status (by nickname)
    const status = await ProxySDK.getModemStatus("351561160393498");
    console.log("\nModem Status:", JSON.stringify(status, null, 2));

    // // ✅ Reset modem IP (by IMEI or nickname)
    // const reset = await ProxySDK.resetIP({ imei: "351561160393498" });
    // console.log("\nReset IP Result:", JSON.stringify(reset, null, 2));

    // ✅ Reboot modem (by NICK)
    // const imei = "351561160393498";
    // const reboot = await ProxySDK.rebootModem(imei);
    // console.log("\nReboot Result:", JSON.stringify(reboot, null, 2));

    // Bandwidth report
    // const bandwidth = await ProxySDK.getPortBandwidth("portbHDHBklk");
    // console.log("\nBandwidth:", bandwidth);

    // Rotation log
    // const rotations = await ProxySDK.getIPRotationLog("351561160393498");
    // console.log("\nIP Rotation Log:", rotations);

    // Apply modem settings
    // const applyModem = await ProxySDK.applyModemSettings("351561160393498");
    // console.log("\nApply Modem Settings:", applyModem);

    // Apply port settings
    // const applyPort = await ProxySDK.applyPortSettings("portbHDHBklk");
    // console.log("\nApply Port Settings:", applyPort);

    // Purge port
    // const purge = await ProxySDK.purgePort("portbHDHBklk");
    // console.log("\nPurge Port:", purge);

    // Store port object
    const data = {
      portID: "porttest1234",
      IMEI: "351561160393491",
      portName: "TestPort",
      http_port: 8222,
      socks_port: 5850,
      proxy_login: "demodev",
      proxy_password: "REDACTED",
    };
    // const storeRes = await ProxySDK.storePort(data);

    // const applyPort = await ProxySDK.applyPortSettings("porttest1234");
    // console.log("\nApply Port Settings:", applyPort);
    // console.log("\nStore Port:", storeRes);
  } catch (err) {
    console.error("❌ Error:", err);
  }
})();
