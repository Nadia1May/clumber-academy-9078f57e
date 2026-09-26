// Temporary admin passcode for the worksheet portal.
// Change this value (or set ADMIN_WORKSHEET_PASSCODE on the server) at any time.
export const DEFAULT_ADMIN_PASSCODE = "clumber2026";
export const ADMIN_PASSCODE_STORAGE_KEY = "clumber-admin-passcode";

export const getStoredAdminPasscode = () =>
  typeof window === "undefined" ? "" : (sessionStorage.getItem(ADMIN_PASSCODE_STORAGE_KEY) ?? "");
