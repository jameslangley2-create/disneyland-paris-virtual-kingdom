# Browser account foundation

The account feature is **disabled by default**. No Supabase script or credential fields load until a valid public project URL and public key are intentionally configured in `config.js`. The guest play path and existing local storage are not touched by this controller.

Deploy the server schema and restrictive RLS first. Configure Auth to require email confirmation and set the exact published game's URL as Site URL and redirect allow-list. The client uses a pinned SDK and PKCE, allowing an email link to complete the login/reset flow in the same browser that initiated it. Install only the public publishable key (or legacy `anon` JWT), never a secret or service-role key. The browser checks that the URL is a standard HTTPS Supabase hostname and does not accept query-string overrides. Auth's persisted tokens use the project-scoped key `vk-online-auth-v1-<project>`; neither password nor cloud profile is stored by this adapter. It never reads local guest progression. Sign out is local to the current device/session and does not delete account/guest progress.

## Integration

```js
import {createAccountController} from './online/account.js';
const account=createAccountController({
  trigger:document.querySelector('#open-account'),
  onSession:(session,event)=>{ /* reflect auth status, no writes to guest */ },
  onProfile:(profile,{userId,operation})=>{ /* only apply to the online session */ },
  onStatus:status=>{ /* status.ready is represented by status.profileReady */ },
  onError:message=>{ /* safe user-facing message, no server details */ },
  onGuest:()=>{ /* retain existing guest start flow */ },
});
await account.bootstrap();
// After explicit account selection and successful auth:
const profile=await account.loadProfile();
// Enter the account world after successful profile load only:
account.setLocked(true);
await account.saveProfile(avatar,displayedPins,activePin);
await account.economy('buy_pin',pinId);
```

`onSession(session,event)` receives auth identity changes; a password-recovery session is intentionally represented as null and must not enter the park. `onProfile(profile,context)` occurs only after explicitly called server RPCs. The game chooses guest vs account at the title screen, never imports guest coins/items, and gates account-mode entry until `profileReady`. If auth session changes while in-game, discard the old online world state and return safely to title rather than switching identities live. Authenticated RPC calls are serialized; stale responses after sign-out/account switch are rejected. The client sends only avatar/displayed pins/active pin in preference updates; economy changes use validated RPC kinds. Server-side authorization and validation remain mandatory.

Supabase documentation: [Password-based Auth](https://supabase.com/docs/guides/auth/passwords), [API keys](https://supabase.com/docs/guides/getting-started/api-keys), [Initializing](https://supabase.com/docs/reference/javascript/initializing), [Auth state changes](https://supabase.com/docs/reference/javascript/auth-onauthstatechange), [Reset password](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail), [Securing data](https://supabase.com/docs/guides/database/secure-data).

Tests: `node tests/online-account.mjs`; all real hosted auth and email flows require an actual provisioned project and remain unverified until then.

## Park Administration
Owner-only UI: `online/admin.html`. It intentionally stays locked until configured and the authenticated account is explicitly granted server-side membership. See the [database setup](../supabase/README.md#owner-administration-second-migration). No real player is created or changed by previewing the page.

The hosted account pilot is configured with the approved public publishable key. The client and database multiplayer gates remain off until hosted private channel checks pass. Guest mode remains available and online account progress is isolated.
