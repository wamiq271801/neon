
import { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  addDoc, 
  deleteDoc,
  updateDoc,
  serverTimestamp,
  getDocs,
  limit
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';

export interface ChatSession {
  id: string;
  title: string;
  createdAt: any;
  updatedAt: any;
  messageCount?: number;
}

export interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  sessionId?: string;
}

export const useChatSessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  // Optimized session loading with limit
  useEffect(() => {
    if (!user) {
      setSessions([]);
      setCurrentMessages([]);
      setLoading(false);
      return;
    }

    const sessionsRef = collection(db, 'users', user.uid, 'sessions');
    const q = query(sessionsRef, orderBy('updatedAt', 'desc'), limit(20)); // Limit for performance

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatSession[];
      
      setSessions(sessionsData);
      setLoading(false);
    }, (error) => {
      console.error('Session loading error:', error);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  // Fast session creation
  const createSession = useCallback(async (title?: string): Promise<string | null> => {
    if (!user) return null;

    try {
      const sessionsRef = collection(db, 'users', user.uid, 'sessions');
      const docRef = await addDoc(sessionsRef, {
        title: title || 'New Chat',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        messageCount: 0
      });
      
      return docRef.id;
    } catch (error) {
      console.error('Session creation error:', error);
      return null;
    }
  }, [user]);

  // Optimized message saving
  const saveMessage = useCallback(async (sessionId: string, message: Message): Promise<void> => {
    if (!user || !sessionId) return;

    try {
      // Save message and update session in parallel
      const messagesRef = collection(db, 'users', user.uid, 'sessions', sessionId, 'messages');
      const sessionRef = doc(db, 'users', user.uid, 'sessions', sessionId);

      const [, session] = await Promise.all([
        addDoc(messagesRef, {
          content: message.content,
          isUser: message.isUser,
          timestamp: serverTimestamp()
        }),
        // Get current session data
        sessions.find(s => s.id === sessionId)
      ]);

      // Update session metadata
      const newMessageCount = (session?.messageCount || 0) + 1;
      await updateDoc(sessionRef, {
        updatedAt: serverTimestamp(),
        messageCount: newMessageCount
      });
    } catch (error) {
      console.error('Message save error:', error);
    }
  }, [user, sessions]);

  // Fast message loading with caching
  const loadSessionMessages = useCallback(async (sessionId: string): Promise<Message[]> => {
    if (!user || !sessionId) return [];

    try {
      const messagesRef = collection(db, 'users', user.uid, 'sessions', sessionId, 'messages');
      const q = query(messagesRef, orderBy('timestamp', 'asc'), limit(50)); // Limit for performance
      const snapshot = await getDocs(q);
      
      const messages = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          content: data.content,
          isUser: data.isUser,
          timestamp: data.timestamp?.toDate() || new Date(),
          sessionId
        };
      }) as Message[];

      setCurrentMessages(messages);
      return messages;
    } catch (error) {
      console.error('Message loading error:', error);
      return [];
    }
  }, [user]);

  // Fast title generation
  const generateSessionTitle = useCallback((firstMessage: string): string => {
    return firstMessage.trim().slice(0, 40) + (firstMessage.length > 40 ? '...' : '');
  }, []);

  // Quick title update
  const updateSessionTitleFromFirstMessage = useCallback(async (sessionId: string, firstMessage: string): Promise<void> => {
    if (!user || !sessionId) return;

    try {
      const title = generateSessionTitle(firstMessage);
      const sessionRef = doc(db, 'users', user.uid, 'sessions', sessionId);
      await updateDoc(sessionRef, { title });
    } catch (error) {
      console.error('Title update error:', error);
    }
  }, [user, generateSessionTitle]);

  // Fast session deletion
  const deleteSession = useCallback(async (sessionId: string): Promise<void> => {
    if (!user) return;

    try {
      // Delete session document (messages will be deleted by Firestore rules)
      const sessionRef = doc(db, 'users', user.uid, 'sessions', sessionId);
      await deleteDoc(sessionRef);
      
      // Clear local messages if this was the active session
      setCurrentMessages(prev => prev.filter(msg => msg.sessionId !== sessionId));
    } catch (error) {
      console.error('Session deletion error:', error);
    }
  }, [user]);

  // Quick title update
  const updateSessionTitle = useCallback(async (sessionId: string, title: string): Promise<void> => {
    if (!user) return;

    try {
      const sessionRef = doc(db, 'users', user.uid, 'sessions', sessionId);
      await updateDoc(sessionRef, { title });
    } catch (error) {
      console.error('Title update error:', error);
    }
  }, [user]);

  return {
    sessions,
    currentMessages,
    loading,
    createSession,
    saveMessage,
    loadSessionMessages,
    updateSessionTitleFromFirstMessage,
    deleteSession,
    updateSessionTitle,
    setCurrentMessages
  };
};
