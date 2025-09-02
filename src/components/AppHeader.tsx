import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function AppHeader() {
  return (
    <View style={styles.header}>
      <Text style={styles.logo}>MindoraX</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingVertical: 12, alignItems: 'center' },
  logo: { fontSize: 20, fontWeight: '800' },
});


