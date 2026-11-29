'use client'

import type { KeyboardEvent } from 'react'
import { ChevronDown, Cpu, Mic, Send, Square } from 'lucide-react'
import { copy } from '@/lib/doctor-copy'
import type { Locale } from '@/lib/doctor-copy'
import type { ModelInfo } from '@/lib/doctor-api'

type Translation = (typeof copy)[Locale]

type ChatComposerProps = {
  t: Translation
  message: string
  onMessageChange: (message: string) => void
  onSend: () => void
  onCancel: () => void
  model: string
  models: ModelInfo[]
  modelOpen: boolean
  onModelOpenChange: (open: boolean) => void
  onModelChange: (model: string) => void
  canSend: boolean
  isStreaming: boolean
}

export function ChatComposer({
  t,
  message,
  onMessageChange,
  onSend,
  onCancel,
  model,
  models,
  modelOpen,
  onModelOpenChange,
  onModelChange,
  canSend,
  isStreaming,
}: ChatComposerProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
      event.preventDefault()
      onSend()
    }
    if (event.key === 'Escape' && isStreaming) onCancel()
  }

  return <div className="composer">
    <textarea
      aria-label={t.inputPlaceholder}
      placeholder={t.inputPlaceholder}
      value={message}
      onChange={(event) => onMessageChange(event.target.value)}
      onKeyDown={onKeyDown}
      rows={2}
      aria-describedby="composer-hint"
    />
    <div className="composer-controls">
      <div className="composer-tools">
        <div className="model-wrap">
          <button
            className="model-select"
            type="button"
            aria-label={t.modelSelect}
            aria-expanded={modelOpen}
            onClick={() => onModelOpenChange(!modelOpen)}
            disabled={!models.length}
          >
            <span className="model-indicator" />
            <span>{model || t.noModels}</span>
            <ChevronDown size={14} />
          </button>
          {modelOpen && <div className="model-menu" role="listbox" aria-label={t.modelSelect}>
            {models.map((item) => <button
              key={item.name}
              type="button"
              role="option"
              aria-selected={item.name === model}
              onClick={() => { onModelChange(item.name); onModelOpenChange(false) }}
            >
              <Cpu size={14} />{item.name}{item.name === model && <span>✓</span>}
            </button>)}
          </div>}
        </div>
        <span className="composer-divider" />
        <button className="mic-button" type="button" aria-label={t.voiceSoon} title={t.voiceSoon} disabled>
          <Mic size={17} />
        </button>
      </div>
      {isStreaming
        ? <button className="send-button stop-button" type="button" onClick={onCancel} aria-label={t.stop} title={t.stop}><Square size={14} fill="currentColor" /></button>
        : <button className="send-button" type="button" onClick={onSend} aria-label={t.send} disabled={!message.trim() || !canSend}><Send size={16} /></button>}
    </div>
  </div>
}
