import { MouseEvent, useEffect, useRef, useState } from 'react';
import { useApolloClient, useMutation, useQuery, useReactiveVar } from '@apollo/client';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import { Avatar, Badge, Box, CircularProgress, Fade, IconButton, Popover, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { io } from 'socket.io-client';

import { userVar } from '../../apollo/store';
import { READ_NOTIFICATION } from '../../apollo/user/mutation';
import { GET_MY_NOTIFICATIONS, GET_NOTIFICATION_SENDER } from '../../apollo/user/query';
import { getValidAccessToken } from '../auth';
import { REACT_APP_API_URL, REACT_APP_API_SOCKET_URL } from '../config';
import { Notification, Notifications } from '../types/notification/notification';
import { useTranslation } from '../i18n';
import { notificationText } from '../i18n/notifications';

const initialInput = { page: 1, limit: 30, search: {} };

// Adapted from Origin UI's Notifications with Avatars (21st.dev), MIT.
// See docs/ai/ORIGIN_UI_LICENSE.md. Uses existing MUI primitives and local SCSS.
const Sender = ({ authorId }: { authorId: string }) => {
	const { data } = useQuery<{ getMember: { memberNick?: string; memberImage?: string } | null }>(GET_NOTIFICATION_SENDER, {
		variables: { memberId: authorId }, skip: !authorId,
	});
	const sender = data?.getMember;
	const image = sender?.memberImage;
	const src = image ? (/^https?:\/\//.test(image) ? image : `${REACT_APP_API_URL}/${image.replace(/^\//, '')}`) : undefined;
	return <>
		<Avatar className="notification-panel__avatar" variant="rounded" src={src} alt="">{sender?.memberNick?.slice(0, 1)}</Avatar>
		{sender?.memberNick && <Typography component="strong" className="notification-panel__sender">{sender.memberNick}</Typography>}
	</>;
};

const relativeTime = (date: string, locale: string, now: number) => {
	const seconds = (new Date(date).getTime() - now) / 1000;
	if (!Number.isFinite(seconds)) return '';
	const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
	for (const [unit, size] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]] as const) {
		if (Math.abs(seconds) >= size || unit === 'second') return formatter.format(Math.round(seconds / size), unit);
	}
};

const NotificationBellContent = ({ adminPanel = false }: { adminPanel?: boolean }) => {
	const { t, locale } = useTranslation();
	const router = useRouter();
	const client = useApolloClient();
	const panelRef = useRef<HTMLDivElement>(null);

	/** STATES **/
	const user = useReactiveVar(userVar);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [notifications, setNotifications] = useState<Notification[]>([]);
	const [markingAll, setMarkingAll] = useState(false);
	const [actionError, setActionError] = useState(false);
	const [now, setNow] = useState(Date.now);
	const open = Boolean(anchorEl);

	/** APOLLO REQUESTS **/
	const [readNotification] = useMutation(READ_NOTIFICATION);
	const {
		loading: getMyNotificationsLoading,
		error: queryError,
		refetch: getMyNotificationsRefetch,
	} = useQuery<{ getMyNotifications: Notifications }>(GET_MY_NOTIFICATIONS, {
		fetchPolicy: 'network-only',
		variables: { input: initialInput },
		skip: !user?.sub,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data) => {
			if (data?.getMyNotifications?.list) setNotifications(data.getMyNotifications.list);
		},
	});

	useEffect(() => {
		if (!open) return;
		const timer = window.setInterval(() => setNow(Date.now()), 60000);
		return () => window.clearInterval(timer);
	}, [open]);

	const refresh = () => {
		if (userVar()?.sub === user?.sub) void getMyNotificationsRefetch({ input: initialInput }).catch(() => {});
	};

	const markRead = async (notificationId: string) => {
		await readNotification({ variables: { notificationId } });
		setNotifications(previous => previous.map(item => item._id === notificationId ? { ...item, notificationStatus: 'READ' } : item));
	};

	const markAllAsRead = async () => {
		if (markingAll) return;
		setMarkingAll(true);
		setActionError(false);
		try {
			// Gather every page before changing statuses so pagination stays stable.
			const unread = new Set<string>();
			let page = 1;
			let total = 0;
			do {
				const { data } = await client.query<{ getMyNotifications: Notifications }>({
					query: GET_MY_NOTIFICATIONS, variables: { input: { ...initialInput, page } }, fetchPolicy: 'network-only',
				});
				const result = data.getMyNotifications;
				result.list.filter(item => item.notificationStatus === 'WAIT').forEach(item => unread.add(item._id));
				total = result.metaCounter[0]?.total ?? 0;
				if (!result.list.length) break;
				page += 1;
			} while ((page - 1) * initialInput.limit < total);
			for (const id of unread) {
				if (userVar()?.sub !== user?.sub) return;
				await markRead(id);
			}
		} catch {
			setActionError(true);
		} finally {
			if (document.activeElement === document.body || document.activeElement?.classList.contains('notification-panel__action')) {
				panelRef.current?.focus();
			}
			setMarkingAll(false);
			refresh();
		}
	};

	/** LIFECYCLES **/
	useEffect(() => {
		if (!user?.sub) return;
		// Socket qayta ulanganda ham yaroqli access token bilan kiradi.
		const socket = io(REACT_APP_API_SOCKET_URL, {
			auth: (callback) => {
				void getValidAccessToken().then((token) => callback({ token }))
					.catch(() => socket.disconnect());
			},
		});
		socket.on('notification', () => {
			void getMyNotificationsRefetch({ input: initialInput }).catch(() => {});
		});
		return () => { socket.disconnect(); };
	}, [user, getMyNotificationsRefetch]);

	/** HANDLERS **/
	const openHandler = (event: MouseEvent<HTMLElement>) => {
		setNow(Date.now());
		setAnchorEl(event.currentTarget);
		void getMyNotificationsRefetch({ input: initialInput }).catch(() => {});
	};

	const closeHandler = () => setAnchorEl(null);

	const notificationClickHandler = async (notification: Notification) => {
		if (notification.notificationStatus === 'WAIT') {
			try {
				await markRead(notification._id);
			} catch {
				setActionError(true);
			}
		}

		closeHandler();
		if (notification.inquiryId && notification.notificationType === 'INQUIRY') {
			void router.push(adminPanel ? `/_admin/inquiries?id=${notification.inquiryId}` : `/cs?tab=inbox&id=${notification.inquiryId}`);
		} else if (notification.inquiryId && notification.notificationType === 'REPLY') {
			void router.push(`/cs?tab=my&id=${notification.inquiryId}`);
		} else if (notification.orderId) void router.push(`/order/detail?id=${notification.orderId}`);
		else if (notification.petId) void router.push(`/pet/detail?id=${notification.petId}`);
		else if (notification.productId) void router.push(`/product/detail?id=${notification.productId}`);
		else if (notification.notificationType === 'FOLLOW') void router.push(`/member/detail?id=${notification.authorId}`);
	};

	if (!user?.sub) return null;
	const unreadCount = notifications.filter((item) => item.notificationStatus === 'WAIT').length;

	return (
		<>
			<IconButton className="notification-bell" onClick={openHandler} aria-label={t('notification.unread', { count: unreadCount })} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? 'notification-panel' : undefined}>
				<Badge badgeContent={unreadCount} color="error" max={29}>
					<NotificationsNoneRoundedIcon />
				</Badge>
			</IconButton>
			<Popover
				open={Boolean(anchorEl)}
				anchorEl={anchorEl}
				onClose={closeHandler}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slots={{ transition: Fade }}
				transitionDuration={150}
				slotProps={{
					paper: {
						ref: panelRef, className: 'notification-panel', id: 'notification-panel',
						role: 'dialog', 'aria-labelledby': 'notification-panel-title',
					},
					transition: {
						onEnter: node => { node.dataset.motion = 'initial'; },
						onEntering: node => { node.dataset.motion = 'open'; },
						onExit: node => { node.dataset.motion = 'closed'; },
					},
				}}
			>
				<Stack direction="row" className="notification-panel__header">
					<Typography component="h2" id="notification-panel-title">{t('ui.notifications')}</Typography>
					{(unreadCount > 0 || markingAll) && <button type="button" className="notification-panel__action" disabled={markingAll} onClick={() => void markAllAsRead()}>{t(markingAll ? 'notification.markingAll' : 'notification.markAll')}</button>}
				</Stack>
				{(queryError || actionError) && <Box className="notification-panel__error" role="alert">
					{t(actionError ? 'notification.readError' : 'notification.loadError')}
					{queryError && <button type="button" className="notification-panel__action" onClick={refresh}>{t('notification.retry')}</button>}
				</Box>}
				<Box className="notification-panel__list" aria-busy={getMyNotificationsLoading || markingAll}>
					{getMyNotificationsLoading && !notifications.length ? (
						<Stack className="notification-panel__empty"><CircularProgress size={24} aria-label={t('notification.loading')} /></Stack>
					) : notifications.length ? notifications.map((notification) => {
						const { title, description } = notificationText(notification, t);
						return (
							<Box
								key={notification._id}
								component="button"
								type="button"
								className={`notification-panel__item ${notification.notificationStatus === 'WAIT' ? 'notification-panel__item--unread' : ''}`}
								disabled={markingAll}
								onClick={() => { setActionError(false); void notificationClickHandler(notification); }}
							>
								<Box className="notification-panel__content">
									<Stack direction="row" className="notification-panel__item-top">
										<Sender authorId={notification.authorId} />
										<Typography component="span" className="notification-panel__message">{title}</Typography>
										{notification.notificationStatus === 'WAIT' && <Typography component="span" className="notification-panel__dot" aria-label={t('ui.unread')} />}
									</Stack>
									{description && <Typography component="p">{description}</Typography>}
									<Stack direction="row" className="notification-panel__meta">
										<Typography component="small">{relativeTime(notification.createdAt, locale, now)}</Typography>
										<Typography component="span">{notification.notificationStatus === 'WAIT' ? t('ui.unread') : t('ui.read')}</Typography>
									</Stack>
								</Box>
							</Box>
						);
					}) : !queryError && <Typography className="notification-panel__empty">{t('ui.noNotificationsYet')}</Typography>}
				</Box>
			</Popover>
		</>
	);
};

const NotificationBell = (props: { adminPanel?: boolean }) => {
	const user = useReactiveVar(userVar);
	return user?.sub ? <NotificationBellContent key={user.sub} {...props} /> : null;
};

export default NotificationBell;
