import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, Pressable, Modal, TextInput, Share, Alert, ScrollView, Animated, Easing, Switch } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import AppHeader from '../components/AppHeader';
import { useApp } from '../store/AppContext';
import { colors } from '../theme/colors';
import { Clock, Target, Flame, Settings } from 'lucide-react-native';

export default function ProfileScreen() {
  const { profile, updateProfile, sessionNumber, checkAndSetHandle, setWeeklyGoal, darkMode, toggleDarkMode, resetAll } = useApp();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [pronouns, setPronouns] = useState(profile.pronouns);
  const [bio, setBio] = useState(profile.bio);

  const joined = new Date(profile.joinedAt).toLocaleDateString();

  const shareProfile = async () => {
    const link = `https://mindorax.app/${handle.replace('@','')}`;
    try { await Share.share({ message: `Check out my MindoraX profile: ${link}` }); } catch {}
  };

  return (
    <ScrollView style={{ backgroundColor: '#fcfcfc' }} contentContainerStyle={{ padding: 16, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
      <AppHeader />
      <View style={styles.card}>
        <View style={{ alignItems: 'center' }}>
          <View style={{ position: 'absolute', right: 8, top: -36, flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setOpen(true)}>
              <Settings size={20} color={'#64748b'} />
            </Pressable>
            <Pressable onPress={resetAll}>
              <Text style={{ color: '#64748b', fontWeight: '600' }}>Reset</Text>
            </Pressable>
          </View>
          <Image source={require('../../assets/avatar-male.jpg')} style={styles.avatar} />
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.handle}>{profile.handle} • {profile.pronouns}</Text>
          <Text style={styles.caption}>{profile.bio || 'No bio yet'}</Text>
          <Text style={styles.caption}>Member since {joined}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Pressable style={styles.editBtn} onPress={() => setOpen(true)}>
              <Text style={{ color: '#fff', fontWeight: '600' }}>Edit profile</Text>
            </Pressable>
            <Pressable style={[styles.editBtn, { backgroundColor: colors.primary }]} onPress={shareProfile}>
              <Text style={{ color: '#fff', fontWeight: '600' }}>Share profile</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.grid}>
        <Stat title="Total Hours" value={`${(profile.totalFocusMinutes / 60).toFixed(1)}h`} color={colors.primary} Icon={Clock} />
        <Stat title="Sessions" value={`${sessionNumber}`} color={colors.success} Icon={Target} />
      </View>

      <View style={styles.grid}>
        <Stat title="Avg/Day" value={`${((profile.totalFocusMinutes/60)/Math.max(1, Math.ceil((Date.now()-Date.parse(profile.joinedAt))/86400000))).toFixed(1)}h`} color={colors.warning} Icon={Clock} />
        <Stat title="Streak" value={`${profile.streakDays}d`} color={colors.destructive} Icon={Flame} />
      </View>

      {/* Streak section removed to simplify; streak shown in stats above */}

      <View style={[styles.card, { marginTop: 12, borderLeftWidth: 4, borderLeftColor: '#6366f1' }]}>
        <Text style={{ fontWeight: '700', color: '#243040', marginBottom: 8 }}>Rank</Text>
        <Rank totalXp={profile.totalXp} />
      </View>

      <View style={[styles.card, { marginTop: 12 }]}>
        <Text style={{ fontWeight: '700', color: '#243040', marginBottom: 10 }}>Weekly Goal</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ color: '#64748b', marginBottom: 4 }}>Goal</Text>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>{(profile.weeklyGoalMinutes/60).toFixed(0)} hours</Text>
          </View>
          <View>
            <Text style={{ color: '#64748b', marginBottom: 4 }}>Progress</Text>
            <GoalBar progress={Math.min(1, (profile.weekMinutes ?? 0) / Math.max(1, profile.weeklyGoalMinutes))} />
            <Text style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>{Math.floor((profile.weekMinutes ?? 0)/60)}h / {(profile.weeklyGoalMinutes/60).toFixed(0)}h</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          {[10, 20, 40, 60, 80].map((h) => (
            <Pressable key={h} onPress={() => setWeeklyGoal(h)} style={{ backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}>
              <Text style={{ color: '#243040', fontWeight: '600' }}>{h}h</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Name" style={styles.input} />
            <TextInput value={handle} onChangeText={setHandle} placeholder="Handle (@username)" style={styles.input} />
            <TextInput value={pronouns} onChangeText={setPronouns} placeholder="Pronouns (he/him, she/her)" style={styles.input} />
            <TextInput value={bio} onChangeText={setBio} placeholder="Bio" style={[styles.input, { height: 80 }]} multiline />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, alignItems: 'center' }}>
              <Pressable style={[styles.modalBtn, { backgroundColor: '#e5e7eb' }]} onPress={() => setOpen(false)}>
                <Text>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtn, { backgroundColor: '#111827' }]}
                onPress={async () => {
                  const err = await checkAndSetHandle(handle);
                  if (err) return Alert.alert('Handle', err);
                  updateProfile({ name, pronouns, bio });
                  setOpen(false);
                }}
              >
                <Text style={{ color: '#fff' }}>Save</Text>
              </Pressable>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ marginRight: 6 }}>Dark</Text>
                <Switch value={darkMode} onValueChange={toggleDarkMode} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fcfcfc',
  },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
  },
  handle: { color: '#64748b', marginBottom: 6 },
  caption: {
    color: '#666',
  },
  editBtn: { backgroundColor: '#111827', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  grid: { flexDirection: 'row', gap: 12, marginTop: 16 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 18, paddingHorizontal: 14, alignItems: 'center' },
  statTitle: { color: '#64748b', fontSize: 12 },
  statValue: { fontSize: 20, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  modalCard: { width: '85%', backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  input: { backgroundColor: '#f8fafc', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginTop: 8 },
  modalBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
});

function Stat({ title, value, color, Icon }: { title: string; value: string; color: string; Icon?: any }) {
  return (
    <View style={styles.statCard}>
      {Icon ? <Icon size={18} color={color} /> : null}
      <Text style={[styles.statTitle, { marginTop: 4 }]}>{title}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

function Rank({ totalXp }: { totalXp: number }) {
  const tiers = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Immortal', 'Radiant'];
  const tierColors: Record<string, { bg: string; fg: string }> = {
    Iron: { bg: '#e5e7eb', fg: '#374151' },
    Bronze: { bg: '#fce7c3', fg: '#7c2d12' },
    Silver: { bg: '#e5e7eb', fg: '#374151' },
    Gold: { bg: '#fde68a', fg: '#92400e' },
    Platinum: { bg: '#d1fae5', fg: '#065f46' },
    Diamond: { bg: '#e0e7ff', fg: '#3730a3' },
    Ascendant: { bg: '#f3e8ff', fg: '#6b21a8' },
    Immortal: { bg: '#fee2e2', fg: '#991b1b' },
    Radiant: { bg: '#fff7ed', fg: '#9a3412' },
  };
  const capped = Math.max(0, totalXp);
  const tierSize = 300; // 100 XP per sub-tier, 3 sub-tiers per tier up to Immortal
  let tierIndex = Math.min(tiers.length - 1, Math.floor(capped / tierSize));
  const within = capped - tierIndex * tierSize;
  const subTier = Math.min(3, Math.floor(within / 100) + 1);
  const tierName = tiers[tierIndex];
  const title = tierIndex === tiers.length - 1 ? 'Radiant' : `${tierName} ${subTier}`;
  const pct = Math.min(100, ((within % 100) / 100) * 100);
  const palette = tierColors[tierName];
  const showConfetti = Math.abs((within % 100) - 0) < 0.001 && totalXp > 0; // trigger near sub-tier boundary
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color: '#64748b' }}>Rank</Text>
      <AnimatedBadge bg={palette.bg} fg={palette.fg} title={title} />
      {showConfetti ? <ConfettiCannon count={60} origin={{ x: 0, y: 0 }} fadeOut autoStart /> : null}
      <View style={{ width: 160, height: 10, backgroundColor: '#e5e7eb', borderRadius: 99, marginTop: 8 }}>
        <View style={{ width: `${pct}%`, height: 10, backgroundColor: palette.fg, borderRadius: 99 }} />
      </View>
      <Text style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>{Math.floor(within % 100)} / 100 XP</Text>
    </View>
  );
}

function AnimatedBadge({ bg, fg, title }: { bg: string; fg: string; title: string }) {
  const scale = useState(new Animated.Value(1))[0];
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.06, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.0, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    ).start();
  }, [scale]);
  return (
    <Animated.View style={{ transform: [{ scale }], marginTop: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: bg, shadowColor: fg, shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } }}>
      <Text style={{ fontWeight: '700', color: fg }}>{title}</Text>
    </Animated.View>
  );
}

function GoalBar({ progress }: { progress: number }) {
  const pct = Math.min(100, Math.max(0, progress * 100));
  return (
    <View style={{ width: 200, height: 10, backgroundColor: '#e5e7eb', borderRadius: 999 }}>
      <View style={{ width: `${pct}%`, height: 10, backgroundColor: '#22c55e', borderRadius: 999 }} />
    </View>
  );
}


