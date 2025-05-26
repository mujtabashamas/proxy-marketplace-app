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
  setRotationTime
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
  setRotationTime
};

export default ProxySDK;
