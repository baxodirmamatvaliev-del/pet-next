import { useEffect, useRef, useState } from 'react';
import { useReactiveVar } from '@apollo/client';
import { Avatar, Box, Stack, SvgIcon } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PetsRoundedIcon from '@mui/icons-material/PetsRounded';
import { useTranslation } from '../i18n';
import { authReadyVar, userVar } from '../../apollo/store';
import { getValidAccessToken } from '../auth';
import { REACT_APP_API_URL, REACT_APP_API_WS } from '../config';

interface ChatMessage {
	event: string;
	text: string;
	memberData?: { _id: string; memberNick?: string; memberImage?: string } | null;
}

const isMessage = (value: unknown): value is ChatMessage => {
	if (!value || typeof value !== 'object') return false;
	const message = value as ChatMessage;
	return typeof message.text === 'string' && (message.memberData == null ||
		(typeof message.memberData === 'object' && typeof message.memberData._id === 'string' &&
			(message.memberData.memberImage == null || typeof message.memberData.memberImage === 'string') &&
			(message.memberData.memberNick == null || typeof message.memberData.memberNick === 'string')));
};

export default function Chat() {
	const { t } = useTranslation();
	const user = useReactiveVar(userVar);
	const authReady = useReactiveVar(authReadyVar);
	const socketRef = useRef<WebSocket | null>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const [messages, setMessages] = useState<ChatMessage[]>([]);
	const [onlineUsers, setOnlineUsers] = useState(0);
	const [messageInput, setMessageInput] = useState('');
	const [open, setOpen] = useState(false);
	const [connected, setConnected] = useState(false);
	const [scrolling, setScrolling] = useState(false);

	useEffect(() => {
		if (open) return;
		let idle: ReturnType<typeof setTimeout> | undefined;
		const onScroll = () => {
			setScrolling(true);
			clearTimeout(idle);
			idle = setTimeout(() => setScrolling(false), 220);
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			clearTimeout(idle);
		};
	}, [open]);

	// Login, logout and token refresh reconnect with the current in-memory token.
	useEffect(() => {
		if (!authReady) return;
		let disposed = false;
		let retry: ReturnType<typeof setTimeout> | undefined;
		let socket: WebSocket | undefined;
		let attempt = 0;
		const scheduleRetry = () => {
			if (disposed) return;
			retry = setTimeout(() => void connect(), Math.min(1000 * 2 ** attempt++, 15000));
		};
		const connect = async () => {
			try {
				const token = await getValidAccessToken();
				if (disposed) return;
				setConnected(false);
				const url = new URL(REACT_APP_API_WS);
				url.searchParams.set('token', token);
				socket = new WebSocket(url);
				socketRef.current = socket;
				socket.onopen = () => { if (!disposed) { attempt = 0; setConnected(true); } };
				socket.onmessage = (event) => {
					if (disposed) return;
					try {
						const data = JSON.parse(event.data);
						if (!data || typeof data !== 'object') return;
						switch (data.event) {
							case 'info':
								if (typeof data.totalClients === 'number') setOnlineUsers(data.totalClients);
								break;
							case 'getMessages':
								if (Array.isArray(data.list)) setMessages(data.list.filter(isMessage));
								break;
							case 'message':
								if (isMessage(data)) setMessages((previous) => [...previous, data]);
								break;
						}
					} catch { /* Ignore malformed frames. */ }
				};
				socket.onclose = () => {
					if (disposed) return;
					setConnected(false);
					setOnlineUsers(0);
					scheduleRetry();
				};
			} catch { scheduleRetry(); }
		};
		void connect();
		return () => {
			disposed = true;
			clearTimeout(retry);
			if (socket) {
				socket.onopen = socket.onmessage = socket.onclose = null;
				socket.close();
				if (socketRef.current === socket) socketRef.current = null;
			}
		};
	}, [authReady, user]);

	useEffect(() => {
		const content = contentRef.current;
		if (content) content.scrollTop = content.scrollHeight;
	}, [messages, open]);

	const sendMessage = () => {
		const text = messageInput.trim();
		if (!text || socketRef.current?.readyState !== WebSocket.OPEN) return;
		socketRef.current.send(JSON.stringify({ event: 'message', data: text }));
		setMessageInput('');
	};

	return (
		<Stack className={`chatting${scrolling && !open ? ' is-scrolling' : ''}`}>
			<button className="chat-button" onClick={() => { setScrolling(false); setOpen((value) => !value); }} aria-label={open ? t('chat.close') : t('chat.open')} aria-expanded={open} aria-controls="live-chat">
				{open ? <CloseRoundedIcon /> : (
					<SvgIcon className="chat-launcher-icon" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />
						<path d="M8 12h.01" />
						<path d="M12 12h.01" />
						<path d="M16 12h.01" />
					</SvgIcon>
				)}
				{!open && <span className="chat-launcher-dot" />}
			</button>
			<Stack id="live-chat" className={`chat-frame ${open ? 'open' : ''}`} inert={!open} aria-hidden={!open}>
				<Box className="chat-top">
					<div className="chat-brand"><PetsRoundedIcon /></div>
					<div className="chat-heading"><span className="chat-eyebrow">PETNEST COMMUNITY</span><h2>{t('chat.title')}</h2>
						<span className={`chat-status ${connected ? 'is-connected' : ''}`} role="status"><i />{connected ? t('chat.online', { count: onlineUsers }) : t('chat.connecting')}</span>
					</div>
					<button type="button" className="chat-close" aria-label={t('chat.close')} onClick={() => setOpen(false)}><CloseRoundedIcon /></button>
				</Box>
				<Box className="chat-content" ref={contentRef} role="log" aria-label={t('chat.title')} aria-live="polite">
					<Stack className="chat-main">
						<div className="chat-intro"><span>{t('chat.welcome')}</span><p>{t('chat.description')}</p></div>
						{messages.map((message, index) => {
							const member = message.memberData;
							const own = Boolean(user?.sub && member?._id === user.sub);
							const image = member?.memberImage
								? (/^https?:\/\//.test(member.memberImage) ? member.memberImage : `${REACT_APP_API_URL}/${member.memberImage.replace(/^\//, '')}`)
								: '/img/profile/defaultUser.svg';
							return <Box key={index} className={`chat-message ${own ? 'is-own' : ''}`}>
								{!own && <Avatar alt={member?.memberNick ?? t('chat.guest')} src={image} />}
								<div className="chat-message-body"><span className="chat-author">{own ? t('chat.you') : member?.memberNick ?? t('chat.guest')}</span><div className={own ? 'msg-right' : 'msg-left'}>{message.text}</div></div>
							</Box>;
						})}
					</Stack>
				</Box>
				<Box className="chat-bott" component="form" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
					<input className="msg-input" name="message" aria-label={t('chat.message')} type="text" placeholder={t('chat.message')} value={messageInput} onChange={(event) => setMessageInput(event.target.value)} />
					<button type="submit" className="send-msg-btn" aria-label={t('chat.send')} disabled={!connected || !messageInput.trim()}>
						<SvgIcon viewBox="0 0 24 24" aria-hidden="true">
							<path d="m22 2-7 20-4-9-9-4Z" />
							<path d="M22 2 11 13" />
						</SvgIcon>
					</button>
				</Box>
			</Stack>
		</Stack>
	);
}
