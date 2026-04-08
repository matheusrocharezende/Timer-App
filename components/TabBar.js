import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function TabBar({ activeTab, onTabChange }) {
  return (
    <View style={styles.container}>
      <TabButton
        label="Timer"
        isActive={activeTab === 'timer'}
        onPress={() => onTabChange('timer')}
      />
      <TabButton
        label="Cronômetro"
        isActive={activeTab === 'stopwatch'}
        onPress={() => onTabChange('stopwatch')}
      />
    </View>
  );
}

function TabButton({ label, isActive, onPress }) {
  return (
    <TouchableOpacity style={styles.tabButton} onPress={onPress} activeOpacity={0.7}>
      <Text style={[styles.label, isActive && styles.labelActive]}>{label}</Text>
      {isActive && <View style={styles.activeDot} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 8,
  },
  tabButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 100,
    backgroundColor: '#1A1A1A',
    position: 'relative',
  },
  label: {
    fontFamily: 'Barlow_500Medium',
    fontSize: 15,
    color: '#5A5A5A',
    letterSpacing: 0.2,
  },
  labelActive: {
    color: '#FFFFFF',
  },
  activeDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#E8322A',
    borderWidth: 1.5,
    borderColor: '#0D0D0D',
  },
});
