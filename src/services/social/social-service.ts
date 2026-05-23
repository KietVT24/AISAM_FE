import type {
  AuthUrlResponse,
  GenericResponse,
  LinkSocialTargetsPayload,
  SocialAccountDto,
  SocialAccountWithTargetsDto,
  SocialCallbackResponse,
} from "@/types";
import { apiGet, apiPost } from "@/service/api";

export async function fetchSocialConnections(
  profileId: string,
): Promise<SocialAccountWithTargetsDto[]> {
  const response = await apiGet<GenericResponse<SocialAccountWithTargetsDto[]>>(
    `/api/social/accounts/me/accounts-with-targets?profileId=${encodeURIComponent(profileId)}`,
  );

  return response.data;
}

export async function startSocialOAuth({
  provider,
  profileId,
  state,
}: {
  provider: string;
  profileId: string;
  state: string;
}): Promise<AuthUrlResponse> {
  const query = new URLSearchParams({ profileId, state });
  const response = await apiGet<GenericResponse<AuthUrlResponse>>(
    `/api/social-auth/${provider}?${query.toString()}`,
  );

  return response.data;
}

export async function completeSocialOAuth({
  provider,
  profileId,
  code,
  state,
}: {
  provider: string;
  profileId: string;
  code: string;
  state?: string | null;
}): Promise<SocialCallbackResponse> {
  const response = await apiPost<GenericResponse<SocialCallbackResponse>>(
    `/api/social-auth/${provider}/callback`,
    {
      profileId,
      code,
      state,
    },
  );

  return stripTokenFields(response.data);
}

export async function linkSocialTargets({
  socialAccountId,
  payload,
}: {
  socialAccountId: string;
  payload: LinkSocialTargetsPayload;
}): Promise<SocialAccountDto> {
  const response = await apiPost<GenericResponse<SocialAccountDto>>(
    `/api/social/accounts/${socialAccountId}/link-targets`,
    payload,
  );

  return response.data;
}

function stripTokenFields(response: SocialCallbackResponse): SocialCallbackResponse {
  const { socialAccount } = response;
  return {
    ...response,
    socialAccount: {
      id: socialAccount.id,
      profileId: socialAccount.profileId,
      provider: socialAccount.provider,
      providerUserId: socialAccount.providerUserId,
      isActive: socialAccount.isActive,
      expiresAt: socialAccount.expiresAt,
      createdAt: socialAccount.createdAt,
      updatedAt: socialAccount.updatedAt,
      targets: socialAccount.targets ?? [],
    },
  };
}
