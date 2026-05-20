/**
 * UI permission helpers.
 *
 * The login response stores permission arrays on the user object under:
 *   rolePermissions, effectivePermissions, planPermissions
 *
 * resolveUiPermissions merges them into a flat, de-duped string array.
 * hasAnyPermission checks whether at least one of the given keys exists.
 * canViewContactNumber guards the phone-number fields shown in the Chat screen.
 */

export const resolveUiPermissions = ({
  rolePermissions = [],
  effectivePermissions = [],
  planPermissions = [],
}: {
  rolePermissions?: string[];
  effectivePermissions?: string[];
  planPermissions?: string[];
}): string[] => {
  const merged = [
    ...(Array.isArray(rolePermissions) ? rolePermissions : []),
    ...(Array.isArray(effectivePermissions) ? effectivePermissions : []),
    ...(Array.isArray(planPermissions) ? planPermissions : []),
  ];
  return [...new Set(merged)];
};

export const hasAnyPermission = (
  permissions: string[],
  keys: string[],
): boolean => keys.some(key => permissions.includes(key));

/**
 * Returns true when the logged-in user is allowed to see contact phone numbers.
 * Pass the full user object from state.authSlice.user.
 */
export const canViewContactNumber = (
  user: {
    rolePermissions?: string[];
    effectivePermissions?: string[];
    planPermissions?: string[];
  } | null,
): boolean => {
  if (!user) return false;

  const permissions = resolveUiPermissions({
    rolePermissions: user.rolePermissions,
    effectivePermissions: user.effectivePermissions,
    planPermissions: user.planPermissions,
  });

  return hasAnyPermission(permissions, [
    'view:phone_number',
    'manage:phone_number',
    'read:contact_number',
    'manage:contact_number',
  ]);
};

/**
 * Masks every digit in a phone number string with '*'.
 * Non-digit characters ('+', spaces, dashes) are preserved.
 * e.g. "+917012990510" → "+***********"
 */
export const maskPhoneNumber = (phone: string | undefined | null): string => {
  if (!phone) return '***********';
  return phone.replace(/\d/g, '*');
};
