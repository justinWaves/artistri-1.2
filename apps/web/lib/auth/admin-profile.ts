import 'server-only';

import { cache } from 'react';
import type { CurrentAdminProfile } from '@/lib/admin/current-admin-profile';
import {
  isMissingStructuredProfileColumnsError,
  splitDisplayName,
} from '@/lib/admin/profile-schema-compat';
import { getSupabaseServer } from '@/lib/supabase/server';
import { getAuthContext } from './session';

export type { CurrentAdminProfile };

export const getCurrentAdminProfile = cache(
  async (): Promise<CurrentAdminProfile | null> => {
    const auth = await getAuthContext();
    if (!auth.profile_id) return null;

    const baseFallback: CurrentAdminProfile = {
      id: auth.profile_id,
      email: auth.email ?? '',
      firstName: null,
      lastName: null,
      title: null,
      birthday: null,
      phone: null,
      avatarUrl: null,
    };

    try {
      const supabase = await getSupabaseServer();
      const modern = await supabase
        .from('profiles')
        .select('first_name, last_name, title, birthday, phone, avatar_url')
        .eq('id', auth.profile_id)
        .maybeSingle<{
          first_name: string | null;
          last_name: string | null;
          title: string | null;
          birthday: string | null;
          phone: string | null;
          avatar_url: string | null;
        }>();

      if (!modern.error && modern.data) {
        const data = modern.data;
        return {
          id: auth.profile_id,
          email: auth.email ?? '',
          firstName: data.first_name,
          lastName: data.last_name,
          title: data.title,
          birthday:
            data.birthday == null ? null : String(data.birthday).slice(0, 10),
          phone: data.phone,
          avatarUrl: data.avatar_url,
        };
      }

      if (
        modern.error &&
        isMissingStructuredProfileColumnsError(modern.error.message)
      ) {
        const legacy = await supabase
          .from('profiles')
          .select('display_name, avatar_url')
          .eq('id', auth.profile_id)
          .maybeSingle<{
            display_name: string | null;
            avatar_url: string | null;
          }>();

        if (!legacy.error && legacy.data) {
          const names = splitDisplayName(legacy.data.display_name);
          return {
            ...baseFallback,
            firstName: names.firstName,
            lastName: names.lastName,
            avatarUrl: legacy.data.avatar_url,
          };
        }
      }

      return baseFallback;
    } catch {
      return baseFallback;
    }
  },
);
