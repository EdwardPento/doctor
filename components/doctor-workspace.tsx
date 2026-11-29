'use client'

import { useState } from 'react'
import {
  Activity, ArrowDown, ArrowUpLeft, AudioLines, Bot, ChevronDown, CircleHelp,
  Command, Cpu, FileText, FolderOpen, HardDrive, History, Languages, LockKeyhole,
  Mic, MoreHorizontal, PanelLeftClose, Plus, Search, Send, Settings2, ShieldCheck,
  Sparkles, Square, WandSparkles, X,
} from 'lucide-react'

type Message = { role: 'user' | 'assistant'; text: string }

const agents = [
  { icon: Bot, label: 'دستیار مرکزی', status: 'آماده', color: 'mint' },
  { icon: Command, label: 'کدنویس', status: 'آماده', color: 'violet' },
  { icon: Search, label: 'پژوهشگر', status: 'آفلاین', color: 'blue' },
  { icon: FolderOpen, label: 'مدیریت فایل', status: 'محدود', color: 'amber' },
]

export function DoctorWorkspace() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [activeNav, setActiveNav] = useState('گفت‌وگوی جدید')
  const [micOn, setMicOn] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [english, setEnglish] = useState(false)
  const [modelOpen, setModelOpen] = useState(false)
  const [model, setModel] = useState('qwen3:4b')

  const sendMessage = () => {
    const text = message.trim()
    if (!text) return
    setMessages((items) => [...items, { role: 'user', text }])
    setMessage('')
    setActiveNav('گفت‌وگوی جدید')
    window.setTimeout(() => {
      setMessages((items) => [...items, {
        role: 'assistant',
        text: 'این محیط فعلاً پیش‌نمایش رابط DOCTOR AI است و هنوز به Ollama یا مدل زبانی وصل نشده. در نسخه دسکتاپ، این پیام از مدل محلی شما پاسخ می‌گیرد. معماری هدف شما برای RTX 3060 و ۱۶ گیگابایت RAM مناسب است؛ اتصال واقعی Ollama و کنترل امن ابزارها قدم بعدی توسعه‌اند.',
      }])
    }, 450)
  }

  const newChat = () => { setMessages([]); setActiveNav('گفت‌وگوی جدید') }
  const isEmpty = messages.length === 0

  return (
    <main className="doctor-shell" dir={english ? 'ltr' : 'rtl'}>
      {sidebarOpen && <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-mark"><AudioLines size={21} strokeWidth={2.1} /></div>
          <div className="brand-copy"><strong>DOCTOR <span>AI</span></strong><small>دستیار هوشمند شخصی</small></div>
          <button className="icon-button collapse-button" aria-label="بستن نوار کناری" onClick={() => setSidebarOpen(false)}><PanelLeftClose size={17} /></button>
        </div>
        <button className="new-chat" onClick={newChat}><Plus size={17} /> گفت‌وگوی جدید <span>⌘ K</span></button>
        <div className="side-section"><div className="section-label">فضای کاری <MoreHorizontal size={16} /></div>
          <button className={`nav-item ${activeNav === 'گفت‌وگوی جدید' ? 'selected' : ''}`} onClick={newChat}><Sparkles size={16} /> دستیار مرکزی</button>
          <button className={`nav-item ${activeNav === 'وظایف' ? 'selected' : ''}`} onClick={() => setActiveNav('وظایف')}><Activity size={16} /> وظایف <span className="nav-count">۱</span></button>
          <button className={`nav-item ${activeNav === 'حافظه' ? 'selected' : ''}`} onClick={() => setActiveNav('حافظه')}><History size={16} /> حافظه و تاریخچه</button>
        </div>
        <div className="side-section agents-section"><div className="section-label">ایجنت‌های تخصصی <button aria-label="افزودن ایجنت"><Plus size={15} /></button></div>
          {agents.map(({ icon: Icon, label, status, color }) => <button key={label} className="agent-item" onClick={() => setActiveNav(label)}><span className={`agent-icon ${color}`}><Icon size={15} /></span><span className="agent-label">{label}</span><span className={`agent-status ${status === 'آماده' ? 'ready' : ''}`}>{status}</span></button>)}
        </div>
        <div className="sidebar-spacer" />
        <div className="storage-card"><div className="storage-top"><HardDrive size={15} /><span>کتابخانه مدل‌ها</span><span className="storage-dot" /></div><strong>D:\DOCTOR_AI\Models</strong><div className="storage-meter"><i /></div><div className="storage-caption"><span>محل ذخیره‌سازی پیشنهادی</span><span>۰ / ۲۵۰ GB</span></div></div>
        <button className="profile-row" onClick={() => setActiveNav('تنظیمات')}><div className="avatar">س</div><div className="profile-copy"><strong>دستیار من</strong><small>حالت محلی · خصوصی</small></div><Settings2 size={17} className="profile-settings" /></button>
      </aside>}

      <section className="main-panel">
        <header className="topbar">
          <div className="top-left">{!sidebarOpen && <button className="icon-button" aria-label="باز کردن نوار کناری" onClick={() => setSidebarOpen(true)}><PanelLeftClose size={17} /></button>}
            <div className="connection-pill"><span className="offline-dot" /> <span>Ollama وصل نیست</span><span className="pill-divider" /> <span className="local-tag"><LockKeyhole size={12} /> محلی</span></div>
          </div>
          <div className="top-right"><button className="language-button" onClick={() => setEnglish((value) => !value)}><Languages size={15} /> {english ? 'فارسی' : 'EN'}</button><button className="icon-button help-button" aria-label="راهنما"><CircleHelp size={17} /></button><div className="top-avatar">س</div></div>
        </header>

        {activeNav !== 'گفت‌وگوی جدید' && !messages.length ? <div className="section-state"><div className="section-state-icon"><Settings2 size={22} /></div><span className="eyebrow">فضای کاری</span><h1>{activeNav}</h1><p>این بخش در نقشه راه DOCTOR AI قرار دارد. اتصال قابلیت‌های واقعی پس از راه‌اندازی برنامه دسکتاپ انجام می‌شود.</p><button onClick={newChat}>بازگشت به گفت‌وگو <ArrowDown size={15} /></button></div> : <>
          <div className={`conversation ${isEmpty ? 'empty' : ''}`}>
            {isEmpty ? <div className="welcome">
              <div className="welcome-orb"><span className="orb-core"><AudioLines size={29} /></span><i className="orb-ring ring-one" /><i className="orb-ring ring-two" /><i className="orb-dot dot-one" /><i className="orb-dot dot-two" /></div>
              <div className="eyebrow"><span className="eyebrow-line" /> نسخه نمایشی · آماده توسعه <span className="eyebrow-line" /></div>
              <h1>سلام، سینا <span className="wave">✳</span><br /><span className="headline-muted">امروز چه کاری برات انجام بدم؟</span></h1>
              <p className="welcome-description">دستیار شخصی تو برای فکر کردن، ساختن و انجام دادن —<br className="desktop-break" /> با حفظ حریم خصوصی و کنترل کامل خودت.</p>
              <div className="suggestions">
                <button onClick={() => setMessage('چطور Ollama را به DOCTOR AI متصل کنم؟')}><span className="suggestion-icon violet"><Cpu size={17} /></span><span><strong>اتصال مدل محلی</strong><small>شروع با Qwen 3 · Ollama</small></span><ArrowUpLeft size={15} /></button>
                <button onClick={() => setMessage('نقشه راه توسعه DOCTOR AI را خلاصه کن')}><span className="suggestion-icon mint"><WandSparkles size={17} /></span><span><strong>برنامه توسعه</strong><small>اولویت‌های پروژه را ببین</small></span><ArrowUpLeft size={15} /></button>
                <button onClick={() => setMessage('چطور دسترسی ایمن به ابزارها طراحی کنیم؟')}><span className="suggestion-icon blue"><ShieldCheck size={17} /></span><span><strong>حریم خصوصی</strong><small>اجازه‌ها همیشه دست توست</small></span><ArrowUpLeft size={15} /></button>
              </div>
              <div className="preview-note"><span className="note-spark">✦</span> این رابط فعلاً پیش‌نمایش است؛ هنوز به مدل یا کامپیوترت وصل نیست.</div>
            </div> : <div className="message-list" aria-live="polite">{messages.map((item, index) => <article key={`${item.role}-${index}`} className={`message ${item.role}`}><div className="message-avatar">{item.role === 'assistant' ? <AudioLines size={16} /> : 'س'}</div><div className="message-body"><div className="message-meta">{item.role === 'assistant' ? 'DOCTOR AI' : 'شما'} <span>{item.role === 'assistant' ? 'پیش‌نمایش' : 'همین حالا'}</span></div><p>{item.text}</p></div></article>)}</div>}
          </div>

          <div className="composer-area">
            <div className="composer"><textarea aria-label="پیام خود را بنویسید" placeholder="هر چیزی که توی ذهنته اینجا بنویس..." value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) { event.preventDefault(); sendMessage() } }} rows={2} />
              <div className="composer-controls"><div className="composer-tools"><div className="model-wrap"><button className="model-select" onClick={() => setModelOpen((value) => !value)}><span className="model-indicator" /><span>{model}</span><ChevronDown size={14} /></button>{modelOpen && <div className="model-menu">{['qwen3:4b', 'llama3.2:3b', 'deepseek-r1:8b'].map((item) => <button key={item} onClick={() => { setModel(item); setModelOpen(false) }}><Cpu size={14} /> {item}{item === model && <span>✓</span>}</button>)}<div className="model-menu-note">انتخاب نمایشی · Ollama آفلاین است</div></div>}</div><span className="composer-divider" /><button className={`mic-button ${micOn ? 'mic-active' : ''}`} aria-label={micOn ? 'خاموش کردن میکروفون' : 'روشن کردن میکروفون'} title="ورودی صوتی (در نسخه دسکتاپ)" onClick={() => setMicOn((value) => !value)}>{micOn ? <AudioLines size={17} /> : <Mic size={17} />}</button></div>
                <button className="send-button" onClick={sendMessage} aria-label="ارسال پیام" disabled={!message.trim()}><Send size={16} /></button>
              </div>
            </div>
            <div className="composer-foot"><span><LockKeyhole size={12} /> حریم خصوصی در اولویت است</span><span>Enter برای ارسال · Shift + Enter برای خط جدید</span></div>
          </div>
        </>}
      </section>

      <aside className="activity-panel">
        <div className="activity-heading"><div><span className="eyebrow">وضعیت سیستم</span><h2>همه‌چیز تحت کنترل</h2></div><button className="icon-button" aria-label="تنظیمات"><Settings2 size={17} /></button></div>
        <div className="system-card"><div className="system-card-head"><span className="system-icon"><Cpu size={16} /></span><span>موتور هوش مصنوعی</span><span className="status-badge offline">قطع</span></div><div className="system-main">Ollama <span>در انتظار اتصال</span></div><div className="system-detail">localhost:11434 <span className="tiny-dot" /></div><button className="connect-button" onClick={() => setActiveNav('اتصال به Ollama')}>راهنمای اتصال <ArrowUpLeft size={14} /></button></div>
        <div className="panel-section-title"><span>ایجنت‌ها</span><span className="section-mini-count">۰ / ۴ فعال</span></div>
        <div className="agent-list">{agents.map(({ icon: Icon, label, status, color }) => <div className="agent-row" key={label}><span className={`agent-icon ${color}`}><Icon size={15} /></span><span className="agent-row-name">{label}</span><span className={`agent-status ${status === 'آماده' ? 'ready' : ''}`}>{status}</span></div>)}</div>
        <div className="panel-section-title task-title"><span>وظایف اخیر</span><button onClick={() => setActiveNav('وظایف')}>مشاهده همه <ArrowUpLeft size={13} /></button></div>
        <div className="task-card"><div className="task-card-top"><span className="task-dot" /><span>بررسی اتصال مدل</span><MoreHorizontal size={16} /></div><p>منتظر اجرای برنامه دسکتاپ</p><div className="task-progress"><i /></div><div className="task-card-bottom"><span>در صف</span><span>—</span></div></div>
        <div className="privacy-card"><div className="privacy-icon"><ShieldCheck size={16} /></div><div><strong>حفاظت روشن است</strong><p>هیچ عملیاتی بدون اجازه تو اجرا نمی‌شود.</p></div><span className="privacy-check">✓</span></div>
        <div className="activity-spacer" />
        <div className="resource-footer"><div><span className="resource-dot" /><span>حالت محلی</span></div><span>DOCTOR AI <b>·</b> 0.1.0</span></div>
      </aside>
    </main>
  )
}
