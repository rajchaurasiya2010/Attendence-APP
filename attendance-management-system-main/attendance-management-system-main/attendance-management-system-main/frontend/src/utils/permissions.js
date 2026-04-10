// utils/permissions.js

export const hasAccess = (code) => {
  try {
    const accessCodes = JSON.parse(
      localStorage.getItem("accessCodes") || "[]"
    );

    if (!Array.isArray(accessCodes)) return false;

    return accessCodes
      .map((x) => String(x).trim().toUpperCase())
      .includes(String(code).trim().toUpperCase());
  } catch {
    return false;
  }
};