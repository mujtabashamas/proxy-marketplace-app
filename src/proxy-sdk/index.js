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
  resetPortBandwidth,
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
  resetPortBandwidth,
};

export default ProxySDK;
