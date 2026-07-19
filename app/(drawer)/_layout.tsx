import { Drawer } from 'expo-router/drawer';
import React, { useContext } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { useRouter, usePathname } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SurveyContext } from './(tabs)/surveyContext';

// ─── Custom Drawer Content ────────────────────────────────────────────────────

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { student, survey, count } = useContext(SurveyContext);

  const bg    = isDark ? '#0F172A' : '#FFFFFF';
  const card  = isDark ? '#1E293B' : '#F8FAFC';
  const text  = isDark ? '#F1F5F9' : '#0F172A';
  const muted = isDark ? '#64748B' : '#94A3B8';
  const tint  = Colors[colorScheme ?? 'light'].tint;

  // Initials avatar
  const initials = student.name
    .split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);

  const navItems = [
    { label: 'Dashboard',   route: '/',         emoji: '🏠' },
    { label: 'Contact',     route: '/contact',  emoji: '💬' },
  ];

  const isActive = (route: string) => {
    if (route === '/') return pathname === '/' || pathname === '/index';
    return pathname.startsWith(route);
  };

  return (
    <View style={[styles.drawer, { backgroundColor: bg }]}>
      {/* ── Profile hero ──────────────────────────────────── */}
      <SafeAreaView>
        <View style={[styles.hero, { backgroundColor: isDark ? '#1E293B' : '#EFF6FF' }]}>
          {/* Avatar */}
          <View style={[styles.avatarRing, { borderColor: tint }]}>
            <View style={[styles.avatarCircle, { backgroundColor: `${tint}22` }]}>
              <Text style={[styles.avatarInitials, { color: tint }]}>{initials}</Text>
            </View>
          </View>
          <Text style={[styles.heroName, { color: text }]}>{student.name}</Text>
          <Text style={[styles.heroRole, { color: muted }]}>{student.role}</Text>
          {/* Quick stats */}
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={[styles.heroStatValue, { color: tint }]}>{count}</Text>
              <Text style={[styles.heroStatLabel, { color: muted }]}>Today</Text>
            </View>
            <View style={[styles.heroStatDivider, { backgroundColor: isDark ? '#334155' : '#E2E8F0' }]} />
            <View style={styles.heroStat}>
              <Text style={[styles.heroStatValue, { color: '#10B981' }]}>{survey.length}</Text>
              <Text style={[styles.heroStatLabel, { color: muted }]}>Total</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      {/* ── Nav items ─────────────────────────────────────── */}
      <ScrollView style={styles.nav} showsVerticalScrollIndicator={false}>
        <Text style={[styles.navSection, { color: muted }]}>NAVIGATION</Text>

        {navItems.slice(0, 1).map(item => {
          const active = isActive(item.route);
          return (
            <Pressable
              key={item.route}
              style={({ pressed }) => [
                styles.navItem,
                active && [styles.navItemActive, { backgroundColor: `${tint}15` }],
                pressed && !active && { opacity: 0.7, backgroundColor: isDark ? '#1E293B' : '#F1F5F9' },
              ]}
              onPress={() => { router.push(item.route as any); props.navigation.closeDrawer(); }}
            >
              <View style={[styles.navEmoji, active && { backgroundColor: `${tint}22` }]}>
                <Text style={styles.navEmojiText}>{item.emoji}</Text>
              </View>
              <Text style={[styles.navLabel, { color: active ? tint : text }, active && { fontWeight: '700' }]}>
                {item.label}
              </Text>
              {active && <View style={[styles.navActiveDot, { backgroundColor: tint }]} />}
            </Pressable>
          );
        })}

        <View style={[styles.divider, { backgroundColor: isDark ? '#1E293B' : '#E2E8F0' }]} />
        <Text style={[styles.navSection, { color: muted }]}>MORE</Text>

        {/* Contact item */}
        {(() => {
          const item = navItems[1];
          const active = isActive(item.route);
          return (
            <Pressable
              style={({ pressed }) => [
                styles.navItem,
                active && [styles.navItemActive, { backgroundColor: `${tint}15` }],
                pressed && !active && { opacity: 0.7, backgroundColor: isDark ? '#1E293B' : '#F1F5F9' },
              ]}
              onPress={() => { router.push(item.route as any); props.navigation.closeDrawer(); }}
            >
              <View style={[styles.navEmoji, active && { backgroundColor: `${tint}22` }]}>
                <Text style={styles.navEmojiText}>{item.emoji}</Text>
              </View>
              <Text style={[styles.navLabel, { color: active ? tint : text }, active && { fontWeight: '700' }]}>
                {item.label}
              </Text>
              {active && <View style={[styles.navActiveDot, { backgroundColor: tint }]} />}
            </Pressable>
          );
        })()}
      </ScrollView>

      {/* ── Footer ────────────────────────────────────────── */}
      <View style={[styles.footer, { borderTopColor: isDark ? '#1E293B' : '#E2E8F0' }]}>
        <Text style={[styles.footerText, { color: muted }]}>Survey App v1.0</Text>
        <Text style={[styles.footerSub, { color: isDark ? '#334155' : '#CBD5E1' }]}>
          Built with Expo + React Native
        </Text>
      </View>
    </View>
  );
}

// ─── Drawer Layout ────────────────────────────────────────────────────────────

export default function DrawerLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'slide',
        drawerStyle: {
          width: '78%',
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        },
        overlayColor: 'rgba(0,0,0,0.5)',
        swipeEdgeWidth: 50,
      }}
    >
      <Drawer.Screen name="(tabs)" options={{ title: 'Survey App', headerShown: false }} />
      <Drawer.Screen name="contact"  options={{ title: 'Contact',    headerShown: false }} />
    </Drawer>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  drawer: { flex: 1 },

  // Hero
  hero: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  avatarRing: {
    width: 84, height: 84, borderRadius: 42,
    borderWidth: 2.5,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 76, height: 76, borderRadius: 38,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarInitials: { fontSize: 28, fontWeight: '800' },
  heroName: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  heroRole: { fontSize: 12, marginTop: 4, textAlign: 'center', fontWeight: '500' },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 24,
    gap: 20,
  },
  heroStat: { alignItems: 'center' },
  heroStatValue: { fontSize: 20, fontWeight: '800' },
  heroStatLabel: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  heroStatDivider: { width: 1, height: 30 },

  // Nav
  nav: { flex: 1, paddingHorizontal: 12, paddingTop: 8 },
  navSection: {
    fontSize: 10, fontWeight: '700', letterSpacing: 1.2,
    marginTop: 16, marginBottom: 6, paddingLeft: 12,
  },
  navItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 12,
    borderRadius: 14, marginBottom: 2, gap: 12,
  },
  navItemActive: { borderRadius: 14 },
  navEmoji: {
    width: 38, height: 38, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  navEmojiText: { fontSize: 20 },
  navLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  navActiveDot: { width: 6, height: 6, borderRadius: 3 },

  divider: { height: 1, marginHorizontal: 12, marginVertical: 8 },

  // Footer
  footer: {
    borderTopWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  footerText: { fontSize: 13, fontWeight: '600' },
  footerSub: { fontSize: 11, marginTop: 2 },
});
