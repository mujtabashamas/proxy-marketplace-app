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
};

export default ProxySDK;
