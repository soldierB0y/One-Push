import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatMessage } from '@/types/Transaction';
import DatabaseService from '@/services/DatabaseService';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

const BOT_RESPONSES = [
  'Entendido, he registrado tu consulta. ¿En qué más puedo ayudarte?',
  'Interesante punto. Déjame analizarlo. ¿Tienes alguna otra pregunta?',
  'Gracias por compartirlo. Puedo ayudarte con seguimiento de gastos, análisis o reportes.',
  'Recibido. ¿Te gustaría ver un resumen de tus finanzas este mes?',
  'Buena observación. ¿Necesitas ayuda con alguna categoría específica?',
  'He notado que puedes mejorar tu ahorro este mes. ¿Quieres que te muestre los datos?',
  'Para responder mejor, ¿podrías darme más detalles sobre tu consulta?',
  'Excelente pregunta. Basado en tus datos, tengo algunas recomendaciones.',
];

function parseMarkdown(text: string): React.ReactNode[] {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];

  lines.forEach((line, lineIndex) => {
    const trimmed = line.trim();

    // Code block lines
    if (trimmed.startsWith('```')) {
      return;
    }

    // List items
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const content = trimmed.substring(2);
      elements.push(
        <Text key={lineIndex} style={styles.listItem}>
          {'\u2022  '}
          {parseInlineMarkdown(content)}
        </Text>
      );
      return;
    }

    // Regular text line
    if (trimmed) {
      elements.push(
        <Text key={lineIndex}>
          {parseInlineMarkdown(trimmed)}
          {lineIndex < lines.length - 1 ? '\n' : ''}
        </Text>
      );
    }
  });

  return elements;
}

function parseInlineMarkdown(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Match **bold**, *italic*, `code`
  const regex = /(\*\*(.+?)\*\*)|(\*(.+?)\*)|(`(.+?)`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Text before match
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    if (match[2]) {
      // Bold **text**
      parts.push(
        <Text key={match.index} style={{ fontWeight: 'bold' }}>
          {match[2]}
        </Text>
      );
    } else if (match[4]) {
      // Italic *text*
      parts.push(
        <Text key={match.index} style={{ fontStyle: 'italic' }}>
          {match[4]}
        </Text>
      );
    } else if (match[6]) {
      // Code `text`
      parts.push(
        <Text
          key={match.index}
          style={{
            fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
            backgroundColor: 'rgba(0,0,0,0.08)',
            paddingHorizontal: 4,
            borderRadius: 3,
            fontSize: 13,
          }}
        >
          {match[6]}
        </Text>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}

function formatTime(isoString: string): string {
  const date = new Date(isoString);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, isTyping]);

  async function loadHistory() {
    try {
      await DatabaseService.initialize();
      const history = await DatabaseService.getChatHistory();
      if (history.length === 0) {
        const welcome: ChatMessage = {
          id: 'welcome',
          role: 'assistant',
          content: 'Hola, soy tu asistente IA. ¿En qué puedo ayudarte hoy? Puedo ayudarte con tus finanzas, gastos y más.',
          createdAt: new Date().toISOString(),
        };
        setMessages([welcome]);
      } else {
        setMessages(history);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function sendMessage() {
    const text = inputText.trim();
    if (!text || isTyping) return;

    const userMessage = await DatabaseService.saveMessage('user', text);
    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI response after 1 second
    setTimeout(async () => {
      const response = BOT_RESPONSES[Math.floor(Math.random() * BOT_RESPONSES.length)];
      const botMessage = await DatabaseService.saveMessage('assistant', response);
      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  }

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: '#E5E7EB' }]}>
        <Text style={[styles.headerIcon]}>{'\uD83E\uDD16'}</Text>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Asistente IA</Text>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <View
              key={msg.id}
              style={[styles.messageRow, isUser && styles.messageRowUser]}
            >
              {/* Avatar */}
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: isUser ? '#007AFF' : '#6B7280' },
                ]}
              >
                <Text style={styles.avatarText}>{isUser ? 'U' : 'AI'}</Text>
              </View>

              {/* Bubble */}
              <View
                style={[
                  styles.bubble,
                  isUser
                    ? [styles.bubbleUser, { backgroundColor: '#007AFF' }]
                    : [styles.bubbleBot, { backgroundColor: colorScheme === 'dark' ? '#2A2A2E' : '#F3F4F6' }],
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    { color: isUser ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {isUser ? msg.content : parseMarkdown(msg.content)}
                </Text>
                <Text
                  style={[
                    styles.timestamp,
                    { color: isUser ? 'rgba(255,255,255,0.7)' : '#9CA3AF' },
                  ]}
                >
                  {formatTime(msg.createdAt)}
                </Text>
              </View>
            </View>
          );
        })}

        {isTyping && (
          <View style={styles.messageRow}>
            <View style={[styles.avatar, { backgroundColor: '#6B7280' }]}>
              <Text style={styles.avatarText}>AI</Text>
            </View>
            <View style={[styles.bubble, styles.bubbleBot, { backgroundColor: colorScheme === 'dark' ? '#2A2A2E' : '#F3F4F6' }]}>
              <ActivityIndicator size="small" color="#9CA3AF" />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Bar */}
      <View
        style={[
          styles.inputBar,
          {
            backgroundColor: colors.background,
            borderTopColor: '#E5E7EB',
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ]}
      >
        <TextInput
          style={[
            styles.textInput,
            {
              backgroundColor: colorScheme === 'dark' ? '#2A2A2E' : '#F3F4F6',
              color: colors.text,
            },
          ]}
          placeholder="Escribe tu mensaje..."
          placeholderTextColor="#9CA3AF"
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={sendMessage}
          returnKeyType="send"
          editable={!isTyping}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            { backgroundColor: inputText.trim() && !isTyping ? colors.tint : '#D1D5DB' },
          ]}
          onPress={sendMessage}
          disabled={!inputText.trim() || isTyping}
        >
          <Text style={styles.sendIcon}>{'\u27A4\uFE0F'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  headerIcon: {
    fontSize: 28,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 8,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  bubble: {
    maxWidth: '75%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleUser: {
    borderBottomRightRadius: 4,
  },
  bubbleBot: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  listItem: {
    fontSize: 15,
    lineHeight: 21,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
  },
  textInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    fontSize: 15,
    marginRight: 8,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIcon: {
    fontSize: 18,
  },
});
