import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Easing,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import WheelPicker from '../components/WheelPicker';

const PAD = (n) => String(n).padStart(2, '0');
const HOURS = Array.from({ length: 100 }, (_, i) => PAD(i));
const MINUTES = Array.from({ length: 60 }, (_, i) => PAD(i));
const SECONDS = Array.from({ length: 60 }, (_, i) => PAD(i));

// Single row in the drum display
function DrumRow({ seconds, opacity, showHours }) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  return (
    <View style={[drumStyles.row, { opacity }]}>
      {showHours && (
        <>
          <Text style={[drumStyles.digit]}>{Math.floor(h / 10)}</Text>
          <Text style={[drumStyles.digit]}>{h % 10}</Text>
          <Text style={drumStyles.colon}>:</Text>
        </>
      )}
      <Text style={drumStyles.digit}>{Math.floor(m / 10)}</Text>
      <Text style={drumStyles.digit}>{m % 10}</Text>
      <Text style={drumStyles.colon}>:</Text>
      <Text style={drumStyles.digit}>{Math.floor(s / 10)}</Text>
      <Text style={drumStyles.digit}>{s % 10}</Text>
    </View>
  );
}

const drumStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  digit: {
    fontFamily: 'Barlow_600SemiBold_Italic',
    fontSize: 120,
    color: '#fff',
    lineHeight: 140,
    width: 67,
    textAlign: 'center',
  },
  colon: {
    fontFamily: 'Barlow_600SemiBold_Italic',
    fontSize: 120,
    color: '#fff',
    lineHeight: 140,
    width: 36,
    textAlign: 'center',
    marginTop: -10,
  },
});

export default function TimerScreen({ onTabChange }) {
  const [hourIndex, setHourIndex] = useState(0);
  const [minIndex, setMinIndex] = useState(1);
  const [secIndex, setSecIndex] = useState(0);

  // 'idle' | 'running' | 'paused' | 'finished'
  const [phase, setPhase] = useState('idle');
  const [remaining, setRemaining] = useState(0);

  const intervalRef = useRef(null);
  const pickerOpacity = useRef(new Animated.Value(1)).current;
  const countdownOpacity = useRef(new Animated.Value(0)).current;

  const totalSeconds = hourIndex * 3600 + minIndex * 60 + secIndex;

  const showPicker = useCallback(() => {
    Animated.parallel([
      Animated.timing(pickerOpacity, { toValue: 1, duration: 300, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      Animated.timing(countdownOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [pickerOpacity, countdownOpacity]);

  const showCountdown = useCallback(() => {
    Animated.parallel([
      Animated.timing(pickerOpacity, { toValue: 0, duration: 200, easing: Easing.in(Easing.ease), useNativeDriver: true }),
      Animated.timing(countdownOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [pickerOpacity, countdownOpacity]);

  const startTimer = useCallback(() => {
    if (totalSeconds === 0) return;
    setRemaining(totalSeconds);
    setPhase('running');
    showCountdown();
  }, [totalSeconds, showCountdown]);

  const resetTimer = useCallback(() => {
    clearInterval(intervalRef.current);
    setPhase('idle');
    setRemaining(0);
    showPicker();
  }, [showPicker]);

  useEffect(() => {
    if (phase === 'running') {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setPhase('finished');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [phase]);

  const handleLeftButton = () => {
    if (phase === 'idle') {
      startTimer();
    } else if (phase === 'finished') {
      resetTimer();
    }
  };

  const leftDisabled = phase === 'running' || phase === 'paused' || (phase === 'idle' && totalSeconds === 0);
  const isIdle = phase === 'idle';
  const showHours = totalSeconds >= 3600;

  // Drum rows: clamp prev/next to valid range
  const prevSec = Math.min(remaining + 1, totalSeconds);
  const nextSec = Math.max(remaining - 1, 0);

  return (
    <SafeAreaView style={styles.container}>
      {/* Display area */}
      <View style={styles.displayArea}>
        <View style={styles.titleRow}>
          <Text style={styles.titleText}>TIMER</Text>
          <View style={styles.titleDot} />
        </View>

        <View style={styles.timeDisplay}>
          {/* Wheel picker — visible when idle */}
          <Animated.View
            style={[styles.pickerRow, { opacity: pickerOpacity, pointerEvents: isIdle ? 'auto' : 'none' }]}
          >
            <WheelPicker
              items={HOURS}
              selectedIndex={hourIndex}
              onIndexChange={setHourIndex}
              label="horas"
            />
            <Text style={styles.separator}>:</Text>
            <WheelPicker
              items={MINUTES}
              selectedIndex={minIndex}
              onIndexChange={setMinIndex}
              label="min"
            />
            <Text style={styles.separator}>:</Text>
            <WheelPicker
              items={SECONDS}
              selectedIndex={secIndex}
              onIndexChange={setSecIndex}
              label="seg"
            />
          </Animated.View>

          {/* Drum countdown — visible when running/paused/finished */}
          <Animated.View
            style={[styles.drumContainer, { opacity: countdownOpacity, pointerEvents: 'none' }]}
          >
            <DrumRow seconds={prevSec} opacity={0.25} showHours={showHours} />
            <DrumRow seconds={remaining} opacity={1} showHours={showHours} />
            <DrumRow seconds={nextSec} opacity={0.25} showHours={showHours} />

            {phase === 'finished' && (
              <Text style={styles.finishedLabel}>Tempo esgotado</Text>
            )}
          </Animated.View>
        </View>
      </View>

      {/* Bottom panel */}
      <View style={styles.panelWrapper}>
        <View style={styles.panel}>
          {/* Left: action button */}
          <TouchableOpacity
            style={[styles.leftButton, leftDisabled && styles.leftButtonDisabled]}
            onPress={handleLeftButton}
            disabled={leftDisabled}
            activeOpacity={0.75}
          >
            <View style={styles.playTriangle} />
          </TouchableOpacity>

          {/* Right: navigation buttons */}
          <View style={styles.rightPanel}>
            {/* Stopwatch nav */}
            <TouchableOpacity
              style={styles.navTopButton}
              onPress={() => onTabChange('stopwatch')}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="timer-refresh-outline" size={22} color="#666" />
            </TouchableOpacity>

            {/* Timer nav — active */}
            <TouchableOpacity
              style={styles.navBottomButton}
              onPress={() => onTabChange('timer')}
              activeOpacity={0.7}
            >
              <View style={styles.navActiveDot} />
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    position: 'absolute',
  },
  separator: {
    fontFamily: 'Barlow_300Light',
    fontSize: 40,
    color: '#333',
    marginTop: 28,
    paddingHorizontal: 2,
  },
  drumContainer: {
    alignItems: 'center',
    position: 'absolute',
    gap: 16,
  },
  finishedLabel: {
    fontFamily: 'Barlow_400Regular',
    fontSize: 14,
    color: '#E8322A',
    marginTop: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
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
  leftButtonDisabled: {
    opacity: 0.35,
  },
  playTriangle: {
    width: 0,
    height: 0,
    borderTopWidth: 14,
    borderBottomWidth: 14,
    borderLeftWidth: 22,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#fff',
    marginLeft: 4,
  },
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
