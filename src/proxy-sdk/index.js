import {
  listModems,
  listActivePorts,
  getModemStatus,
  resetIP,
  rebootModem,
  getPortBandwidth,
  getIPRotationLog,
  applyModemSettings,
  applyPortSettings,
  purgePort,
  storePort,
  getTopHosts,
} from "./modules/modem.js";

const ProxySDK = {
  listModems,
  listActivePorts,
  getModemStatus,
  resetIP,
  rebootModem,
  getPortBandwidth,
  getIPRotationLog,
  applyModemSettings,
  applyPortSettings,
  purgePort,
  storePort,
  getTopHosts,
};

export default ProxySDK;
