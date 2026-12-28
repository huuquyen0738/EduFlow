"use client";

import { useSyncExternalStore } from "react";
import {
  getNeuralTtsServerStatus,
  getNeuralTtsStatus,
  subscribeNeuralTts,
  type NeuralTtsStatus,
} from "./index";

/** Theo dõi trạng thái tải / khởi động giọng đọc tự nhiên trên thiết bị. */
export function useNeuralTtsStatus(): NeuralTtsStatus {
  return useSyncExternalStore(
    subscribeNeuralTts,
    getNeuralTtsStatus,
    getNeuralTtsServerStatus,
  );
}
