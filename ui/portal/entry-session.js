// Single in-memory transfer of the already authenticated portal controller.
// No passwords, copied tokens, local save or second Supabase client.
let pending=null;
export function stageEntrySession(session){if(pending)throw Error('entry session already staged');pending=session;}
export function consumeEntrySession(){const session=pending;pending=null;return session;}
export function clearEntrySession(){pending=null;}
