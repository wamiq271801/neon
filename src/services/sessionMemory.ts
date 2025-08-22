interface ConversationEntry {
  id: string;
  userMessage: string;
  aiResponse: string;
  timestamp: number;
  codeGenerated: boolean;
  technologies: string[];
  complexity: 'simple' | 'moderate' | 'complex';
}

interface SessionContext {
  sessionId: string;
  conversations: ConversationEntry[];
  userPreferences: {
    preferredComplexity: 'simple' | 'moderate' | 'complex';
    favoriteTopics: string[];
    codeGenerationFrequency: number;
    responseStyle: 'concise' | 'detailed' | 'technical';
  };
  currentProject?: {
    name: string;
    technologies: string[];
    files: string[];
    lastModified: number;
  };
  lastActive: number;
}

class SessionMemoryManager {
  private sessions = new Map<string, SessionContext>();
  private maxConversationsPerSession = 50;
  private maxSessions = 100;
  private sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours

  createSession(sessionId: string): SessionContext {
    const session: SessionContext = {
      sessionId,
      conversations: [],
      userPreferences: {
        preferredComplexity: 'moderate',
        favoriteTopics: [],
        codeGenerationFrequency: 0,
        responseStyle: 'detailed'
      },
      lastActive: Date.now()
    };

    this.sessions.set(sessionId, session);
    this.cleanupOldSessions();
    
    console.log(`📝 Created new session: ${sessionId}`);
    return session;
  }

  addConversation(
    sessionId: string, 
    userMessage: string, 
    aiResponse: string,
    metadata: {
      codeGenerated?: boolean;
      technologies?: string[];
      complexity?: 'simple' | 'moderate' | 'complex';
    } = {}
  ): void {
    let session = this.sessions.get(sessionId);
    
    if (!session) {
      session = this.createSession(sessionId);
    }

    const conversation: ConversationEntry = {
      id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userMessage,
      aiResponse,
      timestamp: Date.now(),
      codeGenerated: metadata.codeGenerated || false,
      technologies: metadata.technologies || [],
      complexity: metadata.complexity || 'moderate'
    };

    session.conversations.push(conversation);
    session.lastActive = Date.now();

    // Keep only recent conversations
    if (session.conversations.length > this.maxConversationsPerSession) {
      session.conversations = session.conversations.slice(-this.maxConversationsPerSession);
    }

    // Update user preferences based on conversation
    this.updateUserPreferences(session, conversation);

    console.log(`💾 Added conversation to session ${sessionId}`);
  }

  getSessionContext(sessionId: string): SessionContext | null {
    const session = this.sessions.get(sessionId);
    
    if (!session) {
      return null;
    }

    // Update last active
    session.lastActive = Date.now();
    
    return session;
  }

  getRecentConversations(sessionId: string, count: number = 5): ConversationEntry[] {
    const session = this.sessions.get(sessionId);
    
    if (!session) {
      return [];
    }

    return session.conversations.slice(-count);
  }

  getContextSummary(sessionId: string): string {
    const session = this.sessions.get(sessionId);
    
    if (!session || session.conversations.length === 0) {
      return "No previous conversation context.";
    }

    const recentConversations = session.conversations.slice(-3);
    const technologies = new Set<string>();
    let codeGenerationCount = 0;

    recentConversations.forEach(conv => {
      conv.technologies.forEach(tech => technologies.add(tech));
      if (conv.codeGenerated) codeGenerationCount++;
    });

    const parts = [
      `Recent activity: ${recentConversations.length} conversations`,
      technologies.size > 0 ? `Technologies: ${Array.from(technologies).join(', ')}` : null,
      codeGenerationCount > 0 ? `Code generated: ${codeGenerationCount} times` : null,
      `Preferred complexity: ${session.userPreferences.preferredComplexity}`
    ].filter(Boolean);

    return parts.join('. ');
  }

  updateProjectContext(
    sessionId: string, 
    projectName: string, 
    technologies: string[], 
    files: string[]
  ): void {
    const session = this.sessions.get(sessionId);
    
    if (!session) {
      return;
    }

    session.currentProject = {
      name: projectName,
      technologies,
      files,
      lastModified: Date.now()
    };

    console.log(`📁 Updated project context for session ${sessionId}: ${projectName}`);
  }

  getUserPreferences(sessionId: string): SessionContext['userPreferences'] | null {
    const session = this.sessions.get(sessionId);
    return session?.userPreferences || null;
  }

  private updateUserPreferences(session: SessionContext, conversation: ConversationEntry): void {
    // Update complexity preference based on recent usage
    const recentComplexities = session.conversations.slice(-10).map(c => c.complexity);
    const complexityCount = {
      simple: recentComplexities.filter(c => c === 'simple').length,
      moderate: recentComplexities.filter(c => c === 'moderate').length,
      complex: recentComplexities.filter(c => c === 'complex').length
    };

    const preferredComplexity = Object.entries(complexityCount)
      .reduce((a, b) => complexityCount[a[0] as keyof typeof complexityCount] > complexityCount[b[0] as keyof typeof complexityCount] ? a : b)[0] as 'simple' | 'moderate' | 'complex';

    session.userPreferences.preferredComplexity = preferredComplexity;

    // Update code generation frequency
    const codeGenCount = session.conversations.filter(c => c.codeGenerated).length;
    session.userPreferences.codeGenerationFrequency = codeGenCount / session.conversations.length;

    // Update favorite topics based on technologies
    const allTechnologies = session.conversations.flatMap(c => c.technologies);
    const techCount = allTechnologies.reduce((acc, tech) => {
      acc[tech] = (acc[tech] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    session.userPreferences.favoriteTopics = Object.entries(techCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([tech]) => tech);
  }

  private cleanupOldSessions(): void {
    const now = Date.now();
    const sessionsToDelete: string[] = [];

    this.sessions.forEach((session, sessionId) => {
      if (now - session.lastActive > this.sessionTimeout) {
        sessionsToDelete.push(sessionId);
      }
    });

    sessionsToDelete.forEach(sessionId => {
      this.sessions.delete(sessionId);
      console.log(`🗑️ Cleaned up old session: ${sessionId}`);
    });

    // If we still have too many sessions, remove the oldest ones
    if (this.sessions.size > this.maxSessions) {
      const sortedSessions = Array.from(this.sessions.entries())
        .sort(([,a], [,b]) => a.lastActive - b.lastActive);

      const toRemove = sortedSessions.slice(0, this.sessions.size - this.maxSessions);
      toRemove.forEach(([sessionId]) => {
        this.sessions.delete(sessionId);
        console.log(`🗑️ Removed excess session: ${sessionId}`);
      });
    }
  }

  getMemoryStats(): {
    totalSessions: number;
    totalConversations: number;
    averageConversationsPerSession: number;
    oldestSessionAge: number;
  } {
    const now = Date.now();
    let totalConversations = 0;
    let oldestSession = now;

    this.sessions.forEach(session => {
      totalConversations += session.conversations.length;
      if (session.lastActive < oldestSession) {
        oldestSession = session.lastActive;
      }
    });

    return {
      totalSessions: this.sessions.size,
      totalConversations,
      averageConversationsPerSession: this.sessions.size > 0 ? totalConversations / this.sessions.size : 0,
      oldestSessionAge: now - oldestSession
    };
  }

  exportSession(sessionId: string): any {
    const session = this.sessions.get(sessionId);
    return session ? JSON.parse(JSON.stringify(session)) : null;
  }

  importSession(sessionData: any): void {
    if (sessionData && sessionData.sessionId) {
      this.sessions.set(sessionData.sessionId, sessionData);
      console.log(`📥 Imported session: ${sessionData.sessionId}`);
    }
  }

  clearSession(sessionId: string): void {
    this.sessions.delete(sessionId);
    console.log(`🗑️ Cleared session: ${sessionId}`);
  }

  clearAllSessions(): void {
    this.sessions.clear();
    console.log('🗑️ Cleared all sessions');
  }
}

export const sessionMemory = new SessionMemoryManager();
export default sessionMemory;
