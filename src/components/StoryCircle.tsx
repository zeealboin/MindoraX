import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

interface StoryCircleProps {
  name: string;
  avatar: any;
  isOwn?: boolean;
}

export default function StoryCircle({ name, avatar, isOwn = false }: StoryCircleProps) {
  return (
    <View style={styles.container}>
      <View style={styles.outerRing}>
        <View style={styles.innerRing}>
          <Image source={avatar} style={styles.avatar} />
        </View>
      </View>
      <Text style={styles.label} numberOfLines={1}>{isOwn ? 'Your Story' : name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 70,
    marginRight: 12,
  },
  outerRing: {
    padding: 2,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  innerRing: {
    padding: 2,
    backgroundColor: colors.background,
    borderRadius: 999,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  label: {
    marginTop: 6,
    fontSize: 12,
    color: colors.foreground,
    maxWidth: 70,
  },
});


