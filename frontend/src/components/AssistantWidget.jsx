import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, ChevronDown, MessageCircle, Paperclip, Send, Sparkles, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { assistantAPI } from '@/api';

const prompts = ['Which service fits my need?', 'What documents are missing?', 'Where is my latest request?', 'Explain my subscription'];

export default function AssistantWidget() {
  const { user } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'I’m your VyaparSetu Guide. I can help you find the next step in your workspace.' }]);
  const endRef = useRef(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);
  if (!user) return null;

  const send = (value = message) => {
    const text = value.trim();
    if (!text || sending) return;
    setMessages((current) => [...current, { role: 'user', text }]);
    setMessage('');
    setSending(true);
    assistantAPI.chat(text).then((response) => {
      const answer = response.data?.data?.answer || 'I could not prepare an answer right now. Please open your workspace or connect with an expert.';
      setMessages((current) => [...current, { role: 'assistant', text: String(answer) }]);
    }).catch((error) => {
      toast.error(error.response?.data?.message || 'The guide is temporarily unavailable.');
    }).finally(() => setSending(false));
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.section initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} className="mb-3 flex w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden border border-[#d8cec0] bg-[#fffdf9] shadow-[0_24px_70px_rgba(4,21,31,.18)]">
            <header className="flex items-center justify-between bg-[#04151f] px-5 py-4 text-[#fffdf9]">
              <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center bg-[#efd6ac] text-[#04151f]"><Sparkles className="h-4 w-4" /></span><div><p className="text-sm font-semibold">VyaparSetu Guide</p><p className="text-xs text-[#c6d4d0]">A clearer next step for your business</p></div></div>
              <button onClick={() => setOpen(false)} aria-label="Close guide" className="text-[#c6d4d0] transition-colors hover:text-[#efd6ac]"><X className="h-5 w-5" /></button>
            </header>
            <div className="max-h-[min(430px,55vh)] space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((item, index) => <div key={`${item.role}-${index}`} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[86%] px-3.5 py-2.5 text-sm leading-6 ${item.role === 'user' ? 'bg-[#183a37] text-white' : 'border border-[#e5ded3] bg-[#f8f4ed] text-[#183a37]'}`}>{item.text}</div></div>)}
              {sending && <div className="flex items-center gap-2 text-xs text-[#75685d]"><Bot className="h-4 w-4" /> Reviewing your workspace…</div>}
              <div ref={endRef} />
            </div>
            {messages.length === 1 && <div className="flex flex-wrap gap-2 border-t border-[#eee7dc] px-4 py-3">{prompts.map((prompt) => <button key={prompt} onClick={() => send(prompt)} className="border border-[#d8cec0] px-2.5 py-1.5 text-left text-xs text-[#486059] transition-colors hover:border-[#c44900] hover:text-[#c44900]">{prompt}</button>)}</div>}
            <form onSubmit={(event) => { event.preventDefault(); send(); }} className="flex items-center gap-2 border-t border-[#eee7dc] p-3"><Paperclip className="h-4 w-4 text-[#a89b8e]" /><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about your workspace" className="min-w-0 flex-1 bg-transparent text-sm text-[#183a37] outline-none placeholder:text-[#a89b8e]" /><button type="submit" aria-label="Send message" disabled={!message.trim() || sending} className="flex h-8 w-8 items-center justify-center bg-[#c44900] text-white transition-colors hover:bg-[#a63d00] disabled:cursor-not-allowed disabled:opacity-40"><Send className="h-4 w-4" /></button></form>
          </motion.section>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close VyaparSetu Guide' : 'Open VyaparSetu Guide'} className="flex items-center gap-2 bg-[#183a37] px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(4,21,31,.18)] transition-colors hover:bg-[#04151f]">{open ? <ChevronDown className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />} {open ? 'Minimise' : 'Ask the Guide'}</button>
    </div>
  );
}
