import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Image, Animated, Easing,
  Dimensions, Platform,
} from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, GLASS, themed } from '../constants/theme';
import { GlassCard, PulseDot, rgba } from '../components/Glass';
import { useTheme } from '../constants/ThemeContext';
import { useWordOfDay, useEvents } from '../hooks/useFirestore';
import { Loader, SectionLabel } from '../components/SharedComponents';

const S = SPACING;
const { width: W, height: H } = Dimensions.get('window');

const GESA_LOGO = require('../assets/gesa-logo.png');

// ─── Single animated wave strip ───────────────────────────────────────────────
// Moves horizontally across the screen, blurred, semi-transparent
function WaveStrip({ color, opacity, yPercent, amplitude, speed, delay, blurAmount }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Horizontal drift — moves left across screen continuously
    Animated.loop(
      Animated.timing(translateX, {
        toValue: -W,
        duration: speed,
        delay,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Vertical gentle bob
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: amplitude,
          duration: speed * 0.4,
          delay,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -amplitude,
          duration: speed * 0.4,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const yPos = yPercent * H;

  // Two copies side by side so the loop is seamless
  const wavePath = `M0,${amplitude} C${W*0.15},${-amplitude} ${W*0.35},${amplitude*2} ${W*0.5},${amplitude} C${W*0.65},${-amplitude} ${W*0.85},${amplitude*2} ${W},${amplitude} L${W},80 L0,80 Z`;
  const wavePathB = `M${W},${amplitude} C${W*1.15},${-amplitude} ${W*1.35},${amplitude*2} ${W*1.5},${amplitude} C${W*1.65},${-amplitude} ${W*1.85},${amplitude*2} ${W*2},${amplitude} L${W*2},80 L${W},80 Z`;

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          top: yPos - 40,
          height: 80 + amplitude * 2,
          transform: [{ translateX }, { translateY }],
          width: W * 2,
        },
      ]}
      pointerEvents="none"
    >
      <Svg width={W * 2} height={80 + amplitude * 2} viewBox={`0 0 ${W * 2} ${80 + amplitude * 2}`}>
        <Defs>
          <LinearGradient id={`wg-${yPercent}-${delay}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={String(opacity)} />
            <Stop offset="0.6" stopColor={color} stopOpacity={String(opacity * 0.5)} />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path
          d={`M0,${amplitude} C${W*0.15},${-amplitude} ${W*0.35},${amplitude*2} ${W*0.5},${amplitude} C${W*0.65},${-amplitude} ${W*0.85},${amplitude*2} ${W},${amplitude} C${W*1.15},${-amplitude} ${W*1.35},${amplitude*2} ${W*1.5},${amplitude} C${W*1.65},${-amplitude} ${W*1.85},${amplitude*2} ${W*2},${amplitude} L${W*2},${80+amplitude*2} L0,${80+amplitude*2} Z`}
          fill={`url(#wg-${yPercent}-${delay})`}
        />
      </Svg>
    </Animated.View>
  );
}

// ─── Full-screen wave background ──────────────────────────────────────────────
const WAVES_DARK = [
  // Purple waves
  { color: '#7c3aed', opacity: 0.45, yPercent: 0.08, amplitude: 22, speed: 8000,  delay: 0    },
  { color: '#6d28d9', opacity: 0.35, yPercent: 0.18, amplitude: 18, speed: 10000, delay: 1200 },
  { color: '#5b21b6', opacity: 0.30, yPercent: 0.28, amplitude: 25, speed: 7000,  delay: 600  },
  // Gold waves — more prominent
  { color: '#d4a017', opacity: 0.50, yPercent: 0.38, amplitude: 20, speed: 9000,  delay: 400  },
  { color: '#e8b82a', opacity: 0.40, yPercent: 0.48, amplitude: 28, speed: 11000, delay: 2000 },
  { color: '#f5cc5c', opacity: 0.35, yPercent: 0.55, amplitude: 16, speed: 6500,  delay: 800  },
  // Deep purple
  { color: '#4c1d95', opacity: 0.40, yPercent: 0.65, amplitude: 22, speed: 8500,  delay: 1600 },
  // More gold lower
  { color: '#d4a017', opacity: 0.45, yPercent: 0.73, amplitude: 18, speed: 7500,  delay: 300  },
  { color: '#e8b82a', opacity: 0.30, yPercent: 0.82, amplitude: 24, speed: 12000, delay: 900  },
  // Final purple
  { color: '#7c3aed', opacity: 0.35, yPercent: 0.90, amplitude: 20, speed: 9500,  delay: 1800 },
];

// Light theme: the same motion, in soft pastel (lavender · peach · amber · rose)
const WAVES_LIGHT = [
  { color: '#a78bfa', opacity: 0.50, yPercent: 0.08, amplitude: 22, speed: 8000,  delay: 0    },
  { color: '#c4b5fd', opacity: 0.45, yPercent: 0.18, amplitude: 18, speed: 10000, delay: 1200 },
  { color: '#fb923c', opacity: 0.28, yPercent: 0.28, amplitude: 25, speed: 7000,  delay: 600  },
  { color: '#fbbf24', opacity: 0.38, yPercent: 0.38, amplitude: 20, speed: 9000,  delay: 400  },
  { color: '#fcd34d', opacity: 0.34, yPercent: 0.48, amplitude: 28, speed: 11000, delay: 2000 },
  { color: '#f9a8d4', opacity: 0.34, yPercent: 0.55, amplitude: 16, speed: 6500,  delay: 800  },
  { color: '#a78bfa', opacity: 0.40, yPercent: 0.65, amplitude: 22, speed: 8500,  delay: 1600 },
  { color: '#fbbf24', opacity: 0.34, yPercent: 0.73, amplitude: 18, speed: 7500,  delay: 300  },
  { color: '#fdba74', opacity: 0.30, yPercent: 0.82, amplitude: 24, speed: 12000, delay: 900  },
  { color: '#c4b5fd', opacity: 0.38, yPercent: 0.90, amplitude: 20, speed: 9500,  delay: 1800 },
];

// ─── Full-screen wave background ──────────────────────────────────────────────
function WaveBackground() {
  const dark  = COLORS.isDark;
  const waves = dark ? WAVES_DARK : WAVES_LIGHT;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Base */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.bg }]} />

      {/* Wave strips */}
      {waves.map((w, i) => (
        <WaveStrip key={`${dark ? 'd' : 'l'}${i}`} {...w} />
      ))}

      {/* Blur overlay for depth */}
      <BlurView
        intensity={dark ? 18 : 28}
        tint={COLORS.blurTint}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getDate(val) {
  if (!val) return new Date();
  return val.toDate ? val.toDate() : new Date(val);
}
function isComingSoon(val) {
  const diff = (getDate(val) - new Date()) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= 7;
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const { isDark, toggleTheme } = useTheme();
  const { word, loading: wLoad } = useWordOfDay();
  const { data: events, loading: eLoad } = useEvents();

  const upcoming = events
    .filter(e => !e.date || getDate(e.date) >= new Date())
    .sort((a, b) => !a.date - !b.date)
    .slice(0, 4);

  return (
    <View style={{ flex: 1 }}>
      {/* Full screen wave background — behind everything */}
      <WaveBackground />

      <ScrollView
        style={styles.screen}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <TouchableOpacity
            style={styles.themeBtn}
            onPress={toggleTheme}
            activeOpacity={0.8}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={18} color={COLORS.gold2} />
          </TouchableOpacity>
          <Image source={GESA_LOGO} style={styles.logo} resizeMode="contain" />
          <View style={styles.heroBadge}>
            <Ionicons name="flash" size={11} color={COLORS.gold3} />
            <Text style={styles.heroBadgeTx}>UMaT · Essikado Campus</Text>
          </View>
          <Text style={styles.heroTitle}>Geomatic Engineering{'\n'}Students Association</Text>
          <Text style={styles.heroSub}>Welcome back, member</Text>
        </View>

        {/* Word of the day */}
        <View style={{ paddingHorizontal: S.lg, paddingTop: S.lg }}>
          {wLoad ? <Loader /> : word ? (
            <GlassCard style={styles.wotd} realBlur corners intensity={40} strength={1.3}>
              <View style={styles.wotdChip}>
                <PulseDot color={COLORS.gold2} />
                <Text style={styles.wotdLbl}>Word of the day</Text>
              </View>
              <Text style={styles.wotdWord}>{word.word}</Text>
              <Text style={styles.wotdType}>{word.type || 'noun · Geomatics'}</Text>
              <Text style={styles.wotdDef}>{word.definition}</Text>
              {!!word.example && <Text style={styles.wotdEx}>{word.example}</Text>}
            </GlassCard>
          ) : null}
        </View>

        {/* Quick access */}
        <SectionLabel>Quick access</SectionLabel>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.qrow}
          decelerationRate="fast"
          snapToInterval={168}
          snapToAlignment="start"
        >
          {[
            { label: 'Announcements', sub: 'Latest notices',   icon: 'notifications-outline', to: 'Notice',    color: '#7c3aed' },
            { label: 'Leadership',    sub: 'Exco & Lecturers', icon: 'people-outline',         to: 'Leaders',   color: '#2563eb' },
            { label: 'Materials',     sub: 'Level 100–400',    icon: 'book-outline',           to: 'Materials', color: '#0891b2' },
            { label: 'Past Questions',sub: 'All years',        icon: 'document-text-outline',  to: 'PastQ',     color: '#7c3aed' },
            { label: 'Exam Countdown',sub: 'Live timer',       icon: 'alarm-outline',           to: 'Exams',     color: '#d97706' },
            { label: 'Forum',         sub: 'Q&A · Anonymous',  icon: 'chatbubbles-outline',     to: 'Forum',     color: '#c2410c' },
            { label: 'Talk to Someone',sub: 'Welfare support', icon: 'heart-outline',           to: 'Welfare',   color: '#be185d' },
            { label: 'Business Hub',  sub: 'Student businesses', icon: 'storefront-outline',   to: 'Business',  color: '#0f766e' },
          ].map(item => (
            <TouchableOpacity
              key={item.label}
              style={styles.qwrap}
              onPress={() => navigation.navigate(item.to)}
              activeOpacity={0.85}
            >
              <GlassCard tint={item.color} strength={2.4} edge={0.55} radius={16} intensity={22} style={styles.qcard}>
                <View style={[styles.qicon, { backgroundColor: rgba(item.color, 0.35), borderColor: rgba(item.color, 0.9) }]}>
                  <Ionicons name={item.icon} size={24} color={COLORS.isDark ? '#fff' : item.color} />
                </View>
                <Text style={styles.qtitle}>{item.label}</Text>
                <Text style={styles.qsub}>{item.sub}</Text>
                <Ionicons name="arrow-forward" size={15} color={COLORS.onHeroSub} style={styles.qarrow} />
              </GlassCard>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Upcoming events */}
        <SectionLabel>Upcoming events</SectionLabel>
        {eLoad ? <Loader /> : upcoming.length === 0
          ? <Text style={styles.empty}>No upcoming events. Check back soon.</Text>
          : upcoming.map(ev => {
              const d = getDate(ev.date);
              return (
                <TouchableOpacity
                  key={ev.id}
                  style={styles.evWrap}
                  onPress={() => navigation.navigate('Events')}
                  activeOpacity={0.75}
                >
                  <GlassCard tint={COLORS.p400} radius={RADIUS.md} intensity={18} edge={0.25} style={styles.evRow}>
                  <View style={styles.evDate}>
                    <Text style={styles.evDay}>{ev.date ? d.getDate() : '?'}</Text>
                    <Text style={styles.evMon}>{ev.date ? d.toLocaleString('en', { month: 'short' }).toUpperCase() : 'TBA'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.evTitle}>{ev.title}</Text>
                    <Text style={styles.evLoc}>{ev.location}</Text>
                  </View>
                  {!!ev.date && isComingSoon(ev.date) && (
                    <View style={styles.soonTag}><Text style={styles.soonTx}>Soon</Text></View>
                  )}
                  </GlassCard>
                </TouchableOpacity>
              );
            })
        }

        {/* Footer */}
        <View style={styles.footer}>
          <Image source={GESA_LOGO} style={styles.footerLogo} resizeMode="contain" />
          <View>
            <Text style={styles.footerTitle}>GESA UMaT · The Eye of the Engineer</Text>
            <Text style={styles.footerSub}>Geomatic Engineering Students Association · Essikado Campus</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = themed(() => ({
  screen:       { flex: 1, backgroundColor: 'transparent' },
  hero:         { paddingHorizontal: S.xl, paddingTop: S.xl, paddingBottom: S.xxl },
  themeBtn:     { position: 'absolute', top: S.md, right: S.lg, zIndex: 5, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.glassBtnFill, borderWidth: 1, borderColor: COLORS.border2, borderTopColor: COLORS.glassHighlight },
  logo:         { width: 84, height: 84, borderRadius: 42, marginBottom: S.md, borderWidth: 2, borderColor: 'rgba(212,160,23,0.5)', backgroundColor: '#fff' },
  heroBadge:    { ...GLASS.chip, marginBottom: S.sm },
  heroBadgeTx:  { ...GLASS.chipText },
  heroTitle:    { color: COLORS.onHero, fontSize: 20, fontWeight: '800', lineHeight: 27, textShadowColor: COLORS.textShadow, textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  heroSub:      { color: COLORS.isDark ? 'rgba(255,255,255,0.6)' : COLORS.muted, fontSize: 12, marginTop: 5 },

  wotd:         { padding: S.lg },
  wotdChip:     { ...GLASS.chip, marginBottom: S.md },
  wotdLbl:      { ...GLASS.chipText },
  wotdWord:     { color: COLORS.text, fontSize: 24, fontWeight: '800', letterSpacing: 0.4, textShadowColor: COLORS.textGlow, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 },
  wotdType:     { color: COLORS.gold2, fontSize: 11, fontStyle: 'italic', marginTop: 2 },
  wotdDef:      { color: COLORS.soft, fontSize: 13, lineHeight: 20, marginTop: S.sm },
  wotdEx:       { color: COLORS.muted, fontSize: 12, fontStyle: 'italic', marginTop: S.sm, paddingLeft: S.sm, borderLeftWidth: 2, borderLeftColor: 'rgba(212,160,23,0.28)', lineHeight: 18 },

  qrow:         { paddingLeft: S.lg, paddingRight: S.xl, gap: 12 },
  qwrap:        { width: 160, height: 180 },
  qcard:        { flex: 1, padding: S.lg, justifyContent: 'flex-start' },
  qicon:        { width: 46, height: 46, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  qarrow:       { position: 'absolute', right: S.lg, bottom: S.lg },
  qtitle:       { color: COLORS.onHero, fontSize: 14, fontWeight: '700', marginTop: S.md, letterSpacing: 0.2 },
  qsub:         { color: COLORS.onHeroSub, fontSize: 11, marginTop: 3 },

  evWrap:       { marginHorizontal: S.lg, marginBottom: 10 },
  evRow:        { flexDirection: 'row', alignItems: 'center', gap: S.md, padding: S.md },
  evDate:       { backgroundColor: 'rgba(212,160,23,0.13)', borderWidth: 1, borderColor: 'rgba(212,160,23,0.18)', borderRadius: S.sm, paddingHorizontal: S.sm, paddingVertical: 6, alignItems: 'center', minWidth: 40 },
  evDay:        { color: COLORS.gold2, fontSize: 17, fontWeight: '700', lineHeight: 20 },
  evMon:        { color: COLORS.dim, fontSize: 9, letterSpacing: 0.5, marginTop: 2 },
  evTitle:      { color: COLORS.text, fontSize: 13, fontWeight: '500' },
  evLoc:        { color: COLORS.muted, fontSize: 11, marginTop: 3 },
  soonTag:      { backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(245,204,92,0.5)', borderTopColor: 'rgba(255,255,255,0.38)', borderRadius: RADIUS.pill, paddingHorizontal: S.sm, paddingVertical: 3 },
  soonTx:       { color: COLORS.gold3, fontSize: 9, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  empty:        { color: COLORS.dim, fontSize: 13, textAlign: 'center', padding: S.xl },

  footer:       { flexDirection: 'row', alignItems: 'center', gap: S.md, marginHorizontal: S.lg, marginTop: S.lg, backgroundColor: 'rgba(212,160,23,0.08)', borderWidth: 1, borderColor: 'rgba(212,160,23,0.2)', borderRadius: RADIUS.lg, padding: S.md },
  footerLogo:   { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,160,23,0.3)', backgroundColor: '#fff' },
  footerTitle:  { color: COLORS.gold2, fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  footerSub:    { color: COLORS.dim, fontSize: 10, marginTop: 2 },
}));
