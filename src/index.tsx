/**
 * react-native-render-queue
 *
 * A performant render queue library for React Native that controls
 * component rendering with configurable parallelism and shimmer placeholders.
 *
 * @packageDocumentation
 */

// Context and Provider
export {
  RenderQueueProvider,
  useRenderQueue,
  useRenderQueueSafe,
  RenderQueueContext,
} from './RenderQueueContext';

// Queue Item Component
export { RenderQueueItem, useQueuedRender } from './RenderQueueItem';

// Shimmer/Placeholder Components
export { Shimmer, ShimmerGroup, ShimmerTemplates } from './Shimmer';

// Types
export type {
  RenderQueueConfig,
  RenderQueueItemProps,
  RenderQueueContextValue,
  QueueItem,
  ShimmerProps,
  ShimmerGroupProps,
} from './types';
