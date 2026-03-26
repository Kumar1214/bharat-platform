// src/utils/performance.ts
import React, { useMemo, useCallback } from 'react';

/**
 * Memoizes a component to prevent unnecessary re-renders
 * @param Component Component to memoize
 * @param propsAreEqual Function to determine if props are equal
 * @returns Memoized component
 */
export const memoizeComponent = <T extends Record<string, any>>(
  Component: React.ComponentType<T>,
  propsAreEqual?: (prevProps: T, nextProps: T) => boolean
): React.MemoExoticComponent<React.FunctionComponent<T>> => {
  return React.memo(Component, propsAreEqual) as any;
};

/**
 * Debounces a function call
 * @param func Function to debounce
 * @param delay Delay in milliseconds
 * @returns Debounced function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Throttles a function call
 * @param func Function to throttle
 * @param limit Time limit in milliseconds
 * @returns Throttled function
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * Hook to use debounced value
 * @param value Value to debounce
 * @param delay Delay in milliseconds
 * @returns Debounced value
 */
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Hook to use throttled callback
 * @param callback Callback to throttle
 * @param delay Delay in milliseconds
 * @returns Throttled callback
 */
export const useThrottleCallback = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const throttledCallback = React.useRef<T | null>(null);
  const lastExecTime = React.useRef<number>(0);

  return React.useCallback(((...args: any[]) => {
    const now = Date.now();

    if (!throttledCallback.current) {
      throttledCallback.current = callback;
    }

    if (now - lastExecTime.current >= delay) {
      throttledCallback.current.apply(null, args);
      lastExecTime.current = now;
    }
  }) as T, [callback, delay]);
};

/**
 * Lazy loads a component with React.lazy
 * @param importFunc Import function for the component
 * @returns Lazy loaded component
 */
export const lazyLoadComponent = <T extends React.ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> => {
  return React.lazy(importFunc);
};

/**
 * Creates a memoized value with custom equality function
 * @param factory Function to create the value
 * @param deps Dependency array
 * @param isEqual Equality function to compare values
 * @returns Memoized value
 */
export const useMemoWithEquals = <T>(
  factory: () => T,
  deps: React.DependencyList,
  isEqual: (a: T, b: T) => boolean
): T => {
  const ref = React.useRef<T>(null as any);
  const prevDeps = React.useRef<React.DependencyList>([]);

  const hasChanged = !prevDeps.current || deps.some((dep, i) => prevDeps.current![i] !== dep);

  if (hasChanged || !ref.current) {
    const newValue = factory();
    if (!ref.current || !isEqual(ref.current, newValue)) {
      ref.current = newValue;
    }
    prevDeps.current = deps;
  }

  return ref.current!;
};

/**
 * Hook to measure performance of a function
 * @param fn Function to measure
 * @param name Name for the measurement
 * @returns Function wrapped with performance measurement
 */
export const usePerformanceMeasure = <T extends (...args: any[]) => any>(
  fn: T,
  name: string
): T => {
  return useCallback((...args: Parameters<T>): ReturnType<T> => {
    const start = performance.now();
    const result = fn(...args);
    const end = performance.now();

    console.debug(`${name} took ${end - start} milliseconds`);

    return result;
  }, [fn, name]) as T;
};

/**
 * Hook to detect slow rendering components
 * @param componentName Name of the component
 * @param renderTimeThreshold Threshold in milliseconds
 */
export const useSlowRenderDetector = (
  componentName: string,
  renderTimeThreshold: number = 16
): void => {
  const startTime = React.useRef<number>(0);

  React.useLayoutEffect(() => {
    startTime.current = performance.now();
  });

  React.useEffect(() => {
    const endTime = performance.now();
    const renderTime = endTime - startTime.current;

    if (renderTime > renderTimeThreshold) {
      console.warn(
        `${componentName} rendered slowly: ${Math.round(renderTime)}ms (threshold: ${renderTimeThreshold}ms)`
      );
    }
  });
};

/**
 * Hook to implement virtual scrolling for large lists
 * @param items Array of items to render
 * @param itemHeight Height of each item in pixels
 * @param containerHeight Height of the scroll container in pixels
 * @returns Object with visible items and scroll handlers
 */
export const useVirtualScroll = <T>(
  items: T[],
  itemHeight: number,
  containerHeight: number
) => {
  const [scrollTop, setScrollTop] = React.useState(0);

  const visibleStartIndex = Math.max(0, Math.floor(scrollTop / itemHeight));
  const visibleEndIndex = Math.min(
    items.length - 1,
    Math.floor((scrollTop + containerHeight) / itemHeight)
  );

  const visibleItems = useMemo(
    () => items.slice(visibleStartIndex, visibleEndIndex + 1),
    [items, visibleStartIndex, visibleEndIndex]
  );

  const handleScroll = useCallback((e: React.UIEvent<HTMLElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const totalHeight = items.length * itemHeight;
  const offsetY = visibleStartIndex * itemHeight;

  return {
    visibleItems,
    totalHeight,
    offsetY,
    handleScroll
  };
};