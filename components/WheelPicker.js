import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';

const ITEM_HEIGHT = 64;
const VISIBLE_ITEMS = 3;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

export default function WheelPicker({ items, selectedIndex, onIndexChange, label }) {
  const scrollRef = useRef(null);
  const isScrolling = useRef(false);

  const scrollToIndex = useCallback(
    (index, animated = true) => {
      scrollRef.current?.scrollTo({
        y: index * ITEM_HEIGHT,
        animated,
      });
    },
    []
  );

  const handleScrollEnd = useCallback(
    (event) => {
      const y = event.nativeEvent.contentOffset.y;
      const index = Math.round(y / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(index, items.length - 1));
      scrollToIndex(clamped);
      if (clamped !== selectedIndex) {
        onIndexChange(clamped);
      }
    },
    [items.length, selectedIndex, onIndexChange, scrollToIndex]
  );

  return (
    <View style={styles.container}>
      {/* Neighbour item above (dimmed) label */}
      <View style={styles.labelRow}>
        <Text style={styles.unitLabel}>{label}</Text>
      </View>

      <View style={styles.pickerWrapper}>
        {/* Selection highlight */}
        <View style={styles.selectionIndicator} pointerEvents="none" />

        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onScrollEndDrag={handleScrollEnd}
          onMomentumScrollEnd={handleScrollEnd}
          onLayout={() => {
            // Scroll to selected index on mount without animation
            setTimeout(() => scrollToIndex(selectedIndex, false), 50);
          }}
        >
          {items.map((item, index) => {
            const isSelected = index === selectedIndex;
            const distance = Math.abs(index - selectedIndex);
            const opacity = distance === 0 ? 1 : distance === 1 ? 0.35 : 0.12;
            const scale = isSelected ? 1 : 0.85;

            return (
              <View key={index} style={styles.item}>
                <Text
                  style={[
                    styles.itemText,
                    { opacity, transform: [{ scale }] },
                    isSelected && styles.itemTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 90,
  },
  labelRow: {
    height: 24,
    justifyContent: 'center',
    marginBottom: 4,
  },
  unitLabel: {
    fontFamily: 'Barlow_400Regular',
    fontSize: 12,
    color: '#555',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  pickerWrapper: {
    height: PICKER_HEIGHT,
    overflow: 'hidden',
    position: 'relative',
  },
  selectionIndicator: {
    position: 'absolute',
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#2C2C2C',
    zIndex: 1,
  },
  scroll: {
    flex: 1,
  },
  item: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    fontFamily: 'Barlow_300Light',
    fontSize: 48,
    color: '#FFFFFF',
  },
  itemTextSelected: {
    fontFamily: 'Barlow_300Light',
  },
});
