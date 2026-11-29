import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import {
  Sparkles,
  Send,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '@/constants/theme';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { aiService } from '@/services/aiService';
import { BASE_URL } from '@/services/api';

const AI_BOT_IMG = require('../../assets/images/ai-bot.jpg');

const SUGGESTED_QUESTIONS = [
  "What's my skin type?",
  'Best serum for me?',
  'How to reduce acne?',
];

const querySchema = Yup.object().shape({
  query: Yup.string().trim().min(2).max(500).required(),
});

export default function AssistantScreen() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [feedbackGiven, setFeedbackGiven] = useState({});
  const scrollViewRef = useRef(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, loading]);

  const handleSend = async (queryText) => {
    if (!queryText || !queryText.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      isAssistant: false,
      text: queryText.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await aiService.chat(queryText.trim(), conversationId, 'general');
      if (response.conversationId) {
        setConversationId(response.conversationId);
      }

      const assistantMessage = {
        id: response.messageId || (Date.now() + 1).toString(),
        isAssistant: true,
        text: response.reply || response.answer,
        suggestedIngredients: response.suggestedIngredients || [],
        citations: response.citations || [],
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const detail = err?.message ? ` (${err.message})` : '';
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          isAssistant: true,
          text: `Temporary network delay connecting to AI (${BASE_URL}). Please try again.${detail}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (msgId, type) => {
    if (!conversationId) return;
    try {
      await aiService.submitFeedback(conversationId, msgId, type);
      setFeedbackGiven((prev) => ({ ...prev, [msgId]: type }));
    } catch {}
  };

  const handleResetChat = () => {
    if (messages.length === 0) return;
    Alert.alert('New Chat', 'Clear current conversation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          setMessages([]);
          setConversationId(null);
          setFeedbackGiven({});
        },
      },
    ]);
  };

  return (
    <ScreenContainer scrollable={false} padded={false} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Minimal Header */}
        <View style={styles.header}>
          <View style={styles.headerBotBadge}>
            <Image source={AI_BOT_IMG} style={styles.headerBotImg} resizeMode="cover" />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.headerTitle}>AI Beauty Assistant</Text>
            <Text style={styles.headerSubtitle}>Skincare Science & Guidance</Text>
          </View>
          {messages.length > 0 ? (
            <TouchableOpacity
              onPress={handleResetChat}
              style={styles.resetBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <RotateCcw size={16} color={COLORS.textPrimary} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Conversation Area */}
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[
            styles.scrollContent,
            messages.length === 0 && styles.emptyScrollContent,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            /* Minimal Welcome Hero with AI Bot */
            <View style={styles.welcomeHero}>
              <View style={styles.botAvatarRing}>
                <Image source={AI_BOT_IMG} style={styles.botHeroImg} resizeMode="cover" />
              </View>

              <View style={styles.welcomeCard}>
                <Text style={styles.welcomeGreeting}>Hello! ✨</Text>
                <Text style={styles.welcomeBody}>
                  How can I help you with your skincare today?
                </Text>
              </View>

              <View style={styles.promptsCol}>
                {SUGGESTED_QUESTIONS.map((q, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.promptPill}
                    onPress={() => handleSend(q)}
                    activeOpacity={0.8}
                  >
                    <Sparkles size={14} color="#C9A96E" />
                    <Text style={styles.promptText}>{q}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            /* Minimal Chat Bubbles */
            messages.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.messageRow,
                  item.isAssistant ? styles.assistantRow : styles.userRow,
                ]}
              >
                {item.isAssistant ? (
                  <Image source={AI_BOT_IMG} style={styles.chatBotMini} resizeMode="cover" />
                ) : null}

                <View
                  style={[
                    styles.messageBubble,
                    item.isAssistant ? styles.assistantBubble : styles.userBubble,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      item.isAssistant ? styles.assistantText : styles.userText,
                    ]}
                  >
                    {item.text}
                  </Text>

                  {item.suggestedIngredients && item.suggestedIngredients.length > 0 ? (
                    <View style={styles.pillsRow}>
                      {item.suggestedIngredients.slice(0, 4).map((ing, idx) => (
                        <View key={idx} style={styles.ingredientBadge}>
                          <Text style={styles.ingredientBadgeText}>{ing}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}

                  {item.isAssistant ? (
                    <View style={styles.feedbackRow}>
                      <TouchableOpacity
                        onPress={() => handleFeedback(item.id, 'helpful')}
                        style={[
                          styles.feedbackBtn,
                          feedbackGiven[item.id] === 'helpful' && styles.feedbackBtnActive,
                        ]}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      >
                        <ThumbsUp
                          size={12}
                          color={feedbackGiven[item.id] === 'helpful' ? COLORS.burgundy : COLORS.textMuted}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleFeedback(item.id, 'not_helpful')}
                        style={[
                          styles.feedbackBtn,
                          feedbackGiven[item.id] === 'not_helpful' && styles.feedbackBtnActive,
                        ]}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      >
                        <ThumbsDown
                          size={12}
                          color={feedbackGiven[item.id] === 'not_helpful' ? COLORS.burgundy : COLORS.textMuted}
                        />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              </View>
            ))
          )}

          {loading ? (
            <View style={styles.loadingBubble}>
              <ActivityIndicator size="small" color="#C9A96E" />
              <Text style={styles.loadingText}>Thinking...</Text>
            </View>
          ) : null}
        </ScrollView>

        {/* Minimal Input Bar */}
        <Formik
          initialValues={{ query: '' }}
          validationSchema={querySchema}
          onSubmit={async (values, { resetForm }) => {
            const text = values.query;
            resetForm();
            await handleSend(text);
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values }) => (
            <View style={styles.inputBarWrap}>
              <View style={styles.inputBar}>
                <TextInput
                  style={styles.chatInput}
                  placeholder="Type a message..."
                  placeholderTextColor={COLORS.textMuted}
                  value={values.query}
                  onChangeText={handleChange('query')}
                  onBlur={handleBlur('query')}
                  onSubmitEditing={handleSubmit}
                  returnKeyType="send"
                />
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={!values.query.trim() || loading}
                  style={[
                    styles.sendBtn,
                    (!values.query.trim() || loading) && styles.sendBtnDisabled,
                  ]}
                >
                  <Send size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Formik>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(201, 169, 110, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  headerBotBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: 'hidden',
    backgroundColor: '#1C1A18',
    borderWidth: 1.5,
    borderColor: '#C9A96E',
  },
  headerBotImg: { width: '100%', height: '100%' },
  headerTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 19,
    color: '#2C1A14',
  },
  headerSubtitle: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: '#8A7060',
  },
  resetBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(201, 169, 110, 0.25)',
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 24,
  },
  emptyScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  welcomeHero: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  botAvatarRing: {
    width: 124,
    height: 124,
    borderRadius: 62,
    overflow: 'hidden',
    backgroundColor: '#1C1A18',
    borderWidth: 2,
    borderColor: 'rgba(201, 169, 110, 0.7)',
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  botHeroImg: {
    width: '100%',
    height: '100%',
  },
  welcomeCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.74)',
    borderRadius: RADIUS.xl,
    padding: SPACING.md + 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    width: '100%',
    marginBottom: SPACING.lg,
    ...SHADOWS.subtle,
  },
  welcomeGreeting: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: '#2C1A14',
    marginBottom: 4,
  },
  welcomeBody: {
    ...TYPOGRAPHY.bodyMedium,
    color: '#5C4033',
    textAlign: 'center',
  },
  promptsCol: {
    width: '100%',
    gap: 10,
  },
  promptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: RADIUS.full,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    ...SHADOWS.subtle,
  },
  promptText: {
    ...TYPOGRAPHY.bodyMedium,
    fontSize: 13,
    color: '#2C1A14',
    fontWeight: '500',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: SPACING.md,
  },
  assistantRow: { justifyContent: 'flex-start' },
  userRow: { justifyContent: 'flex-end' },
  chatBotMini: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
    backgroundColor: '#1C1A18',
    borderWidth: 1,
    borderColor: '#C9A96E',
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
  },
  assistantBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomLeftRadius: 6,
  },
  userBubble: {
    backgroundColor: '#1C1C1E',
    borderBottomRightRadius: 6,
  },
  messageText: {
    ...TYPOGRAPHY.bodyMedium,
    lineHeight: 20,
  },
  assistantText: { color: '#2C1A14' },
  userText: { color: '#FFFFFF' },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  ingredientBadge: {
    backgroundColor: 'rgba(201, 169, 110, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  ingredientBadgeText: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: '#5C4033',
    fontWeight: '600',
  },
  feedbackRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 6,
  },
  feedbackBtn: {
    padding: 4,
    borderRadius: RADIUS.full,
  },
  feedbackBtnActive: {
    backgroundColor: 'rgba(201, 169, 110, 0.2)',
  },
  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
  },
  loadingText: {
    ...TYPOGRAPHY.caption,
    color: '#7A5C4A',
  },
  inputBarWrap: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: RADIUS.full,
    paddingLeft: 18,
    paddingRight: 6,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    ...SHADOWS.subtle,
  },
  chatInput: {
    flex: 1,
    ...TYPOGRAPHY.bodyMedium,
    color: '#2C1A14',
    paddingVertical: 6,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
});
