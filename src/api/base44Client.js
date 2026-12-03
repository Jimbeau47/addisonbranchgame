import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

const noopProxy = {
  auth: {
    me: async () => ({ full_name: "Crew Member", email: "crew@addisonbranch.com" }),
    logout: () => {},
    redirectToLogin: () => {}
  },
  entities: {
    LogbookEntry: {
      list: async () => [],
      create: async (entry) => entry
    }
  },
  analytics: {
    track: () => {}
  }
};

export const base44 = appId
  ? createClient({
      appId,
      token,
      functionsVersion,
      serverUrl: '',
      appBaseUrl
    })
  : noopProxy;
