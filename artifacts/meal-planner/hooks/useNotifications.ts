import * as Notifications from "expo-notifications";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

async function cancelAll() {
  if (Platform.OS === "web") return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

async function scheduleHydrationReminders() {
  if (Platform.OS === "web") return;
  await cancelAll();

  // Hydration: every 90 minutes from 7am to 9pm
  const hours = [7, 8.5, 10, 11.5, 13, 14.5, 16, 17.5, 19, 20.5];
  for (const h of hours) {
    const hh = Math.floor(h);
    const mm = (h % 1) * 60;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "💧 Hydration Check",
        body: "Time to drink a glass of room-temperature water. Your baby needs you hydrated!",
        data: { type: "hydration" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: hh,
        minute: mm,
      },
    });
  }

  // Snack check-in at 3:00 PM daily
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "🍎 Afternoon Snack Check",
      body: "What are you snacking on? Open the app to log your snack and check it's safe for baby.",
      data: { type: "snack_checkin" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 15,
      minute: 0,
    },
  });
}

export function useNotifications(onSnackNotification: () => void) {
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    if (Platform.OS === "web") return;

    (async () => {
      const granted = await requestPermissions();
      if (granted) {
        await scheduleHydrationReminders();
      }
    })();

    notificationListener.current = Notifications.addNotificationReceivedListener(
      (_notification) => {}
    );

    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as { type?: string };
        if (data?.type === "snack_checkin") {
          onSnackNotification();
        }
      }
    );

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);
}
