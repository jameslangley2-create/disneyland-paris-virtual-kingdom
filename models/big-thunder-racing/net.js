// Optional Realtime hook. The offline demo never opens a channel unless ?room= is set.
// Snapshots match MULTIPLAYER-PLAN.md. A missing client library leaves the race local.

export async function openRaceChannel(room) {
  if (!room) return null;
  try {
    const {createClient} = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    const {onlineConfig} = await import("../../online/config.js");
    const client = createClient(onlineConfig.url, onlineConfig.publicKey, {auth: {persistSession: false}});
    const channel = client.channel("big-thunder-race:" + room, {config: {broadcast: {self: false}}});
    const inbox = [];
    channel.on("broadcast", {event: "snap"}, ({payload}) => { if (payload) inbox.push(payload); });
    await channel.subscribe();
    return {
      send(snapshot) { channel.send({type: "broadcast", event: "snap", payload: snapshot}); },
      drain() { return inbox.splice(0, inbox.length); },
      close() { client.removeChannel(channel); }
    };
  } catch (error) {
    console.warn("Race channel unavailable", error);
    return null;
  }
}
