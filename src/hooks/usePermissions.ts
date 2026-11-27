import { useCallback, useEffect, useState } from "react";

const NOTIF_ASKED_KEY = "nomout.notifications.asked";
const NOTIF_PREF_KEY = "nomout.notifications.enabled";

export type PermissionState = "granted" | "denied" | "prompt" | "unsupported";

export const usePermissions = () => {
  const [location, setLocation] = useState<PermissionState>("prompt");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [notifications, setNotifications] = useState<PermissionState>("prompt");
  const [notificationsOn, setNotificationsOn] = useState<boolean>(false);
  const [notificationsAsked, setNotificationsAsked] = useState<boolean>(false);

  useEffect(() => {
    setNotificationsOn(localStorage.getItem(NOTIF_PREF_KEY) === "true");
    setNotificationsAsked(localStorage.getItem(NOTIF_ASKED_KEY) === "true");
    if (!("geolocation" in navigator)) setLocation("unsupported");
    if (!("Notification" in window)) setNotifications("unsupported");
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotifications(Notification.permission === "default" ? "prompt" : Notification.permission);
    }
  }, []);

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((s) => {
          if (s.state === "granted") setLocation("granted");
          else if (s.state === "denied") setLocation("denied");
        })
        .catch(() => {});
    }
  }, []);

  /** Resolves true only when the browser actually grants location. */
  const requestLocation = useCallback(
    () =>
      new Promise<boolean>((resolve) => {
        if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
          setLocation("unsupported");
          resolve(false);
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setLocation("granted");
            setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            resolve(true);
          },
          () => {
            setLocation("denied");
            resolve(false);
          },
          { enableHighAccuracy: false, timeout: 10000 },
        );
      }),
    [],
  );

  /** Only invoke the browser permission prompt when explicitly triggered by a user action ("Turn on"). */
  const requestNotifications = useCallback(async (): Promise<PermissionState> => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifications("unsupported");
      setNotificationsOn(false);
      localStorage.setItem(NOTIF_PREF_KEY, "false");
      localStorage.setItem(NOTIF_ASKED_KEY, "true");
      setNotificationsAsked(true);
      return "unsupported";
    }
    if (Notification.permission === "denied") {
      setNotifications("denied");
      setNotificationsOn(false);
      localStorage.setItem(NOTIF_PREF_KEY, "false");
      localStorage.setItem(NOTIF_ASKED_KEY, "true");
      setNotificationsAsked(true);
      return "denied";
    }
    const result = await Notification.requestPermission();
    const nextState: PermissionState = result === "default" ? "prompt" : result;
    setNotifications(nextState);
    const on = result === "granted";
    setNotificationsOn(on);
    localStorage.setItem(NOTIF_PREF_KEY, String(on));
    if (nextState === "granted" || nextState === "denied") {
      localStorage.setItem(NOTIF_ASKED_KEY, "true");
      setNotificationsAsked(true);
    }
    return nextState;
  }, []);

  const toggleNotifications = useCallback(
    async (next: boolean): Promise<boolean> => {
      if (!next) {
        setNotificationsOn(false);
        localStorage.setItem(NOTIF_PREF_KEY, "false");
        return false;
      }
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          setNotifications("granted");
          setNotificationsOn(true);
          localStorage.setItem(NOTIF_PREF_KEY, "true");
          return true;
        }
        if (Notification.permission === "denied") {
          setNotifications("denied");
          setNotificationsOn(false);
          localStorage.setItem(NOTIF_PREF_KEY, "false");
          localStorage.setItem(NOTIF_ASKED_KEY, "true");
          setNotificationsAsked(true);
          return false;
        }
      }
      const res = await requestNotifications();
      return res === "granted";
    },
    [requestNotifications],
  );

  return {
    location,
    coords,
    notifications,
    notificationsOn,
    notificationsAsked,
    requestLocation,
    requestNotifications,
    toggleNotifications,
  };
};
