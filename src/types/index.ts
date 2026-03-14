// ============================================================
//  Bot Web Chat – Type Definitions
// ============================================================

export interface DirectLineConfig {
  /** Base URL of your App Service that proxies DirectLine (no trailing slash) */
  directLineUrl: string;
  /** Auth token injected into every activity's channelData */
  authToken: string;
  /** Optional display name shown in the chat header */
  botName?: string;
  /** Optional avatar URL */
  botAvatarUrl?: string;
}
