import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Animated, Easing, ScrollView } from 'react-native';
import AppHeader from '../components/AppHeader';
import { useApp } from '../store/AppContext';
import { Play, Pause, RotateCcw, Volume2, Plus, X } from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import * as Notifications from 'expo-notifications';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../theme/colors';

const WORK_MINUTES_DEFAULT = 25;
const BREAK_MINUTES_DEFAULT = 5;

const SUBJECTS = [
  { id: 'math', name: 'Mathematics', color: colors.primary },
  { id: 'physics', name: 'Physics', color: colors.success },
  { id: 'chemistry', name: 'Chemistry', color: colors.warning },
  { id: 'programming', name: 'Programming', color: colors.destructive },
];

export default function PomodoroScreen() {
  const { subjects: storeSubjects, addTask, toggleTask, removeTask, tasks, timerMinutes, setTimerMinutes, sessionNumber, incrementSession, addXp, minutesToXp, darkMode, addSessionEvent } = useApp();
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(timerMinutes * 60);
  const [selectedSubject, setSelectedSubject] = useState<string>(storeSubjects[0]?.id || 'math');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const scaleRef = useRef(new Animated.Value(1)).current;
  const [sessionXp, setSessionXp] = useState(0);
  // With new rule: 15 min = 0.05 XP => per second XP rate
  const XP_PER_SEC = (0.05 / 15) / 60;

  const secondsRef = useRef(secondsLeft);
  const breakRef = useRef(isBreak);
  useEffect(() => { secondsRef.current = secondsLeft; }, [secondsLeft]);
  useEffect(() => { breakRef.current = isBreak; }, [isBreak]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const prev = secondsRef.current;
        if (prev <= 1) {
          const nextIsBreak = !breakRef.current;
          setIsBreak(nextIsBreak);
          if (!nextIsBreak) {
            incrementSession();
            Notifications.scheduleNotificationAsync({ content: { title: 'Session complete', body: `You gained ${sessionXp.toFixed(3)} XP` }, trigger: null }).catch(() => {});
            // Log session event in local time
            const now = new Date();
            const endISO = now.toISOString();
            // Use remaining seconds before reset to compute actual studied minutes
            const studiedMinutes = Math.max(0, Math.min(timerMinutes, (timerMinutes * 60 - prev) / 60));
            const start = new Date(now.getTime() - studiedMinutes * 60000);
            addSessionEvent({ startISO: start.toISOString(), endISO, subjectId: selectedSubject, minutes: Math.max(0, studiedMinutes) });
            setSessionXp(0);
          }
          const next = (nextIsBreak ? BREAK_MINUTES_DEFAULT : timerMinutes) * 60;
          secondsRef.current = next;
          setSecondsLeft(next);
          return;
        }
        // per-second XP accrual when in focus mode
        if (!breakRef.current) {
          addXp(XP_PER_SEC);
          setSessionXp((x) => x + XP_PER_SEC);
        }
        const next = prev - 1;
        secondsRef.current = next;
        setSecondsLeft(next);
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, timerMinutes]);

  // Removed pulse animation per request

  // Removed exit credit to avoid unintended double accrual

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (secondsLeft % 60).toString().padStart(2, '0');
  const totalDuration = (isBreak ? BREAK_MINUTES_DEFAULT : timerMinutes) * 60;
  const progress = secondsLeft / totalDuration; // 1 -> 0
  const activeSubject = (storeSubjects.find(s => s.id === selectedSubject) as any) || { color: colors.primary };
  const ringColor = isBreak ? colors.success : activeSubject.color;

  return (
    <ScrollView style={{ backgroundColor: darkMode ? '#0b1220' : '#fcfcfc' }} contentContainerStyle={[styles.container, { paddingBottom: 80 }]} showsVerticalScrollIndicator={false}>
      <AppHeader />
      {/* Header */}
      <View style={styles.header}> 
        <Text style={styles.headerTitle}>Pomodoro Timer</Text>
      </View>

      {/* Mode Chips */}
      <View style={styles.chipsRow}>
        {[
          { key: 'FOCUS', label: 'Focus Time', color: colors.primary },
          { key: 'SHORT_BREAK', label: 'Short Break', color: colors.success },
          { key: 'LONG_BREAK', label: 'Long Break', color: colors.warning },
        ].map(({ key, label, color }) => (
          <Pressable
            key={key}
            onPress={() => {
              setIsRunning(false);
              setIsBreak(key !== 'FOCUS');
              setSecondsLeft((key === 'FOCUS' ? WORK_MINUTES_DEFAULT : key === 'SHORT_BREAK' ? BREAK_MINUTES_DEFAULT : 15) * 60);
              setSessionXp(0);
            }}
            style={[styles.chip, (key !== 'FOCUS') === isBreak ? [styles.chipActive, { borderColor: color }] : styles.chipSoft]}
          >
            <Text style={[styles.chipText, (key !== 'FOCUS') === isBreak ? { color } : null]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Subject Selection */}
      <View style={styles.subjectRow}>
        {storeSubjects.map((s) => (
          <Pressable key={s.id} onPress={() => setSelectedSubject(s.id)} style={[styles.subjectChip, selectedSubject === s.id && { borderColor: s.color, backgroundColor: '#eef6ff' }]}> 
            <View style={[styles.subjectDot, { backgroundColor: s.color }]} />
            <Text style={styles.subjectText}>{s.name}</Text>
          </Pressable>
        ))}
      </View>

      {/* Progress Ring */}
      <Animated.View style={{ alignItems: 'center', marginTop: 16, transform: [{ scale: scaleRef }] }}>
        <ProgressRing
          progress={progress}
          secondsLeft={secondsLeft}
          isBreak={isBreak}
          color={ringColor}
          radius={110}
        />
      </Animated.View>

      {/* Adjustable Timer (slider only) */}
      <View style={[styles.card, { alignItems: 'center' }]}> 
        <Slider
          style={{ width: '100%', height: 40 }}
          minimumValue={15}
          maximumValue={200}
          step={5}
          value={timerMinutes}
          minimumTrackTintColor={ringColor}
          maximumTrackTintColor="#e5e7eb"
          thumbTintColor={ringColor}
          onValueChange={(v) => {
            setTimerMinutes(v as number);
            if (!isBreak) setSecondsLeft((v as number) * 60);
          }}
        />
      </View>

      {/* Controls */}
      <View style={styles.controlsRow}>
        <Pressable style={[styles.iconBtn, styles.playBtn]} onPress={() => setIsRunning((s) => !s)}>
          {isRunning ? <Pause color="#fff" size={22} /> : <Play color="#fff" size={22} />}
        </Pressable>
        <Pressable
          style={[styles.iconBtn, styles.resetBtn]}
          onPress={() => {
            setIsRunning(false);
            setIsBreak(false);
            setSecondsLeft(WORK_MINUTES_DEFAULT * 60);
          }}
        >
          <RotateCcw color="#fff" size={20} />
        </Pressable>
      </View>

      {/* Background Sounds (UI only) */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Volume2 size={18} color={colors.primary} />
          <Text style={styles.cardTitle}>Background Sounds</Text>
        </View>
        <View style={styles.soundGrid}>
          {[
            { id: 'rain', label: 'Rain', emoji: '🌧️' },
            { id: 'whitenoise', label: 'White Noise', emoji: '🌊' },
            { id: 'coffee', label: 'Coffee Shop', emoji: '☕' },
            { id: 'forest', label: 'Forest', emoji: '🌲' },
          ].map((s) => (
            <View key={s.id} style={styles.soundPill}>
              <Text style={styles.soundText}>{s.emoji} {s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Simple Task List */}
      <TaskList />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#fcfcfc',
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#243040',
  },
  chipsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginHorizontal: 6,
  },
  chipSoft: {
    backgroundColor: '#f1f5f9',
  },
  chipActive: {
    backgroundColor: '#eaf2ff',
    borderWidth: 1,
  },
  chipText: {
    color: '#243040',
    fontSize: 12,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    gap: 12,
  },
  iconBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: { backgroundColor: '#111827' },
  resetBtn: { backgroundColor: '#374151' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#243040',
    marginLeft: 6,
  },
  soundGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  soundPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  soundText: { color: '#243040', fontSize: 12 },
  todoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  subjectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginHorizontal: 4,
  },
  subjectDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  subjectText: { color: '#243040', fontSize: 12, fontWeight: '600' },
});

function TaskList() {
  const { tasks, addTask, toggleTask, removeTask } = useApp();
  const [text, setText] = useState('');
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Task List</Text>
      <View style={styles.todoRow}>
        <TextInput
          placeholder="Add a new task..."
          style={styles.input}
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => { if(text.trim()) { addTask(text); setText(''); } }}
        />
        <Pressable style={styles.addBtn} onPress={() => { if(text.trim()){ addTask(text); setText(''); } }}>
          <Plus size={18} color="#fff" />
        </Pressable>
      </View>
      <ScrollView style={{ marginTop: 8, maxHeight: 220 }}>
        {tasks.map((t) => (
          <View key={t.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }}>
            <Pressable onPress={() => toggleTask(t.id)} style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: '#cbd5e1', backgroundColor: t.completed ? '#22c55e' : 'transparent', marginRight: 8 }} />
            <Text style={{ flex: 1, textDecorationLine: t.completed ? 'line-through' : 'none', color: '#243040' }}>{t.text}</Text>
            <Pressable onPress={() => removeTask(t.id)} style={{ padding: 6 }}>
              <X size={16} color="#94a3b8" />
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function ProgressRing({ progress, secondsLeft, isBreak, color, radius = 110 }: { progress: number; secondsLeft: number; isBreak: boolean; color: string; radius?: number }) {
  const stroke = 10;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const clamped = Math.max(0, Math.min(1, 1 - progress));
  const strokeDashoffset = clamped * circumference;
  const minutes = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
  const seconds = (secondsLeft % 60).toString().padStart(2, '0');

  return (
    <View style={{ alignItems: 'center' }}>
      <Svg height={radius * 2} width={radius * 2}>
        <Circle
          stroke="#e5e7eb"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <Circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          strokeLinecap="round"
          transform={`rotate(-90 ${radius} ${radius})`}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center', top: radius - 36 }}>
        <Text style={{ fontSize: 44, fontWeight: '700', color: '#243040' }}>{minutes}:{seconds}</Text>
        <Text style={{ color, fontWeight: '600' }}>{isBreak ? 'Break' : 'Focus'}</Text>
      </View>
    </View>
  );
}


