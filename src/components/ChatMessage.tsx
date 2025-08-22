
import React from 'react';
import { User, Zap, Copy, Check, Brain, TrendingUp, Target, Lightbulb } from 'lucide-react';
import { useState } from 'react';
import FilePreview from './FilePreview';

interface ChatMessageProps {
  message: {
    id: string;
    content: string;
    isUser: boolean;
    timestamp: Date;
    attachments?: { file: File; preview?: string }[];
    analysis?: {
      complexity_needed: string;
      format_type: string;
      topic_category: string;
      sentiment: string;
      technical_level: string;
      confidence_score: number;
    };
    charts?: Array<{ type: string; description: string }>;
    tables?: Array<{ type: string; content: string }>;
    code_blocks?: Array<{ language: string; code: string }>;
    topic_continuity?: number;
  };
  isTyping?: boolean;
}

const ChatMessage = ({ message, isTyping = false }: ChatMessageProps) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const copyToClipboard = async (text: string, codeId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(codeId);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'brief': return 'text-green-400';
      case 'moderate': return 'text-yellow-400';
      case 'detailed': return 'text-orange-400';
      case 'comprehensive': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getSentimentEmoji = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '🤔';
      case 'neutral': return '😐';
      default: return '🤖';
    }
  };

  const formatContent = (content: string) => {
    if (message.isUser) return content;

    // Split content by code blocks
    const parts = content.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const codeContent = part.slice(3, -3);
        const lines = codeContent.split('\n');
        const language = lines[0]?.trim() || '';
        const code = lines.slice(language ? 1 : 0).join('\n');
        const codeId = `code-${message.id}-${index}`;

        return (
          <div key={index} className="my-4 rounded-lg overflow-hidden border border-border/20">
            <div className="flex items-center justify-between bg-muted/30 px-4 py-2 border-b border-border/20">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {language || 'Code'}
              </span>
              <button
                onClick={() => copyToClipboard(code, codeId)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {copiedCode === codeId ? (
                  <>
                    <Check className="w-3 h-3" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 bg-muted/10 overflow-x-auto">
              <code className="text-sm font-mono text-foreground">{code}</code>
            </pre>
          </div>
        );
      }

      // Format other markdown-like content with enhanced styling
      return (
        <div key={index} className="prose prose-sm max-w-none text-foreground">
          {formatMarkdown(part)}
        </div>
      );
    });
  };

  const formatMarkdown = (text: string) => {
    // Enhanced markdown processing with emoji detection
    let formattedText = text;
    
    // Handle emojis and emotional context
    if (message.analysis?.sentiment) {
      const emoji = getSentimentEmoji(message.analysis.sentiment);
      if (!formattedText.includes(emoji)) {
        formattedText = `${emoji} ${formattedText}`;
      }
    }

    // Handle tables
    if (text.includes('|')) {
      const lines = text.split('\n');
      let inTable = false;
      let tableRows: string[] = [];
      const result: React.ReactNode[] = [];
      let textBuffer = '';

      lines.forEach((line, index) => {
        if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
          if (!inTable) {
            if (textBuffer.trim()) {
              result.push(<div key={`text-${index}`}>{formatInlineMarkdown(textBuffer)}</div>);
              textBuffer = '';
            }
            inTable = true;
            tableRows = [];
          }
          tableRows.push(line);
        } else {
          if (inTable) {
            result.push(renderTable(tableRows, `table-${index}`));
            inTable = false;
            tableRows = [];
          }
          textBuffer += line + '\n';
        }
      });

      if (inTable && tableRows.length > 0) {
        result.push(renderTable(tableRows, 'table-final'));
      }
      if (textBuffer.trim()) {
        result.push(<div key="text-final">{formatInlineMarkdown(textBuffer)}</div>);
      }

      return result.length > 0 ? result : formatInlineMarkdown(formattedText);
    }

    return formatInlineMarkdown(formattedText);
  };

  const renderTable = (rows: string[], key: string) => {
    const tableData = rows.map(row => 
      row.split('|').slice(1, -1).map(cell => cell.trim())
    );

    if (tableData.length === 0) return null;

    const headers = tableData[0];
    const dataRows = tableData.slice(2); // Skip header separator row

    return (
      <div key={key} className="my-4 overflow-x-auto">
        <table className="w-full border border-border/20 rounded-lg overflow-hidden">
          <thead className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10">
            <tr>
              {headers.map((header, index) => (
                <th key={index} className="px-4 py-2 text-left font-semibold border-b border-border/20">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataRows.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-muted/10">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-2 border-b border-border/10 last:border-b-0">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const formatInlineMarkdown = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-cyan-400">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
        return <em key={index} className="italic text-purple-300">{part.slice(1, -1)}</em>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index} className="bg-muted/30 px-1 py-0.5 rounded text-sm font-mono text-cyan-300">{part.slice(1, -1)}</code>;
      }

      // Handle bullet points with enhanced styling
      if (part.includes('\n•') || part.includes('\n-')) {
        const lines = part.split('\n');
        return (
          <div key={index}>
            {lines.map((line, lineIndex) => {
              if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
                return (
                  <div key={lineIndex} className="flex items-start gap-2 my-1">
                    <span className="text-cyan-400 mt-1">✨</span>
                    <span>{line.replace(/^[\s•-]+/, '')}</span>
                  </div>
                );
              }
              return line && <div key={lineIndex}>{line}</div>;
            })}
          </div>
        );
      }

      return part;
    });
  };

  return (
    <div className={`flex items-start space-x-4 mb-6 ${message.isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
      {/* Enhanced Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        message.isUser 
          ? 'bg-gradient-to-r from-cyan-400 to-purple-500' 
          : 'bg-gradient-to-r from-purple-500 to-pink-500 border-2 border-purple-500/20'
      }`}>
        {message.isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Zap className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Message Content */}
      <div className={`flex-1 max-w-[80%] ${message.isUser ? 'text-right' : 'text-left'}`}>
        {/* Analysis Badge (for AI responses) */}
        {!message.isUser && message.analysis && (
          <div className="mb-2 flex items-center gap-2 text-xs">
            <button
              onClick={() => setShowAnalysis(!showAnalysis)}
              className="flex items-center gap-1 px-2 py-1 rounded bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 transition-colors"
            >
              <Brain className="w-3 h-3" />
              {message.analysis.complexity_needed}
            </button>
            {message.analysis.confidence_score && (
              <div className="flex items-center gap-1 px-2 py-1 rounded bg-cyan-500/20 text-cyan-300">
                <Target className="w-3 h-3" />
                {Math.round(message.analysis.confidence_score * 100)}%
              </div>
            )}
            {message.topic_continuity !== undefined && (
              <div className="flex items-center gap-1 px-2 py-1 rounded bg-green-500/20 text-green-300">
                <TrendingUp className="w-3 h-3" />
                {Math.round(message.topic_continuity * 100)}%
              </div>
            )}
          </div>
        )}

        {/* Detailed Analysis Panel */}
        {showAnalysis && message.analysis && (
          <div className="mb-3 p-3 rounded-lg bg-gradient-to-r from-purple-500/5 to-cyan-500/5 border border-purple-500/20">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-muted-foreground">Format:</span>
                <span className="ml-1 text-cyan-300">{message.analysis.format_type}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Topic:</span>
                <span className="ml-1 text-purple-300">{message.analysis.topic_category}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Level:</span>
                <span className="ml-1 text-orange-300">{message.analysis.technical_level}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Sentiment:</span>
                <span className="ml-1">{getSentimentEmoji(message.analysis.sentiment)} {message.analysis.sentiment}</span>
              </div>
            </div>
          </div>
        )}

        <div className={`inline-block rounded-2xl ${
          message.isUser
            ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/20 text-foreground'
            : 'bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 text-foreground'
        }`}>
          {/* Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="p-4 pb-2">
              <div className="flex flex-wrap gap-2">
                {message.attachments.map((attachment, index) => (
                  <FilePreview
                    key={index}
                    file={attachment.file}
                    preview={attachment.preview}
                    showRemove={false}
                    className="max-w-xs h-32"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Text Content */}
          {(message.content || isTyping) && (
            <div className="p-4">
              {isTyping ? (
                <div className="flex items-center space-x-1">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                  <span className="text-sm text-muted-foreground ml-2">🤖 NeonSpark AI is thinking intelligently...</span>
                </div>
              ) : (
                <div className="prose prose-sm max-w-none text-foreground">
                  {formatContent(message.content)}
                </div>
              )}
            </div>
          )}

          {/* Enhanced Features Display */}
          {!message.isUser && (message.charts?.length || message.tables?.length || message.code_blocks?.length) && (
            <div className="px-4 pb-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {message.charts?.length && (
                  <div className="flex items-center gap-1">
                    <Lightbulb className="w-3 h-3" />
                    <span>{message.charts.length} chart{message.charts.length > 1 ? 's' : ''}</span>
                  </div>
                )}
                {message.tables?.length && (
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>{message.tables.length} table{message.tables.length > 1 ? 's' : ''}</span>
                  </div>
                )}
                {message.code_blocks?.length && (
                  <div className="flex items-center gap-1">
                    <Copy className="w-3 h-3" />
                    <span>{message.code_blocks.length} code block{message.code_blocks.length > 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className={`text-xs text-muted-foreground mt-2 ${message.isUser ? 'text-right' : 'text-left'}`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
