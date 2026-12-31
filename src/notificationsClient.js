import { supabase } from './supabase';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'serviceWorker' in navigator
  );
}

export function getNotificationPermissionStatus() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    return await navigator.serviceWorker.register('/sw.js');
  } catch {
    return null;
  }
}

export async function enableDeviceNotifications(userId) {
  if (!isPushSupported()) {
    return {
      ok: false,
      permission: 'unsupported',
      message: 'Browserul sau dispozitivul nu suportă notificările.'
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      permission,
      message: 'Permisiunea pentru notificări nu a fost acordată.'
    };
  }

  const registration = await registerServiceWorker();
  const vapidPublicKey = import.meta.env?.VITE_VAPID_PUBLIC_KEY;

  if (userId && registration && 'pushManager' in registration && vapidPublicKey) {
    try {
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
        });
      }
      const subJson = subscription.toJSON();
      if (subJson?.endpoint) {
        await supabase.from('push_subscriptions').upsert(
          {
            user_id: userId,
            endpoint: subJson.endpoint,
            subscription: subJson,
            platform: /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '')
              ? 'mobile'
              : 'desktop',
            updated_at: new Date().toISOString()
          },
          { onConflict: 'endpoint' }
        );
      }
    } catch {
      // Notificările locale din browser funcționează chiar și fără pushManager
    }
  }

  return {
    ok: true,
    permission: 'granted',
    message: 'Notificările pe acest dispozitiv sunt active!'
  };
}

export async function showDeviceNotification({ title, body, url = '/', tag = 'ifab-mentor' }) {
  if (!isPushSupported() || Notification.permission !== 'granted') return;

  const options = {
    body,
    icon: '/logo.png',
    badge: '/logo.png',
    tag,
    renotify: true,
    data: { url }
  };

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration && typeof registration.showNotification === 'function') {
      await registration.showNotification(title, options);
      return;
    }
  } catch {
    // fallback pe Notification clasic
  }

  try {
    new Notification(title, options);
  } catch {
    // ignoră dacă este blocat de dispozitiv
  }
}

export async function createAdminNotification({
  title,
  body,
  targetType,
  targetUserIds,
  adminUserId
}) {
  const payload = {
    title: title.trim(),
    body: body.trim(),
    target_type: targetType,
    target_user_ids: targetType === 'all' ? [] : targetUserIds,
    created_by: adminUserId || null
  };

  const { data, error } = await supabase
    .from('notifications')
    .insert(payload)
    .select()
    .single();

  if (error) return { ok: false, error: error.message, data: null };

  if (supabase?.functions?.invoke) {
    supabase.functions
      .invoke('send-push-notification', {
        body: {
          notificationId: data.id,
          title: payload.title,
          body: payload.body,
          targetType: payload.target_type,
          targetUserIds: payload.target_user_ids
        }
      })
      .catch(() => {});
  }

  return { ok: true, error: null, data };
}
