import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import type { ShimmerProps, ShimmerGroupProps } from './types';

/**
 * Shimmer is a lightweight animated placeholder component.
 *
 * Use it as a placeholder while content is loading or waiting in the render queue.
 * Features a smooth gradient animation that indicates loading state to users.
 *
 * @example Basic usage
 * ```tsx
 * <Shimmer width={200} height={100} />
 * ```
 *
 * @example Custom styling
 * ```tsx
 * <Shimmer
 *   width="100%"
 *   height={48}
 *   borderRadius={24}
 *   backgroundColor="#E8E8E8"
 *   highlightColor="#F8F8F8"
 *   duration={1500}
 * />
 * ```
 */
export function Shimmer({
  width = '100%',
  height = 100,
  borderRadius = 8,
  backgroundColor = '#E0E0E0',
  highlightColor = '#F5F5F5',
  duration = 1000,
  style,
  animated = true,
}: ShimmerProps): React.JSX.Element {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) {
      animatedValue.setValue(0.5);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: duration,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: duration,
          useNativeDriver: false,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [animatedValue, duration, animated]);

  const interpolatedColor = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [backgroundColor, highlightColor, backgroundColor],
  });

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[
          styles.shimmer,
          {
            width,
            height,
            borderRadius,
            backgroundColor: interpolatedColor,
          },
        ]}
      />
    </View>
  );
}

/**
 * ShimmerGroup renders multiple shimmer placeholders in a row or column.
 *
 * Useful for representing lists or multiple loading items.
 *
 * @example Vertical list placeholder
 * ```tsx
 * <ShimmerGroup count={5} gap={16} />
 * ```
 *
 * @example Horizontal items
 * ```tsx
 * <ShimmerGroup
 *   count={3}
 *   direction="horizontal"
 *   shimmerProps={{ width: 80, height: 80, borderRadius: 40 }}
 * />
 * ```
 */
export function ShimmerGroup({
  count = 3,
  shimmerProps,
  gap = 12,
  direction = 'vertical',
  style,
}: ShimmerGroupProps): React.JSX.Element {
  const isHorizontal = direction === 'horizontal';

  return (
    <View
      style={[
        styles.group,
        isHorizontal ? styles.groupHorizontal : styles.groupVertical,
        { gap },
        style,
      ]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Shimmer key={index} {...shimmerProps} />
      ))}
    </View>
  );
}

/**
 * Pre-built shimmer templates for common UI patterns
 */
export const ShimmerTemplates = {
  /**
   * Card-like placeholder with title and description
   */
  Card: function ShimmerCard({
    style,
  }: {
    style?: ShimmerProps['style'];
  }): React.JSX.Element {
    return (
      <View style={[styles.card, style]}>
        <Shimmer width="100%" height={120} borderRadius={8} />
        <View style={styles.cardContent}>
          <Shimmer width="70%" height={20} borderRadius={4} />
          <Shimmer width="100%" height={14} borderRadius={4} />
          <Shimmer width="85%" height={14} borderRadius={4} />
        </View>
      </View>
    );
  },

  /**
   * List item placeholder with avatar and text
   */
  ListItem: function ShimmerListItem({
    style,
  }: {
    style?: ShimmerProps['style'];
  }): React.JSX.Element {
    return (
      <View style={[styles.listItem, style]}>
        <Shimmer width={48} height={48} borderRadius={24} />
        <View style={styles.listItemContent}>
          <Shimmer width="60%" height={16} borderRadius={4} />
          <Shimmer width="40%" height={12} borderRadius={4} />
        </View>
      </View>
    );
  },

  /**
   * Profile header placeholder
   */
  ProfileHeader: function ShimmerProfileHeader({
    style,
  }: {
    style?: ShimmerProps['style'];
  }): React.JSX.Element {
    return (
      <View style={[styles.profileHeader, style]}>
        <Shimmer width={80} height={80} borderRadius={40} />
        <View style={styles.profileContent}>
          <Shimmer width={150} height={20} borderRadius={4} />
          <Shimmer width={100} height={14} borderRadius={4} />
        </View>
      </View>
    );
  },

  /**
   * Text paragraph placeholder
   */
  Paragraph: function ShimmerParagraph({
    lines = 4,
    style,
  }: {
    lines?: number;
    style?: ShimmerProps['style'];
  }): React.JSX.Element {
    return (
      <View style={[styles.paragraph, style]}>
        {Array.from({ length: lines }).map((_, index) => (
          <Shimmer
            key={index}
            width={index === lines - 1 ? '70%' : '100%'}
            height={14}
            borderRadius={4}
          />
        ))}
      </View>
    );
  },
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  shimmer: {
    overflow: 'hidden',
  },
  group: {},
  groupVertical: {
    flexDirection: 'column',
  },
  groupHorizontal: {
    flexDirection: 'row',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  cardContent: {
    padding: 12,
    gap: 8,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  listItemContent: {
    flex: 1,
    gap: 6,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
  },
  profileContent: {
    gap: 8,
  },
  paragraph: {
    gap: 8,
  },
});
