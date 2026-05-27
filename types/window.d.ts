import type { LiveCommentDeskAPI } from "../electron/preload";

declare global {
  interface Window {
    liveCommentDesk?: LiveCommentDeskAPI;
  }
}

export {};
