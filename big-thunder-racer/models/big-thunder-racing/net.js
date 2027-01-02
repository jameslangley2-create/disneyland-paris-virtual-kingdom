// Supabase Realtime room for 2 to 4 racers. Offline play never opens a channel.
// The lowest peer id is the host. Clients send inputs; the host sends snapshots.
// Remote names are untrusted. They are cleaned with the park display-name rule
// and shown only as text.

import {publicNickname} from "../../online/multiplayer.js";

const ROOM = /^[A-Za-z0-9_-]{2,12}$/;
const PEER_ID = /^[0-9a-f]{12}$/;
const LOCAL_ID = /^(you|ai[0-9])$/;
const MAX_PRESENCE = 500;
const MAX_INPUT = 400;
const MAX_START = 2400;
const MAX_SNAP = 4000;
const MAX_QUEUE = 24;
const MAX_NAME = 64;
const LABEL_MAX = 16;

// Same compact check the park chat filter uses. Display names that match it
// are replaced with the racer fallback instead of being shown.
const BLOCKED_COMPACT = /(fuck|fuk|fck|fvck|shit|shyt|bitch|btch|cunt|whore|slut|nigger|nigga|faggot|fagot|retard|dickhead|motherf|killyourself|kys|killyou|rapist|pedophile|paedophile|sexchat|sendnude|nudes|porn|suicide)/;
const BLOCKED_WORD = /(^|[^a-z])(asshole|bastard|dick|twat|wank|piss|arsehole|idiot|moron|rape|cock)([^a-z]|$)/;

export function cleanRoom(code) {
  const room = String(code || "").trim();
  return ROOM.test(room) ? room : "";
}

export function cleanPeerId(value) {
  const id = String(value || "");
  return PEER_ID.test(id) ? id : "";
}

function cleanKartId(value) {
  const id = String(value || "");
  if (PEER_ID.test(id) || LOCAL_ID.test(id)) return id;
  return "";
}

function blockedLabel(name) {
  const folded = name.normalize("NFKC").toLowerCase();
  const compact = folded.replace(/[^a-z]/g, "");
  return BLOCKED_COMPACT.test(compact) || compact === "rape" || compact === "cock" || BLOCKED_WORD.test(folded);
}

export function cleanRacerLabel(value, fallback) {
  if (typeof value !== "string" || value.length > MAX_NAME) return fallback;
  const stripped = value
    .normalize("NFKC")
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, "")
    .replace(/[<>&"'`\\/=]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const park = publicNickname(stripped);
  if (!stripped || (park === "Park Guest" && stripped !== "Park Guest")) return fallback;
  const clipped = park.slice(0, LABEL_MAX).trim();
  const checked = publicNickname(clipped);
  if (!clipped || (checked === "Park Guest" && clipped !== "Park Guest") || blockedLabel(clipped)) return fallback;
  return clipped;
}

function payloadSize(payload) {
  try {
    return JSON.stringify(payload).length;
  } catch {
    return Infinity;
  }
}

function plainObject(payload) {
  return !!payload && typeof payload === "object" && !Array.isArray(payload);
}

function finite(value, min, max) {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

function cleanLook(look) {
  if (look == null) return null;
  if (!plainObject(look) || payloadSize(look) > 400) return null;
  return look;
}

export function cleanPresence(row) {
  if (!plainObject(row) || payloadSize(row) > MAX_PRESENCE) return null;
  const id = cleanPeerId(row.id);
  if (!id) return null;
  if (row.name != null && (typeof row.name !== "string" || row.name.length > MAX_NAME)) return null;
  const look = cleanLook(row.look);
  if (row.look != null && !look) return null;
  return {
    id,
    name: cleanRacerLabel(row.name, ""),
    look,
    at: finite(row.at, 0, 1e15) ? row.at : 0
  };
}

export function cleanInput(payload, selfId) {
  if (!plainObject(payload) || payloadSize(payload) > MAX_INPUT) return null;
  const id = cleanPeerId(payload.id);
  if (!id || id === selfId) return null;
  if (!finite(payload.throttle, 0, 1) || !finite(payload.brake, 0, 1) || !finite(payload.steer, -1, 1)) return null;
  return {
    id,
    throttle: payload.throttle,
    brake: payload.brake,
    steer: payload.steer,
    hop: payload.hop === true,
    fire: payload.fire === true,
    seq: finite(payload.seq, 0, 1e9) ? payload.seq : 0
  };
}

export function cleanStart(payload) {
  if (!plainObject(payload) || payloadSize(payload) > MAX_START) return null;
  if (!Array.isArray(payload.peers) || payload.peers.length < 1 || payload.peers.length > 4) return null;
  const peers = [];
  for (const peer of payload.peers) {
    const clean = cleanPresence(peer);
    if (!clean) return null;
    peers.push(clean);
  }
  return {peers, at: finite(payload.at, 0, 1e15) ? payload.at : 0};
}

function cleanSnapRow(row) {
  if (!plainObject(row) || payloadSize(row) > 700) return null;
  const id = cleanKartId(row.id);
  if (!id) return null;
  const nums = ["x", "y", "z", "yaw", "speed", "vy", "progress", "finishTime", "drift", "boost", "stun", "invincible", "frog"];
  for (const key of nums) {
    if (row[key] != null && !finite(row[key], -4000, 4000)) return null;
  }
  if (row.lap != null && !finite(row.lap, 0, 8)) return null;
  if (row.coins != null && !finite(row.coins, 0, 10)) return null;
  return {
    id,
    x: row.x, y: row.y, z: row.z, yaw: row.yaw, speed: row.speed,
    lap: row.lap, coins: row.coins, item: typeof row.item === "string" ? row.item.slice(0, 12) : null,
    finished: row.finished === true, finishTime: row.finishTime || 0,
    progress: row.progress
  };
}

export function cleanSnap(payload) {
  if (!plainObject(payload) || payloadSize(payload) > MAX_SNAP) return null;
  if (!Array.isArray(payload.karts) || payload.karts.length < 1 || payload.karts.length > 8) return null;
  const karts = [];
  for (const row of payload.karts) {
    const clean = cleanSnapRow(row);
    if (!clean) return null;
    karts.push(clean);
  }
  return {
    t: finite(payload.t, 0, 1e6) ? payload.t : 0,
    phase: payload.phase === "race" || payload.phase === "count" || payload.phase === "results" ? payload.phase : "",
    warpsOpen: payload.warpsOpen === true,
    karts
  };
}

function pushCapped(list, item) {
  list.push(item);
  if (list.length > MAX_QUEUE) list.splice(0, list.length - MAX_QUEUE);
}

export async function openRaceChannel(room, profile) {
  const code = cleanRoom(room);
  if (!code) return null;
  const id = cleanPeerId(profile?.id);
  if (!id) return null;
  try {
    const {createClient} = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    const {onlineConfig} = await import("../../online/config.js");
    const client = createClient(onlineConfig.url, onlineConfig.publicKey, {auth: {persistSession: false}});
    const channel = client.channel("big-thunder-race:" + code, {
      config: {broadcast: {self: false}, presence: {key: id}}
    });
    const inputs = [];
    const snaps = [];
    let start = null;
    const listeners = new Set();

    channel.on("broadcast", {event: "input"}, ({payload}) => {
      const clean = cleanInput(payload, id);
      if (clean) pushCapped(inputs, clean);
    });
    channel.on("broadcast", {event: "snap"}, ({payload}) => {
      const clean = cleanSnap(payload);
      if (clean) pushCapped(snaps, clean);
    });
    channel.on("broadcast", {event: "start"}, ({payload}) => {
      const clean = cleanStart(payload);
      if (clean) start = clean;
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
    await channel.track({
      id,
      name: cleanRacerLabel(profile.name, "Guest"),
      look: cleanLook(profile.look),
      at: Date.now()
    });

    function peers() {
      const state = channel.presenceState();
      const list = [];
      for (const key of Object.keys(state)) {
        const rows = state[key];
        if (!Array.isArray(rows) || rows.length > 4) continue;
        const clean = cleanPresence(rows[0]);
        if (!clean) continue;
        list.push(clean);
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
        const clean = cleanStart(payload);
        if (!clean) return;
        start = clean;
        channel.send({type: "broadcast", event: "start", payload: clean});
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
