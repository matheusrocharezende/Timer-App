import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const PAD = (n) => String(n).padStart(2, '0');

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return { minutes, seconds };
}

export default function StopwatchScreen({ onTabChange }) {
  // 'idle' | 'running'
  const [phase, setPhase] = useState('idle');
  const [elapsed, setElapsed] = useState(0);

  const startTimeRef = useRef(null);
  const accumulatedRef = useRef(0);
  const rafRef = useRef(null);

  const tick = useCallback(() => {
    setElapsed(accumulatedRef.current + (Date.now() - startTimeRef.current));
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const start = useCallback(() => {
    startTimeRef.current = Date.now();
    rafRef.current = requestAnimationFrame(tick);
    setPhase('running');
  }, [tick]);

  const reset = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    accumulatedRef.current = 0;
    startTimeRef.current = null;
    setElapsed(0);
    setPhase('idle');
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // Left button: start when idle, reset when running
  const handleLeftButton = () => {
    if (phase === 'idle') {
      start();
    } else {
      reset();
    }
  };

  const { minutes, seconds } = formatTime(elapsed);

  return (
    <SafeAreaView style={styles.container}>
      {/* Display area */}
      <View style={styles.displayArea}>
        <View style={styles.titleRow}>
          <Text style={styles.titleText}>STOPWATCH</Text>
          <View style={styles.titleDot} />
        </View>

        <View style={styles.timeDisplay}>
          <Text style={[styles.timeText, styles.timeSegment, styles.timeRight]}>{PAD(minutes)}</Text>
          <Text style={[styles.timeText, styles.colonText]}>:</Text>
          <Text style={[styles.timeText, styles.timeSegment, styles.timeLeft]}>{PAD(seconds)}</Text>
        </View>
      </View>

      {/* Bottom panel */}
      <View style={styles.panelWrapper}>
        <View style={styles.panel}>
          {/* Left: action button (play / reset) */}
          <TouchableOpacity
            style={styles.leftButton}
            onPress={handleLeftButton}
            activeOpacity={0.75}
          >
            <View style={styles.leftIcons}>
              {/* Play triangle */}
              <View style={styles.playTriangle} />
              {/* X cross */}
              <View style={styles.xIcon}>
                <View style={[styles.xBar, { transform: [{ rotate: '45deg' }] }]} />
                <View style={[styles.xBar, { transform: [{ rotate: '-45deg' }], position: 'absolute' }]} />
              </View>
            </View>
          </TouchableOpacity>

          {/* Right: navigation buttons */}
          <View style={styles.rightPanel}>
            {/* Stopwatch nav — active */}
            <TouchableOpacity
              style={styles.navTopButton}
              onPress={() => onTabChange('stopwatch')}
              activeOpacity={0.7}
            >
              <View style={styles.navActiveDot} />
              <MaterialCommunityIcons name="timer-refresh-outline" size={22} color="#666" />
            </TouchableOpacity>

            {/* Timer nav */}
            <TouchableOpacity
              style={styles.navBottomButton}
              onPress={() => onTabChange('timer')}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="timer-outline" size={22} color="#666" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  displayArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    fontFamily: 'Barlow_600SemiBold_Italic',
    fontSize: 16,
    color: '#fff',
    letterSpacing: 0.5,
  },
  titleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8322A',
  },
  timeDisplay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontFamily: 'Barlow_600SemiBold_Italic',
    fontSize: 120,
    color: '#fff',
    lineHeight: 140,
  },
  timeSegment: {
    width: 140,
  },
  timeRight: {
    textAlign: 'right',
  },
  timeLeft: {
    textAlign: 'left',
  },
  colonText: {
    textAlign: 'center',
    width: 44,
    marginTop: -8,
  },

  // Bottom panel
  panelWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  panel: {
    height: 272,
    flexDirection: 'row',
    padding: 8,
    gap: 8,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 42,
    borderBottomRightRadius: 42,
    backgroundColor: '#000',
  },

  // Left action button
  leftButton: {
    flex: 1,
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#2d2d2d',
    borderTopLeftRadius: 34,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderBottomLeftRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  playTriangle: {
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderLeftWidth: 17,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#fff',
    marginLeft: 3,
  },
  xIcon: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xBar: {
    width: 18,
    height: 2,
    backgroundColor: '#fff',
    borderRadius: 1,
  },

  // Right navigation panel
  rightPanel: {
    flex: 1,
    gap: 8,
  },
  navTopButton: {
    flex: 1,
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#2d2d2d',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 34,
    borderBottomRightRadius: 8,
    borderBottomLeftRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBottomButton: {
    flex: 1,
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#2d2d2d',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 34,
    borderBottomLeftRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navActiveDot: {
    position: 'absolute',
    top: 10,
    left: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E8322A',
  },
});
