import React from 'react';
import Badge from './Badge';

/**
 * Beautiful AI Markdown & Structured Clinical Viewer.
 * Turns raw AI markdown, headings, bullet lists, emojis, and alerts
 * into elegant clinical cards, timeline pills, and callouts.
 */
export default function AiMarkdownViewer({ content }) {
  if (!content) return null;

  // Split into paragraphs/sections
  const lines = content.split('\n');
  const elements = [];
  let currentList = [];
  let currentKey = 0;

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${currentKey++}`} className="space-y-2 my-2 pl-1">
          {currentList.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-ink leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-sage flex-shrink-0 mt-2" />
              <div className="flex-1">{formatInlineText(item)}</div>
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  const formatInlineText = (text) => {
    // Basic bold parser: **word**
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-ink">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      flushList();
      continue;
    }

    // Level 2 Heading: ## Clinical Summary
    if (line.startsWith('## ')) {
      flushList();
      const title = line.replace('## ', '');
      elements.push(
        <div key={`h2-${currentKey++}`} className="pb-2 mb-3 border-b border-default/70 mt-4 first:mt-0">
          <h2 className="text-lg font-display font-semibold text-ink flex items-center gap-2">
            <span>✨</span>
            <span>{title}</span>
          </h2>
        </div>
      );
      continue;
    }

    // Level 3 Heading: ### 🔴 Active Problems or ### Vitals
    if (line.startsWith('### ')) {
      flushList();
      const title = line.replace('### ', '');
      const isAlert = title.includes('🔴') || title.includes('⚠️') || title.toLowerCase().includes('alert') || title.toLowerCase().includes('problem');
      const isMed = title.includes('💊') || title.toLowerCase().includes('medication') || title.toLowerCase().includes('prescription');
      const isTrend = title.includes('📈') || title.toLowerCase().includes('vital');

      elements.push(
        <div 
          key={`h3-${currentKey++}`} 
          className={`mt-4 mb-2 flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider ${
            isAlert 
              ? 'bg-rose/10 text-rose border border-rose/20' 
              : isMed 
              ? 'bg-sage/10 text-sage border border-sage/20'
              : isTrend
              ? 'bg-copper/10 text-copper border border-copper/20'
              : 'bg-surface-hover text-ink border border-default'
          }`}
        >
          <span>{title}</span>
        </div>
      );
      continue;
    }

    // Bullet points: - item or * item
    if (line.startsWith('- ') || line.startsWith('* ')) {
      currentList.push(line.slice(2));
      continue;
    }

    // Regular paragraphs or patient detail metadata
    flushList();
    if (line.startsWith('**') && line.includes('**:')) {
      // Key-value pair like **Patient**: Alice Bob
      elements.push(
        <div key={`meta-${currentKey++}`} className="text-xs text-slate my-1 py-1 px-2.5 rounded bg-surface border border-default inline-block mr-2">
          {formatInlineText(line)}
        </div>
      );
    } else {
      elements.push(
        <p key={`p-${currentKey++}`} className="text-sm text-ink leading-relaxed my-2">
          {formatInlineText(line)}
        </p>
      );
    }
  }

  flushList();

  return <div className="space-y-1">{elements}</div>;
}
