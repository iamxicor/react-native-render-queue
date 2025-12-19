import React, {
  createContext,
  useContext,
  useCallback,
  useRef,
  useState,
  useMemo,
  type ReactNode,
} from 'react';
import type {
  RenderQueueConfig,
  RenderQueueContextValue,
  QueueItem,
} from './types';

const DEFAULT_CONFIG: Required<RenderQueueConfig> = {
  maxParallelRenders: 2,
  staggerDelay: 16,
  defaultPlaceholder: null,
  debug: false,
};

const RenderQueueContext = createContext<RenderQueueContextValue | null>(null);

/**
 * Hook to access the RenderQueue context
 * @throws Error if used outside of RenderQueueProvider
 */
export function useRenderQueue(): RenderQueueContextValue {
  const context = useContext(RenderQueueContext);
  if (!context) {
    throw new Error(
      'useRenderQueue must be used within a RenderQueueProvider. ' +
        'Wrap your component tree with <RenderQueueProvider>.'
    );
  }
  return context;
}

/**
 * Hook to safely access RenderQueue context (returns null if not in provider)
 */
export function useRenderQueueSafe(): RenderQueueContextValue | null {
  return useContext(RenderQueueContext);
}

interface RenderQueueProviderProps {
  /**
   * Configuration for the render queue
   */
  config?: RenderQueueConfig;

  /**
   * Children components
   */
  children: ReactNode;
}

/**
 * RenderQueueProvider manages a queue of components to render progressively.
 *
 * It ensures only a configurable number of components render at once,
 * preventing UI jank and improving perceived performance.
 *
 * @example
 * ```tsx
 * <RenderQueueProvider config={{ maxParallelRenders: 3, staggerDelay: 50 }}>
 *   <App />
 * </RenderQueueProvider>
 * ```
 */
export function RenderQueueProvider({
  config: userConfig,
  children,
}: RenderQueueProviderProps): React.JSX.Element {
  const config = useMemo(
    () => ({
      ...DEFAULT_CONFIG,
      ...userConfig,
    }),
    [userConfig]
  );

  // Queue state - using ref for mutable state to avoid re-renders
  const queueRef = useRef<Map<string, QueueItem>>(new Map());

  // Counter for currently rendering items
  const renderingCountRef = useRef(0);

  // Force re-render trigger
  const [, forceUpdate] = useState(0);
  const triggerUpdate = useCallback(() => forceUpdate((n) => n + 1), []);

  // Timer refs for stagger delay
  const staggerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const log = useCallback(
    (message: string, data?: unknown) => {
      if (config.debug) {
        console.log(`[RenderQueue] ${message}`, data ?? '');
      }
    },
    [config.debug]
  );

  const processQueue = useCallback(() => {
    const queue = queueRef.current;
    const maxParallel = config.maxParallelRenders;

    // Get all queued items sorted by priority and timestamp
    const queuedItems = Array.from(queue.values())
      .filter((item) => item.status === 'queued')
      .sort((a, b) => {
        // First sort by priority (lower = higher priority)
        if (a.priority !== b.priority) {
          return a.priority - b.priority;
        }
        // Then by timestamp (earlier = higher priority)
        return a.timestamp - b.timestamp;
      });

    log('Processing queue', {
      queuedItems: queuedItems.length,
      rendering: renderingCountRef.current,
      maxParallel,
    });

    // Start rendering items up to the max parallel limit
    while (
      renderingCountRef.current < maxParallel &&
      queuedItems.length > 0
    ) {
      const item = queuedItems.shift();
      if (item) {
        item.status = 'rendering';
        renderingCountRef.current++;
        log(`Starting render for ${item.id}`, {
          priority: item.priority,
          renderingCount: renderingCountRef.current,
        });
      }
    }

    triggerUpdate();
  }, [config.maxParallelRenders, log, triggerUpdate]);

  const scheduleQueueProcess = useCallback(() => {
    if (staggerTimerRef.current) {
      clearTimeout(staggerTimerRef.current);
    }

    if (config.staggerDelay > 0) {
      staggerTimerRef.current = setTimeout(() => {
        processQueue();
      }, config.staggerDelay);
    } else {
      processQueue();
    }
  }, [config.staggerDelay, processQueue]);

  const register = useCallback(
    (id: string, priority: number) => {
      const queue = queueRef.current;

      if (queue.has(id)) {
        log(`Item ${id} already registered`);
        return;
      }

      const item: QueueItem = {
        id,
        priority,
        status: 'queued',
        timestamp: Date.now(),
      };

      queue.set(id, item);
      log(`Registered item ${id}`, { priority });

      scheduleQueueProcess();
    },
    [log, scheduleQueueProcess]
  );

  const unregister = useCallback(
    (id: string) => {
      const queue = queueRef.current;
      const item = queue.get(id);

      if (item) {
        if (item.status === 'rendering') {
          renderingCountRef.current = Math.max(
            0,
            renderingCountRef.current - 1
          );
        }
        queue.delete(id);
        log(`Unregistered item ${id}`);

        // Process queue in case there are waiting items
        scheduleQueueProcess();
      }
    },
    [log, scheduleQueueProcess]
  );

  const shouldRender = useCallback((id: string): boolean => {
    const item = queueRef.current.get(id);
    if (!item) return false;
    return item.status === 'rendering' || item.status === 'rendered';
  }, []);

  const markRendered = useCallback(
    (id: string) => {
      const item = queueRef.current.get(id);
      if (item && item.status === 'rendering') {
        item.status = 'rendered';
        renderingCountRef.current = Math.max(0, renderingCountRef.current - 1);
        log(`Item ${id} rendered`, {
          renderingCount: renderingCountRef.current,
        });

        // Process next items in queue
        scheduleQueueProcess();
      }
    },
    [log, scheduleQueueProcess]
  );

  const getQueueStatus = useCallback((): QueueItem[] => {
    return Array.from(queueRef.current.values());
  }, []);

  const contextValue = useMemo<RenderQueueContextValue>(
    () => ({
      register,
      unregister,
      shouldRender,
      markRendered,
      getQueueStatus,
      defaultPlaceholder: config.defaultPlaceholder,
      config,
    }),
    [
      register,
      unregister,
      shouldRender,
      markRendered,
      getQueueStatus,
      config,
    ]
  );

  return (
    <RenderQueueContext.Provider value={contextValue}>
      {children}
    </RenderQueueContext.Provider>
  );
}

export { RenderQueueContext };
