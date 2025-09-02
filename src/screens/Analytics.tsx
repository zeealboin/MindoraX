import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions, Modal, TextInput } from 'react-native';
import AppHeader from '../components/AppHeader';
import { colors } from '../theme/colors';
import { Calendar, TrendingUp, Plus } from 'lucide-react-native';
import { useApp } from '../store/AppContext';
import Svg, { Circle, Rect, Line, Defs, LinearGradient as SvgLinearGradient, Stop, G } from 'react-native-svg';

const WEEKLY_DATA = [
  { day: 'Mon', hours: 3.5 },
  { day: 'Tue', hours: 4.2 },
  { day: 'Wed', hours: 2.8 },
  { day: 'Thu', hours: 5.1 },
  { day: 'Fri', hours: 3.9 },
  { day: 'Sat', hours: 6.2 },
  { day: 'Sun', hours: 4.5 },
];

const DAY_HOURLY_DATA = [
  0.2, 0.1, 0.0, 0.0, 0.0, 0.3, 0.8, 1.2, 1.8, 2.0, 2.2, 2.0,
  1.7, 1.2, 0.8, 0.6, 0.5, 0.7, 1.0, 1.4, 1.1, 0.8, 0.5, 0.3,
];

const MONTHLY_WEEK_DATA = [24, 32, 28, 36];

const SUBJECT_DATA = [
  { name: 'Mathematics', value: 35, color: colors.primary },
  { name: 'Physics', value: 25, color: colors.success },
  { name: 'Chemistry', value: 20, color: colors.warning },
  { name: 'Programming', value: 20, color: colors.destructive },
];

const MONTHLY_PROGRESS = [
  { week: 'Week 1', sessions: 12 },
  { week: 'Week 2', sessions: 18 },
  { week: 'Week 3', sessions: 22 },
  { week: 'Week 4', sessions: 28 },
];

export default function AnalyticsScreen() {
  const { subjects, addSubject, darkMode, profile, sessionNumber, sessionEvents } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState<'day' | 'week' | 'month'>('week');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [color, setColor] = useState(randomColor());
  const barData = useMemo(() => {
    if (selectedPeriod === 'day') {
      // Aggregate today's session events per hour
      const now = new Date();
      const todayKey = now.toDateString();
      const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      const dayEnd = new Date(dayStart.getTime() + 24 * 3600000);
      const buckets = new Array(24).fill(0);
      sessionEvents.forEach((ev) => {
        const start = new Date(ev.startISO);
        const end = new Date(ev.endISO);
        if (end <= dayStart || start >= dayEnd) return; // outside today
        let s = new Date(Math.max(start.getTime(), dayStart.getTime()));
        let e = new Date(Math.min(end.getTime(), dayEnd.getTime()));
        while (s < e) {
          const hourEnd = new Date(s);
          hourEnd.setMinutes(59, 59, 999);
          const sliceEnd = e < hourEnd ? e : hourEnd;
          const minutes = (sliceEnd.getTime() - s.getTime()) / 60000;
          const hour = s.getHours();
          buckets[hour] += minutes / 60;
          s = new Date(sliceEnd.getTime() + 1);
        }
      });
      return buckets.map((h, i) => ({ label: `${((i + 11) % 12) + 1} ${i < 12 ? 'AM' : 'PM'}`, value: h }));
    }
    if (selectedPeriod === 'week') {
      const hours = (profile.weekMinutes ?? 0) / 60;
      const perDay = Math.max(0, hours / 7);
      return WEEKLY_DATA.map(d => ({ label: d.day, value: perDay }));
    }
    const totalHrs = (profile.totalFocusMinutes ?? 0) / 60;
    const perWeek = Math.max(0, totalHrs / 4);
    return MONTHLY_WEEK_DATA.map((_, i) => ({ label: `W${i + 1}`, value: perWeek }));
  }, [selectedPeriod]);

  const noData = (profile.totalFocusMinutes ?? 0) === 0 && (sessionNumber ?? 0) === 0 && subjects.length === 0;
  const totals = useMemo(() => {
    if (noData) return { hours: 0, sessions: 0 };
    const hoursThisWeek = (profile.weekMinutes ?? 0) / 60;
    if (selectedPeriod === 'day') return { hours: 0, sessions: sessionNumber };
    if (selectedPeriod === 'week') return { hours: hoursThisWeek, sessions: sessionNumber };
    return { hours: (profile.totalFocusMinutes ?? 0) / 60, sessions: sessionNumber };
  }, [selectedPeriod, profile.weekMinutes, profile.totalFocusMinutes, sessionNumber, noData, subjects.length]);

  return (
    <ScrollView style={{ backgroundColor: darkMode ? '#0b1220' : colors.background }} contentContainerStyle={styles.container}>
      <AppHeader />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Pressable style={styles.softBtn}>
          <Calendar size={16} color={colors.foreground} />
          <Text style={styles.softBtnText}>Export</Text>
        </Pressable>
      </View>

      {/* Period Selector */}
      <View style={styles.chipsRow}>
        {(['day', 'week', 'month'] as const).map((period) => (
          <Pressable
            key={period}
            onPress={() => setSelectedPeriod(period)}
            style={[styles.chip, selectedPeriod === period ? styles.chipPrimary : styles.chipSoft]}
          >
            <Text style={[styles.chipText, selectedPeriod === period && styles.chipTextPrimary]}>
              {period}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Stats Overview */}
      <View style={styles.grid2}>
        <View style={styles.card}>
          <View style={styles.cardContentCenter}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{totals.hours.toFixed(1)}h</Text>
            <Text style={styles.muted}>{selectedPeriod === 'day' ? 'Today' : selectedPeriod === 'week' ? 'This Week' : 'This Month'}</Text>
            <View style={styles.rowCenter}>
              <TrendingUp size={12} color={colors.success} />
              <Text style={[styles.mutedXs, { color: colors.success, marginLeft: 4 }]}>+12%</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardContentCenter}>
            <Text style={[styles.statValue, { color: colors.success }]}>{totals.sessions}</Text>
            <Text style={styles.muted}>Sessions</Text>
            <View style={styles.rowCenter}>
              <TrendingUp size={12} color={colors.success} />
              <Text style={[styles.mutedXs, { color: colors.success, marginLeft: 4 }]}>+8%</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Period Bar Chart */}
      <View style={styles.card}>
        <View style={styles.cardHeader}><Text style={styles.cardTitle}>
          {selectedPeriod === 'day' && 'Study Hours Today'}
          {selectedPeriod === 'week' && 'Study Hours This Week'}
          {selectedPeriod === 'month' && 'Study Hours This Month'}
        </Text></View>
        <View style={{ padding: 16 }}>
          {(profile.totalFocusMinutes === 0 && sessionNumber === 0 && subjects.length === 0) ? (
            <Text style={styles.muted}>No data yet. Start a Pomodoro to see analytics.</Text>
          ) : selectedPeriod === 'day' ? (
            <DayScreenTimeChart values={new Array(24).fill(0)} subjects={[]} />
          ) : (
            <View style={styles.barRow}>
              {barData.map((d, i) => {
                const max = selectedPeriod === 'week' ? 6 : 40;
                const pct = Math.min(100, (d.value / max) * 100);
                const barWidth = selectedPeriod === 'week' ? 24 : 32;
                return (
                  <View key={i} style={[styles.barCol, { width: barWidth + 12 }]}> 
                    <View style={[styles.barBg, { width: barWidth }]}> 
                      <View style={[styles.barFill, { height: `${pct}%` }]} />
                    </View>
                    <Text style={styles.mutedXs}>{d.label}</Text>
                    <Text style={styles.mutedXsBold}>{`${d.value}h`}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {/* Monthly Progress (only for month, hide when empty) */}
      {selectedPeriod === 'month' && !(profile.totalFocusMinutes === 0 && sessionNumber === 0) && (
        <View style={styles.card}>
          <View style={styles.cardHeader}><Text style={styles.cardTitle}>Monthly Progress</Text></View>
          <View style={{ padding: 16 }}>
            {MONTHLY_PROGRESS.map((week, i) => (
              <View key={i} style={styles.progressRow}>
                <Text style={styles.muted}>{week.week}</Text>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${(week.sessions / 30) * 100}%` }]} />
                </View>
                <Text style={styles.mutedXsBold}>{week.sessions}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Subject Distribution */}
      <View style={styles.card}>
        <View style={[styles.cardHeader, styles.rowBetween]}>
          <Text style={styles.cardTitle}>Subject Distribution</Text>
          <Pressable style={styles.softBtnSmall} onPress={() => setShowAdd(true)}>
            <Plus size={14} color={colors.foreground} />
            <Text style={styles.softBtnTextSmall}>Add Subject</Text>
          </Pressable>
        </View>
        <View style={{ alignItems: 'center', paddingBottom: 8 }}>
          {subjects.length === 0 ? (
            <Text style={styles.muted}>No subjects yet. Add one to begin tracking.</Text>
          ) : (
            <RingChart data={subjects.map(s => ({ name: s.name, value: s.value, color: s.color }))} />
          )}
        </View>
        {subjects.length > 0 && (
          <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
            {subjects.map((subject, index) => (
              <View key={index} style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: subject.color }]} />
                <Text style={styles.legendText}>{subject.name}</Text>
                <Text style={styles.legendValue}>{subject.value}%</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Add Subject Modal */}
      <Modal visible={showAdd} transparent animationType="fade" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>Add Subject</Text>
            <TextInput placeholder="Name" value={newName} onChangeText={setNewName} style={styles.input} />
            <View style={styles.colorRow}>
              {['#3b82f6','#22c55e','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#e11d48','#84cc16','#0ea5e9','#a3e635','#f97316','#ec4899'].map((c) => (
                <Pressable key={c} onPress={() => setColor(c)} style={[styles.colorSwatch, { backgroundColor: c }, color===c && { borderWidth: 2, borderColor: '#111827' }]} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 }}>
              <Pressable style={[styles.softBtnSmall, { marginRight: 8 }]} onPress={() => setShowAdd(false)}><Text style={styles.softBtnTextSmall}>Cancel</Text></Pressable>
              <Pressable style={[styles.softBtnSmall, { backgroundColor: '#111827' }]} onPress={() => { if(newName.trim()){ addSubject(newName.trim(), color); setNewName(''); setColor(randomColor()); setShowAdd(false);} }}>
                <Text style={[styles.softBtnTextSmall, { color: '#fff' }]}>Add</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Achievements */}
      <View style={{ height: 12 }} />
    </ScrollView>
  );
}

function RingChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <Svg width={160} height={160} viewBox="0 0 100 100" style={{ transform: [{ rotate: '-90deg' }] }}>
      {data.map((item, idx) => {
        const dash = (item.value / 100) * circumference;
        const dashOffset = -((offset / 100) * circumference);
        offset += item.value;
        return (
          <Circle
            key={idx}
            cx={50}
            cy={50}
            r={radius}
            stroke={item.color}
            strokeWidth={8}
            fill="none"
            strokeDasharray={`${dash} ${circumference}`}
            strokeDashoffset={dashOffset}
          />
        );
      })}
    </Svg>
  );
}

function randomColor() {
  const hues = [200, 220, 260, 140, 20, 340];
  const h = hues[Math.floor(Math.random() * hues.length)];
  return `hsl(${h} 80% 55%)`;
}

function DayScreenTimeChart({ values, subjects }: { values: number[]; subjects: { name: string; value: number; color: string }[] }) {
  const width = Dimensions.get('window').width - 32; // card horizontal margin
  const height = 200;
  const paddingH = 12;
  const paddingV = 12;
  const chartW = width - paddingH * 2;
  const chartH = height - paddingV * 2;
  const n = values.length; // 24
  const maxVal = Math.max(3, Math.max(...values));
  const gap = 4;
  const barW = Math.max(6, Math.floor((chartW - gap * (n - 1)) / n));
  const startX = paddingH + (chartW - (barW * n + gap * (n - 1))) / 2; // center bars
  const ticks = [0, 6, 12, 18, 24];

  // Allocate each hour's time across subjects so totals match Subject Distribution
  const totalHours = values.reduce((a, b) => a + b, 0);
  const targetBySubject = subjects.map(s => (s.value / 100) * totalHours);
  const allocatedBySubject = subjects.map(() => 0);

  // per-hour allocations: array of length 24, each with array per subject
  const allocations: number[][] = values.map(() => subjects.map(() => 0));
  let remainingTargets = targetBySubject.slice();

  for (let i = 0; i < values.length; i++) {
    let remainingHour = values[i];
    // Compute total remaining across subjects to weigh fractions
    const remainingSum = remainingTargets.reduce((a, b) => a + b, 0) || 1;
    for (let s = 0; s < subjects.length; s++) {
      const fraction = remainingTargets[s] / remainingSum;
      const alloc = parseFloat((remainingHour * fraction).toFixed(3));
      allocations[i][s] += alloc;
      allocatedBySubject[s] += alloc;
      remainingTargets[s] = Math.max(0, targetBySubject[s] - allocatedBySubject[s]);
    }
  }

  // Small correction pass to fix rounding drift so per-subject totals match exactly
  for (let s = 0; s < subjects.length; s++) {
    let diff = targetBySubject[s] - allocatedBySubject[s];
    if (Math.abs(diff) < 1e-3) continue;
    // Adjust allocations in hours with largest room
    const order = allocations
      .map((arr, i) => ({ i, val: arr[s] }))
      .sort((a, b) => b.val - a.val);
    for (const { i } of order) {
      const adjust = Math.max(-allocations[i][s], Math.min(diff, 0.1));
      allocations[i][s] += adjust;
      diff -= adjust;
      if (Math.abs(diff) < 1e-3) break;
    }
  }

  return (
    <View>
      <Svg width={width} height={height}>
        {/* Grid lines */}
        {[0.25, 0.5, 0.75, 1].map((p, i) => (
          <Line
            key={i}
            x1={paddingH}
            x2={width - paddingH}
            y1={paddingV + chartH * (1 - p)}
            y2={paddingV + chartH * (1 - p)}
            stroke={colors.muted}
            strokeWidth={1}
          />
        ))}
        {/* Stacked Bars per Subject */}
        {values.map((v, i) => {
          const x = startX + i * (barW + gap);
          if (v <= 0) return null;
          const totalH = Math.max(1, (v / maxVal) * chartH);
          let y = paddingV + chartH - totalH;
          return (
            <G key={`hour-${i}`}>
              {subjects.map((s, si) => {
                const part = allocations[i][si];
                const h = totalH * (v > 0 ? part / v : 0);
                const rect = (
                  <Rect key={`r-${i}-${si}`} x={x} y={y} width={barW} height={Math.max(0, h)} rx={4} fill={s.color} />
                );
                y += h;
                return rect;
              })}
            </G>
          );
        })}
      </Svg>
      {/* X-axis ticks */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, marginTop: 6 }}>
        {ticks.map((t) => (
          <Text key={t} style={styles.mutedXs}>{t === 0 ? '12 AM' : t < 12 ? `${t} AM` : t === 12 ? '12 PM' : `${t - 12} PM`}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 80,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.foreground,
  },
  softBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6 as unknown as number,
    backgroundColor: colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  softBtnText: {
    color: colors.foreground,
    fontSize: 13,
    marginLeft: 6,
  },
  chipsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 8 as unknown as number,
  },
  chip: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 4,
  },
  chipSoft: {
    backgroundColor: colors.secondary,
  },
  chipPrimary: {
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.foreground,
    textTransform: 'capitalize',
  },
  chipTextPrimary: {
    color: colors.primary,
    fontWeight: '600',
  },
  grid2: {
    flexDirection: 'row',
    gap: 12 as unknown as number,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  cardHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
  },
  cardContentCenter: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  muted: {
    color: colors.mutedForeground,
  },
  mutedXs: {
    color: colors.mutedForeground,
    fontSize: 12,
  },
  mutedXsBold: {
    color: colors.foreground,
    fontSize: 12,
    fontWeight: '600',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: 16,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 160,
  },
  barCol: {
    alignItems: 'center',
    width: 40,
  },
  barBg: {
    width: 32,
    height: 120,
    backgroundColor: colors.muted,
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 6,
  },
  barFill: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: colors.muted,
    borderRadius: 999,
    marginHorizontal: 12,
  },
  progressBarFill: {
    height: 8,
    backgroundColor: colors.primary,
    borderRadius: 999,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    flex: 1,
    color: colors.foreground,
  },
  legendValue: {
    color: colors.mutedForeground,
  },
  softBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  softBtnTextSmall: {
    color: colors.foreground,
    fontSize: 12,
    marginLeft: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCard: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  colorSwatch: { width: 28, height: 28, borderRadius: 14, margin: 4 },
});


