import { Alert, AlertIcon, Box, Button, Text } from "@chakra-ui/react";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useTranslation } from "react-i18next";

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}

const InstallContext = createContext<(() => Promise<unknown>) | null>(null);

export function PahakProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [offline, setOffline] = useState(!navigator.onLine);
  const [install, setInstall] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const connection = () => setOffline(!navigator.onLine);
    const ready = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallEvent);
    };
    const installed = () => setInstall(null);
    window.addEventListener("online", connection);
    window.addEventListener("offline", connection);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("online", connection);
      window.removeEventListener("offline", connection);
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  return (
    <InstallContext.Provider
      value={
        install
          ? () => {
              setInstall(null);
              return install.prompt();
            }
          : null
      }
    >
      {offline && (
        <Alert
          status="warning"
          role="status"
          position="fixed"
          top={0}
          zIndex="toast"
        >
          <AlertIcon />
          {t("common.pwa.offline")}
        </Alert>
      )}
      {children}
    </InstallContext.Provider>
  );
}

export function InstallPahak() {
  const { t } = useTranslation();
  const install = useContext(InstallContext);
  const [showHelp, setShowHelp] = useState(false);
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone;
  if (standalone) return null;
  if (!ios && !install)
    return showHelp ? <Text mb={4}>{t("common.ui.requestFailed")}</Text> : null;

  return (
    <Box mb={4}>
      <Button
        colorScheme="blue"
        onClick={async () => {
          if (!install) {
            setShowHelp(!showHelp);
            return;
          }
          await install().catch(() => setShowHelp(true));
        }}
      >
        {t("common.pwa.install")}
      </Button>
      {ios && showHelp && <Text mt={2}>{t("common.pwa.ios")}</Text>}
    </Box>
  );
}
