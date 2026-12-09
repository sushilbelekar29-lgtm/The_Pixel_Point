import { getBackendConfig } from '../config/environment.ts';
import { getSupabaseAdminClient } from '../services/supabaseAdminService.ts';

export interface VerifiedMemberIdentity {
  userId: string;
  memberEmail: string;
  isAdmin: boolean;
}

/**
 * Verifies a browser-supplied Supabase access JWT strictly on the Backend
 * using SUPABASE_SERVICE_ROLE_KEY (`supabaseAdmin.auth.getUser(token)`).
 * Never trusts unsigned JWT claims or client-supplied user IDs.
 */
export async function verifySupabaseBearerToken(
  authorizationHeader: string | null | undefined
): Promise<VerifiedMemberIdentity | null> {
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return null;
  }

  const accessToken = authorizationHeader.slice(7).trim();
  if (!accessToken || accessToken.split('.').length !== 3) {
    return null;
  }

  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    return null;
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(accessToken);
    if (error || !data?.user) {
      return null;
    }

    const user = data.user;
    const memberEmail = typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
    const hasConfirmedEmail = Boolean(user.email_confirmed_at);
    const config = getBackendConfig();
    const isAdmin =
      hasConfirmedEmail &&
      memberEmail.length > 0 &&
      config.adminArchiveEmails.includes(memberEmail);

    return {
      userId: user.id,
      memberEmail,
      isAdmin,
    };
  } catch {
    return null;
  }
}
