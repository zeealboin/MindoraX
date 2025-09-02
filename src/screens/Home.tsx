import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import AppHeader from '../components/AppHeader';
import GradientText from '../components/GradientText';
import FeedPost from '../components/FeedPost';
import { colors } from '../theme/colors';
import { useApp } from '../store/AppContext';

const MOCK_POSTS = [
  {
    user: {
      name: 'oliviamartinez',
      username: 'oliviamartinez',
      avatar: require('../../assets/avatar-female.jpg'),
      location: 'San Francisco',
    },
    video: {
      url: '',
      thumbnail: require('../../assets/productivity-building.jpg'),
    },
    likes: 6525,
    comments: 23,
    shares: 23,
    caption: 'Morning productivity routine! Started my day with a 25-minute focus session. What\'s your favorite way to stay productive? 🎯',
  },
  {
    user: {
      name: 'alex_studies',
      username: 'alex_studies',
      avatar: require('../../assets/avatar-male.jpg'),
      location: 'New York',
    },
    video: {
      url: '',
      thumbnail: require('../../assets/study-workspace.jpg'),
    },
    likes: 3241,
    comments: 45,
    shares: 12,
    caption: 'Deep work session complete! 2 hours of focused coding. The key is eliminating all distractions ✨',
  },
];

export default function HomeScreen() {
  const { darkMode } = useApp();
  return (
    <ScrollView
      style={{ backgroundColor: darkMode ? '#0b1220' : colors.background }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={16}
      decelerationRate={0.985}
    >
      <AppHeader />
      {/* Header */}
      <View style={styles.header}>
        <GradientText style={styles.brand}>MindoraX</GradientText>
        <View style={styles.headerRight} />
      </View>

      {/* Feed */}
      <View>
        {MOCK_POSTS.map((post, i) => (
          <FeedPost key={i} {...post} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 80,
  },
  header: {
    position: 'relative',
    top: 0,
    zIndex: 40,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRight: {
    width: 24,
    height: 24,
  },
  brand: {
    fontSize: 22,
    fontWeight: '700',
  },
});


