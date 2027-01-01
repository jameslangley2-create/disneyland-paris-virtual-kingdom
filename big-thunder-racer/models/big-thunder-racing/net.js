// Supabase Realtime room for 2 to 4 racers. Offline play never opens a channel.
// The lowest peer id is the host. Clients send inputs; the host sends snapshots.

const ROOM = /^[A-Za-z0-9_-]{2,12}$/;

export function cleanRoom(code) {
  const room = String(code || "").trim();
  return ROOM.test(room) ? room : "";
}

export async function openRaceChannel(room, profile) {
  const code = cleanRoom(room);
  if (!code) return null;
  try {
    const {createClient} = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    const {onlineConfig} = await import("../../online/config.js");
    const client = createClient(onlineConfig.url, onlineConfig.publicKey, {auth: {persistSession: false}});
    const id = profile.id;
    const channel = client.channel("big-thunder-race:" + code, {
      config: {broadcast: {self: false}, presence: {key: id}}
    });
    const inputs = [];
    const snaps = [];
    let start = null;
    const listeners = new Set();

    channel.on("broadcast", {event: "input"}, ({payload}) => {
      if (payload && payload.id && payload.id !== id) inputs.push(payload);
    });
    channel.on("broadcast", {event: "snap"}, ({payload}) => {
      if (payload) snaps.push(payload);
    });
    channel.on("broadcast", {event: "start"}, ({payload}) => {
      if (payload) start = payload;
    });
    channel.on("presence", {event: "sync"}, () => listeners.forEach(fn => fn(peers())));

    const subscribed = await new Promise(resolve => {
      const timer = setTimeout(() => resolve(false), 8000);
      channel.subscribe(status => {
        if (status === "SUBSCRIBED") {
          clearTimeout(timer);
          resolve(true);
        }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          clearTimeout(timer);
          resolve(false);
        }
      });
    });
    if (!subscribed) {
      client.removeChannel(channel);
      return null;
    }
    await channel.track({id, name: profile.name, look: profile.look, at: Date.now()});

    function peers() {
      const state = channel.presenceState();
      const list = [];
      for (const key of Object.keys(state)) {
        const row = state[key]?.[0];
        if (row?.id) list.push(row);
      }
      list.sort((a, b) => a.id < b.id ? -1 : 1);
      return list.slice(0, 4);
    }

    return {
      id,
      code,
      peers,
      isHost() {
        const list = peers();
        return list.length > 0 && list[0].id === id;
      },
      onPeers(fn) { listeners.add(fn); },
      sendInput(input) {
        channel.send({type: "broadcast", event: "input", payload: {id, ...input}});
      },
      sendSnap(snapshot) {
        channel.send({type: "broadcast", event: "snap", payload: snapshot});
      },
      sendStart(payload) {
        start = payload;
        channel.send({type: "broadcast", event: "start", payload});
      },
      takeStart() {
        const value = start;
        start = null;
        return value;
      },
      drainInputs() { return inputs.splice(0, inputs.length); },
      drainSnaps() { return snaps.splice(0, snaps.length); },
      close() { client.removeChannel(channel); }
    };
  } catch (error) {
    console.warn("Race channel unavailable", error);
    return null;
  }
}

export function makePeerId() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");
}
