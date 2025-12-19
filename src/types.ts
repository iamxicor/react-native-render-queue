import type { ReactNode } from 'react';
import type { ViewStyle, StyleProp } from 'react-native';

/**
 * Configuration for the RenderQueue provider
 */
export interface RenderQueueConfig {
  /**
   * Maximum number of components to render in parallel
   * @default 2
   */
  maxParallelRenders?: number;

  /**
   * Delay (in ms) between starting each component render
   * Helps prevent frame drops by staggering renders
   * @default 16 (approximately one frame at 60fps)
   */
  staggerDelay?: number;

  /**
   * Default placeholder component to show while waiting in queue
   * Can be overridden per RenderQueueItem
   */
  defaultPlaceholder?: ReactNode;

  /**
   * Enable debug logging for render queue events
   * @default false
   */
  debug?: boolean;
}

/**
 * Props for RenderQueueItem component
 */
export interface RenderQueueItemProps {
  /**
   * The children to render when this item's turn comes
   */
  children: ReactNode;

  /**
   * Priority in the queue (lower number = higher priority)
   * Items with same priority render in order of mounting
   * @default 0
   */
  priority?: number;

  /**
   * Custom placeholder to show while waiting in queue
   * Overrides the default placeholder from RenderQueueConfig
   */
  placeholder?: ReactNode;

  /**
   * Callback fired when the component starts rendering
   */
  onRenderStart?: () => void;

  /**
   * Callback fired when the component finishes rendering
   */
  onRenderComplete?: () => void;

  /**
   * Style for the container view
   */
  style?: StyleProp<ViewStyle>;

  /**
   * Unique identifier for this queue item
   * Auto-generated if not provided
   */
  id?: string;

  /**
   * If true, renders immediately without waiting in queue
   * Useful for critical above-the-fold content
   * @default false
   */
  immediate?: boolean;
}

/**
 * Internal queue item state
 */
export interface QueueItem {
  id: string;
  priority: number;
  status: 'queued' | 'rendering' | 'rendered';
  timestamp: number;
}

/**
 * Context value for RenderQueue
 */
export interface RenderQueueContextValue {
  /**
   * Register a new item in the queue
   */
  register: (id: string, priority: number) => void;

  /**
   * Unregister an item from the queue
   */
  unregister: (id: string) => void;

  /**
   * Check if an item should render
   */
  shouldRender: (id: string) => boolean;

  /**
   * Mark an item as rendered
   */
  markRendered: (id: string) => void;

  /**
   * Get the current queue status
   */
  getQueueStatus: () => QueueItem[];

  /**
   * Default placeholder from config
   */
  defaultPlaceholder?: ReactNode;

  /**
   * Current configuration
   */
  config: RenderQueueConfig;
}

/**
 * Props for the Shimmer placeholder component
 */
export interface ShimmerProps {
  /**
   * Width of the shimmer placeholder
   * @default '100%'
   */
  width?: number | string;

  /**
   * Height of the shimmer placeholder
   * @default 100
   */
  height?: number | string;

  /**
   * Border radius for the shimmer
   * @default 8
   */
  borderRadius?: number;

  /**
   * Background color of the shimmer
   * @default '#E0E0E0'
   */
  backgroundColor?: string;

  /**
   * Highlight/shimmer color
   * @default '#F5F5F5'
   */
  highlightColor?: string;

  /**
   * Duration of one shimmer animation cycle in ms
   * @default 1000
   */
  duration?: number;

  /**
   * Custom style for the shimmer container
   */
  style?: StyleProp<ViewStyle>;

  /**
   * Enable/disable animation
   * @default true
   */
  animated?: boolean;
}

/**
 * Props for ShimmerGroup - renders multiple shimmer placeholders
 */
export interface ShimmerGroupProps {
  /**
   * Number of shimmer items to render
   * @default 3
   */
  count?: number;

  /**
   * Props to pass to each Shimmer component
   */
  shimmerProps?: Omit<ShimmerProps, 'style'>;

  /**
   * Gap between shimmer items
   * @default 12
   */
  gap?: number;

  /**
   * Layout direction
   * @default 'vertical'
   */
  direction?: 'horizontal' | 'vertical';

  /**
   * Style for the container
   */
  style?: StyleProp<ViewStyle>;
}
