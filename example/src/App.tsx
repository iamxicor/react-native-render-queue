import React, { useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import {
  RenderQueueProvider,
  RenderQueueItem,
  Shimmer,
  ShimmerGroup,
  ShimmerTemplates,
  useRenderQueue,
} from 'react-native-render-queue';

// Simulated heavy component
function HeavyCard({
  title,
  color,
  delay = 500,
}: {
  title: string;
  color: string;
  delay?: number;
}) {
  const [loaded, setLoaded] = useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!loaded) {
    return (
      <View style={[styles.card, { backgroundColor: color, opacity: 0.5 }]}>
        <Text style={styles.cardTitle}>Loading {title}...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: color }]}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardDescription}>
        This component simulates expensive rendering with a {delay}ms delay.
      </Text>
    </View>
  );
}

// Queue status monitor
function QueueMonitor() {
  const { getQueueStatus } = useRenderQueue();
  const status = getQueueStatus();

  const queued = status.filter((item) => item.status === 'queued').length;
  const rendering = status.filter((item) => item.status === 'rendering').length;
  const rendered = status.filter((item) => item.status === 'rendered').length;

  return (
    <View style={styles.monitor}>
      <Text style={styles.monitorTitle}>Queue Status</Text>
      <View style={styles.monitorRow}>
        <View style={[styles.monitorItem, { backgroundColor: '#FFF3E0' }]}>
          <Text style={styles.monitorValue}>{queued}</Text>
          <Text style={styles.monitorLabel}>Queued</Text>
        </View>
        <View style={[styles.monitorItem, { backgroundColor: '#E3F2FD' }]}>
          <Text style={styles.monitorValue}>{rendering}</Text>
          <Text style={styles.monitorLabel}>Rendering</Text>
        </View>
        <View style={[styles.monitorItem, { backgroundColor: '#E8F5E9' }]}>
          <Text style={styles.monitorValue}>{rendered}</Text>
          <Text style={styles.monitorLabel}>Done</Text>
        </View>
      </View>
    </View>
  );
}

// Main demo content
function DemoContent() {
  return (
    <ScrollView style={styles.scrollView}>
      <QueueMonitor />

      <Text style={styles.sectionTitle}>Progressive Rendering Demo</Text>
      <Text style={styles.sectionDescription}>
        Cards below render 2 at a time with shimmer placeholders
      </Text>

      {/* Priority 0 - renders first */}
      <RenderQueueItem
        priority={0}
        placeholder={<Shimmer height={120} borderRadius={12} />}
        onRenderStart={() => console.log('Card 1 started')}
        onRenderComplete={() => console.log('Card 1 complete')}
      >
        <HeavyCard title="Priority 0 - Card 1" color="#FFCDD2" delay={300} />
      </RenderQueueItem>

      <RenderQueueItem
        priority={0}
        placeholder={<Shimmer height={120} borderRadius={12} />}
      >
        <HeavyCard title="Priority 0 - Card 2" color="#F8BBD9" delay={400} />
      </RenderQueueItem>

      {/* Priority 1 - renders after priority 0 */}
      <RenderQueueItem
        priority={1}
        placeholder={<Shimmer height={120} borderRadius={12} />}
      >
        <HeavyCard title="Priority 1 - Card 3" color="#E1BEE7" delay={350} />
      </RenderQueueItem>

      <RenderQueueItem
        priority={1}
        placeholder={<Shimmer height={120} borderRadius={12} />}
      >
        <HeavyCard title="Priority 1 - Card 4" color="#D1C4E9" delay={450} />
      </RenderQueueItem>

      {/* Priority 2 - renders last */}
      <RenderQueueItem
        priority={2}
        placeholder={<Shimmer height={120} borderRadius={12} />}
      >
        <HeavyCard title="Priority 2 - Card 5" color="#C5CAE9" delay={500} />
      </RenderQueueItem>

      <RenderQueueItem
        priority={2}
        placeholder={<Shimmer height={120} borderRadius={12} />}
      >
        <HeavyCard title="Priority 2 - Card 6" color="#BBDEFB" delay={400} />
      </RenderQueueItem>

      <Text style={styles.sectionTitle}>Shimmer Templates</Text>

      <View style={styles.templateSection}>
        <Text style={styles.templateLabel}>ShimmerTemplates.Card</Text>
        <ShimmerTemplates.Card />
      </View>

      <View style={styles.templateSection}>
        <Text style={styles.templateLabel}>ShimmerTemplates.ListItem</Text>
        <ShimmerTemplates.ListItem />
        <ShimmerTemplates.ListItem />
        <ShimmerTemplates.ListItem />
      </View>

      <View style={styles.templateSection}>
        <Text style={styles.templateLabel}>ShimmerTemplates.ProfileHeader</Text>
        <ShimmerTemplates.ProfileHeader />
      </View>

      <View style={styles.templateSection}>
        <Text style={styles.templateLabel}>ShimmerTemplates.Paragraph</Text>
        <ShimmerTemplates.Paragraph lines={4} />
      </View>

      <View style={styles.templateSection}>
        <Text style={styles.templateLabel}>ShimmerGroup (Horizontal)</Text>
        <ShimmerGroup
          count={4}
          direction="horizontal"
          shimmerProps={{ width: 70, height: 70, borderRadius: 35 }}
          gap={16}
        />
      </View>

      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

export default function App() {
  const [key, setKey] = useState(0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>RenderQueue Demo</Text>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={() => setKey((k) => k + 1)}
        >
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <RenderQueueProvider
        key={key}
        config={{
          maxParallelRenders: 2,
          staggerDelay: 100,
          debug: true,
        }}
      >
        <DemoContent />
      </RenderQueueProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#6200EE',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  resetButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  resetButtonText: {
    color: '#6200EE',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  monitor: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  monitorTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  monitorRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  monitorItem: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    minWidth: 80,
  },
  monitorValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  monitorLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#333',
  },
  templateSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  templateLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
    fontFamily: 'monospace',
  },
});
