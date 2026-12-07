import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Colors, Radii } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { Language } from '../i18n/translations';

export function SangamLogoMark({
  size = 56,
  color = Colors.creamGold,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <Circle cx="28" cy="24" r="4.5" fill={color} />
      <Circle cx="52" cy="24" r="4.5" fill={color} />
      <Path
        d="M40 10C38 14 38 17 40 20C42 17 42 14 40 10Z"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M34 14C34 17 36 19 38 20"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Path
        d="M46 14C46 17 44 19 42 20"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Path
        d="M16 42C16 32 28 29 36 37C41 42 41 51 34 58C26 53 16 49 16 42Z"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M64 42C64 32 52 29 44 37C39 42 39 51 46 58C54 53 64 49 64 42Z"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14 63C26 57 38 61 52 60C59 59.5 64 58 67 56"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </Svg>
  );
}

const LANG_ORDER: Language[] = ['en', 'hi', 'hinglish'];
const LANG_LABEL: Record<Language, string> = {
  en: 'EN',
  hi: 'हिन्दी',
  hinglish: 'Hinglish',
};

export function LanguageSwitchPill({ light = false }: { light?: boolean }) {
  const { lang, setLang } = useApp();
  const nextLang = LANG_ORDER[(LANG_ORDER.indexOf(lang) + 1) % LANG_ORDER.length];

  return (
    <TouchableOpacity
      onPress={() => setLang(nextLang)}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel="Switch language between English, Hindi and Hinglish"
      style={[styles.pill, light ? styles.pillLight : styles.pillDark]}
    >
      <View style={styles.pillInner}>
        <Text style={[styles.pillText, light ? styles.textLight : styles.textDark]}>
          {LANG_LABEL[lang]}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 34,
    minWidth: 62,
    paddingHorizontal: 12,
    borderRadius: Radii.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillLight: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245,235,214,0.4)',
  },
  pillDark: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pillInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  textLight: {
    color: Colors.creamLight,
  },
  textDark: {
    color: Colors.maroonDeep,
  },
});
