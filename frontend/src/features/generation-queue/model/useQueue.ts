import { useQueueContext } from "./QueueProvider";

export function useQueue() {
  const context = useQueueContext();
  return context;
}
