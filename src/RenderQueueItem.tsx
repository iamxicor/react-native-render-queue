import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import { View } from 'react-native';
import { useRenderQueueSafe } from './RenderQueueContext';
import type { RenderQueueItemProps } from './types';

// Simple ID generator
let idCounter = 0;
function generateId(): string {
  return `rq-item-${++idCounter}`;
}

/**
 * RenderQueueItem wraps a component to be rendered progressively.
 *
 * Components wrapped in RenderQueueItem will wait in a queue and render
 * when their turn comes, based on priority and the maxParallelRenders config.
 *
 * @example
 * ```tsx
 * <RenderQueueItem priority={1} placeholder={<Shimmer />}>
 *   <ExpensiveComponent />
 * </RenderQueueItem>
 * ```
 *
 * @example With immediate rendering for critical content
 * ```tsx
 * <RenderQueueItem immediate>
 *   <HeaderComponent />
 * </RenderQueueItem>
 * ```
 */
export function RenderQueueItem({
  children,
  priority = 0,
  placeholder,
  onRenderStart,
  onRenderComplete,
  style,
  id: providedId,
  immediate = false,
}: RenderQueueItemProps): React.JSX.Element {
  // Generate or use provided ID
  const idRef = useRef<string>(providedId || generateId());
  const id = idRef.current;

  // Track if we've already notified render start
  const hasNotifiedStartRef = useRef(false);
  const hasNotifiedCompleteRef = useRef(false);

  // Try to get context - might be null if not wrapped in provider
  const context = useRenderQueueSafe();

  // If immediate or no context, render immediately
  const shouldRenderImmediately = immediate || !context;

  // Memoize the render decision
  const canRender = useMemo(() => {
    if (shouldRenderImmediately) return true;
    return context?.shouldRender(id) ?? true;
  }, [shouldRenderImmediately, context, id]);

  // Register with queue on mount
  useEffect(() => {
    if (shouldRenderImmediately || !context) return;

    context.register(id, priority);

    return () => {
      context.unregister(id);
    };
  }, [id, priority, context, shouldRenderImmediately]);

  // Handle render start callback
  useEffect(() => {
    if (canRender && !hasNotifiedStartRef.current) {
      hasNotifiedStartRef.current = true;
      onRenderStart?.();
    }
  }, [canRender, onRenderStart]);

  // Handle render complete and mark as rendered
  const handleLayout = useCallback(() => {
    if (canRender && !hasNotifiedCompleteRef.current && context) {
      hasNotifiedCompleteRef.current = true;
      context.markRendered(id);
      onRenderComplete?.();
    } else if (canRender && !hasNotifiedCompleteRef.current && !context) {
      // No context, just trigger callback
      hasNotifiedCompleteRef.current = true;
      onRenderComplete?.();
    }
  }, [canRender, context, id, onRenderComplete]);

  // Determine what placeholder to show
  const placeholderContent = useMemo(() => {
    if (placeholder !== undefined) {
      return placeholder;
    }
    return context?.defaultPlaceholder ?? null;
  }, [placeholder, context?.defaultPlaceholder]);

  // Render placeholder or children
  if (!canRender) {
    return <View style={style}>{placeholderContent}</View>;
  }

  return (
    <View style={style} onLayout={handleLayout}>
      {children}
    </View>
  );
}

/**
 * Hook to manually control render queue registration.
 *
 * Useful for custom components that need fine-grained control
 * over when they register/unregister from the queue.
 *
 * @example
 * ```tsx
 * function CustomComponent() {
 *   const { isReady, markComplete } = useQueuedRender({
 *     id: 'my-component',
 *     priority: 1,
 *   });
 *
 *   useEffect(() => {
 *     if (isReady) {
 *       // Do expensive work
 *       markComplete();
 *     }
 *   }, [isReady]);
 *
 *   if (!isReady) return <Shimmer />;
 *   return <ActualContent />;
 * }
 * ```
 */
export function useQueuedRender(options: {
  id?: string;
  priority?: number;
  immediate?: boolean;
}): {
  isReady: boolean;
  markComplete: () => void;
  queuePosition: number;
} {
  const { id: providedId, priority = 0, immediate = false } = options;

  const idRef = useRef<string>(providedId || generateId());
  const id = idRef.current;

  const context = useRenderQueueSafe();

  // Register on mount
  useEffect(() => {
    if (immediate || !context) return;

    context.register(id, priority);

    return () => {
      context.unregister(id);
    };
  }, [id, priority, context, immediate]);

  const isReady = useMemo(() => {
    if (immediate || !context) return true;
    return context.shouldRender(id);
  }, [immediate, context, id]);

  const markComplete = useCallback(() => {
    context?.markRendered(id);
  }, [context, id]);

  const queuePosition = useMemo(() => {
    if (!context) return 0;
    const status = context.getQueueStatus();
    const index = status.findIndex((item) => item.id === id);
    return index === -1 ? 0 : index;
  }, [context, id]);

  return { isReady, markComplete, queuePosition };
}
