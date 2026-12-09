import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { requestAPI } from '@/api';

export default function RequestMessages({ requestId }) {
  const { user } = useSelector((state) => state.auth);
  const qc = useQueryClient();
  const [body, setBody] = useState('');
  const { data } = useQuery({ queryKey: ['request-messages', requestId], queryFn: () => requestAPI.getMessages(requestId).then((response) => response.data.data), refetchInterval: 10000 });
  const send = useMutation({ mutationFn: () => requestAPI.sendMessage(requestId, body), onSuccess: () => { setBody(''); qc.invalidateQueries({ queryKey: ['request-messages', requestId] }); }, onError: (error) => toast.error(error.response?.data?.message || 'Message could not be sent') });
  const messages = data || [];
  return <section className="card">
    <div className="mb-4 flex items-center gap-2"><MessageCircle className="h-5 w-5 text-[#c44900]" /><div><h2 className="font-semibold text-gray-900">Workspace messages</h2><p className="text-xs text-gray-500">Keep questions, clarifications and handoffs with this request.</p></div></div>
    <div className="mb-4 max-h-72 space-y-3 overflow-y-auto border-y border-[#eee7dc] py-3">
      {messages.length === 0 ? <p className="py-5 text-center text-sm text-gray-400">No messages yet. Send the first update.</p> : messages.map((message) => <div key={message._id} className={`flex ${message.senderId?._id === user?._id ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] px-3 py-2 text-sm ${message.senderId?._id === user?._id ? 'bg-[#183a37] text-white' : 'bg-[#f7f3ec] text-[#183a37]'}`}><p>{message.body}</p><p className={`mt-1 text-[11px] ${message.senderId?._id === user?._id ? 'text-[#c7d9d3]' : 'text-gray-400'}`}>{message.senderId?.name || 'Workspace member'} · {new Date(message.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p></div></div>)}
    </div>
    <form onSubmit={(event) => { event.preventDefault(); if (body.trim()) send.mutate(); }} className="flex gap-2"><input value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write an update or question" className="input-field" maxLength={2000} /><button disabled={!body.trim() || send.isPending} aria-label="Send workspace message" className="btn-primary flex shrink-0 items-center gap-2"><Send className="h-4 w-4" /> Send</button></form>
  </section>;
}
