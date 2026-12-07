import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Ban, Send, ShieldAlert } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';

export function MessagesScreen({
  initialChatId,
  onClearInitialChat,
}: {
  initialChatId?: string | null;
  onClearInitialChat: () => void;
}) {
  const {
    currentUser,
    allProfiles,
    chats,
    messagesByChat,
    sendMessage,
    blockUser,
    t,
  } = useApp();
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId ?? null);
  const [draft, setDraft] = useState('');

  const selectedChatId = activeChatId ?? initialChatId ?? null;
  const activeChat = chats.find((c) => c.id === selectedChatId);

  if (activeChat) {
    const participant = allProfiles.find((p) => p.id === activeChat.participantId);
    const msgs = messagesByChat[activeChat.id] ?? [];

    return (
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Chat Header */}
        <View style={styles.chatHeader}>
          <TouchableOpacity
            onPress={() => {
              setActiveChatId(null);
              onClearInitialChat();
            }}
            style={styles.backBtn}
          >
            <ArrowLeft size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          {participant && <Image source={{ uri: participant.photos[0] }} style={styles.smallAvatar} />}
          <Text style={styles.chatTitle}>{participant?.fullName ?? 'Chat'}</Text>
          {participant && (
            <TouchableOpacity
              onPress={() => {
                Alert.alert('Block User', 'Blocking ends this chat and hides both profiles.', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Block',
                    style: 'destructive',
                    onPress: () => {
                      blockUser(participant.id);
                      setActiveChatId(null);
                      onClearInitialChat();
                    },
                  },
                ]);
              }}
            >
              <Ban size={20} color={Colors.danger} />
            </TouchableOpacity>
          )}
        </View>

        {/* PRD B7.2 Safety Banner */}
        <View style={styles.safetyBanner}>
          <ShieldAlert size={16} color={Colors.warning} />
          <Text style={styles.safetyText}>{t.chat.safetyBanner}</Text>
        </View>

        <ScrollView contentContainerStyle={styles.msgsContent}>
          {msgs.map((m) => {
            const mine = m.senderId === currentUser.id;
            return (
              <View key={m.id} style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther]}>
                <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>{m.text}</Text>
              </View>
            );
          })}
          <Text style={styles.maskHint}>{t.chat.contactMaskedNote}</Text>
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={t.chat.typePlaceholder}
            placeholderTextColor={Colors.textMuted}
            style={styles.msgInput}
            maxLength={1000}
          />
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={() => {
              sendMessage(activeChat.id, draft);
              setDraft('');
            }}
          >
            <Send size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.chat.title}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.listContent}>
        {chats.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t.chat.emptyChats}</Text>
          </View>
        ) : (
          chats.map((c) => {
            const p = allProfiles.find((x) => x.id === c.participantId);
            if (!p) return null;
            return (
              <TouchableOpacity
                key={c.id}
                style={styles.threadCard}
                onPress={() => setActiveChatId(c.id)}
              >
                <Image source={{ uri: p.photos[0] }} style={styles.threadAvatar} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.threadName}>{p.fullName}</Text>
                  <Text style={styles.threadLast} numberOfLines={1}>
                    {c.lastMessage}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 50,
    paddingHorizontal: Spacing.xl,
    paddingBottom: 14,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  listContent: { padding: Spacing.lg },
  emptyCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.xl,
    borderRadius: Radii.lg,
    alignItems: 'center',
  },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  threadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
  },
  threadAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.surfaceMuted },
  threadName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  threadLast: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  chatHeader: {
    paddingTop: 48,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: { width: 36, height: 40, justifyContent: 'center' },
  smallAvatar: { width: 36, height: 36, borderRadius: 18 },
  chatTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  safetyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.warningSoft,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
  },
  safetyText: { flex: 1, fontSize: 11, color: Colors.warning },
  msgsContent: { padding: Spacing.lg },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: Radii.md,
    marginBottom: 8,
  },
  bubbleMine: { alignSelf: 'flex-end', backgroundColor: Colors.crimsonPrimary },
  bubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bubbleText: { fontSize: 14, color: Colors.textPrimary },
  bubbleTextMine: { color: '#FFF' },
  maskHint: { fontSize: 11, color: Colors.textMuted, textAlign: 'center', marginTop: 12 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },
  msgInput: {
    flex: 1,
    minHeight: 44,
    backgroundColor: Colors.background,
    borderRadius: Radii.pill,
    paddingHorizontal: 16,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.crimsonPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
