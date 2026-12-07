import { useEffect, useState } from "react";
import type { LbItem } from "../pages/Lightbox";

export const COMMAND_EVENT = "ikova:agent";
export const CLOSE_ROOM_EVENT = "ikova:close-room";
const ROOM_EVENT = "ikova:open-room";
const FILTER_EVENT = "ikova:filter";

export interface RoomRequest { title: string; src: string; pin?: LbItem }
let pending: RoomRequest | undefined;
const filters = new Map<string, { srcs: Set<string>; label: string }>();

export function openAgent(prompt = "", service?: string, reference?: string, quick = false) {
  window.dispatchEvent(new CustomEvent(COMMAND_EVENT, { detail: { prompt, service, reference, quick } }));
}

export function requestRoom(request: RoomRequest) {
  pending = request;
  window.dispatchEvent(new Event(ROOM_EVENT));
  window.setTimeout(() => { if (pending === request) pending = undefined; }, 5000);
}

export function useRoomRequest(title: string, apply: (request: RoomRequest) => boolean) {
  useEffect(() => {
    const receive = () => {
      const request = pending;
      if (request?.title === title && apply(request) && pending === request) pending = undefined;
    };
    receive();
    window.addEventListener(ROOM_EVENT, receive);
    return () => window.removeEventListener(ROOM_EVENT, receive);
  }, [title, apply]);
}

export function filterWall(key: string, srcs?: string[], label = "") {
  if (srcs) filters.set(key, { srcs: new Set(srcs), label });
  else filters.delete(key);
  window.dispatchEvent(new Event(FILTER_EVENT));
}

export function useWallFilter(key: string) {
  const [filter, setFilter] = useState(() => filters.get(key));
  useEffect(() => {
    const read = () => setFilter(filters.get(key));
    read();
    window.addEventListener(FILTER_EVENT, read);
    return () => window.removeEventListener(FILTER_EVENT, read);
  }, [key]);
  return filter;
}
