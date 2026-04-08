import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';

// size: 'large' | 'small'
// variant: 'play' | 'pause' | 'reset' | 'stop' | 'ghost'
export default function ControlButton({ onPress, variant = 'play', size = 'large', disabled }) {
  const isLarge = size === 'large';
  const diameter = isLarge ? 80 : 64;

  const bgColor = {
    play: '#E8322A',
    pause: '#2C2C2C',
    reset: '#1A1A1A',
    stop: '#2C2C2C',
    ghost: 'transparent',
  }[variant] ?? '#2C2C2C';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[
        styles.button,
        {
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor: bgColor,
          borderWidth: variant === 'ghost' ? 1.5 : 0,
          borderColor: '#2C2C2C',
          opacity: disabled ? 0.3 : 1,
        },
      ]}
    >
      <Icon variant={variant} size={isLarge ? 28 : 22} />
    </TouchableOpacity>
  );
}

function Icon({ variant, size }) {
  if (variant === 'play') {
    // Triangle play icon
    return (
      <View
        style={{
          width: 0,
          height: 0,
          borderTopWidth: size * 0.55,
          borderBottomWidth: size * 0.55,
          borderLeftWidth: size * 0.9,
          borderTopColor: 'transparent',
          borderBottomColor: 'transparent',
          borderLeftColor: '#FFFFFF',
          marginLeft: size * 0.12,
        }}
      />
    );
  }

  if (variant === 'pause') {
    return (
      <View style={{ flexDirection: 'row', gap: 5 }}>
        <View style={{ width: 4, height: size * 0.8, backgroundColor: '#FFFFFF', borderRadius: 2 }} />
        <View style={{ width: 4, height: size * 0.8, backgroundColor: '#FFFFFF', borderRadius: 2 }} />
      </View>
    );
  }

  if (variant === 'reset' || variant === 'stop') {
    // Square stop / reset icon
    return (
      <View
        style={{
          width: size * 0.6,
          height: size * 0.6,
          backgroundColor: '#FFFFFF',
          borderRadius: 3,
        }}
      />
    );
  }

  if (variant === 'ghost') {
    // Refresh/reset arrow icon — two arcs forming circle with arrowhead
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: size * 0.7,
            height: size * 0.7,
            borderRadius: size * 0.4,
            borderWidth: 2.5,
            borderColor: '#888',
            borderBottomColor: 'transparent',
            transform: [{ rotate: '-45deg' }],
          }}
        />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
