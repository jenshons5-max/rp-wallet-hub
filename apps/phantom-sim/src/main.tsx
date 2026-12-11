import React from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import { AnimatePresence } from "framer-motion";
import SplashScreen, { SIM_SPLASH_DURATION_MS } from "./splash-screen";
import SendModal from "./components/modals/send-modal";
import ReceiveModal from "./components/modals/receive-modal";
import BuyModal from "./components/modals/buy-modal";
import CashModal from "./components/modals/cash-modal";
import TradeModal from "./components/modals/trade-modal";
import AccountModal from "./components/modals/account-modal";
import RecentActivityModal from "./components/modals/recent-activity-modal";
import ManageTokensModal from "./components/modals/manage-tokens-modal";
import TokenDetailModal from "./components/modals/token-detail-modal";
import ChatsModal from "./components/modals/chats-modal";
import WalletHeader from "./components/wallet-header";
import WalletFooterNavigation from "./components/wallet-footer-navigation";
import HomePage from "./pages/home";
import TokensPage from "./pages/tokens";
import ActivityPage from "./pages/activity";
import BrowserPage from "./pages/browser";
import SwapPage from "./pages/swap";
import SettingsPage from "./pages/settings";
import EditProfilePage from "./pages/edit-profile";
import { useSimulator } from "./lib/use-simulator";
import { useWalletStore } from "./lib/wallet-store";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-800.css";
import "./styles.css";

function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") return;

  const register = () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.warn("Service Worker konnte nicht registriert werden", error);
    });
  };

  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

type Route = "home" | "tokens" | "activity" | "browser" | "swap" | "settings" | "edit-profile";
type ModalKind = "send" | "receive" | "buy" | "cash" | "trade" | "account" | "activity" | "manage-tokens" | "token" | "chats" | null;

function useHashRoute(): [Route, (next: Route) => void] {
  const read = (): Route => {
    const raw = window.location.hash.replace(/^#\/?/, "").split("?")[0];
    const allowed: Route[] = ["home", "tokens", "activity", "browser", "swap", "settings", "edit-profile"];
    return (allowed.includes(raw as Route) ? raw : "home") as Route;
  };
  const [route, setRoute] = React.useState<Route>(read);
  React.useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  const navigate = React.useCallback((next: Route) => {
    window.location.hash = `/${next}`;
    setRoute(next);
  }, []);
  return [route, navigate];
}

function WalletShell() {
  const [route, navigate] = useHashRoute();
  const [modal, setModal] = React.useState<ModalKind>(null);
  const [tokenSymbol, setTokenSymbol] = React.useState<string>("SOL");
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const { footerHidden } = useWalletStore();

  useSimulator();

  React.useEffect(() => {
    const openAccount = () => setModal("account");
    const openActivity = () => setModal("activity");
    const openSettings = () => navigate("settings");
    window.addEventListener("open-account-modal", openAccount);
    window.addEventListener("open-activity-modal", openActivity);
    window.addEventListener("open-settings", openSettings);
    return () => {
      window.removeEventListener("open-account-modal", openAccount);
      window.removeEventListener("open-activity-modal", openActivity);
      window.removeEventListener("open-settings", openSettings);
    };
  }, [navigate]);

  const openToken = (symbol: string) => {
    setTokenSymbol(symbol);
    setModal("token");
  };

  const body = () => {
    switch (route) {
      case "tokens":
        return <TokensPage onOpenToken={openToken} />;
      case "activity":
        return <ActivityPage />;
      case "browser":
        return <BrowserPage />;
      case "swap":
        return <SwapPage onOpenToken={openToken} />;
      case "settings":
        return <SettingsPage onBack={() => navigate("home")} onEditProfile={() => navigate("edit-profile")} />;
      case "edit-profile":
        return <EditProfilePage onBack={() => navigate("settings")} />;
      default:
        return <HomePage onOpenToken={openToken} onOpenModal={setModal} />;
    }
  };

  const showChrome = route !== "settings" && route !== "edit-profile";

  return (
    <div className="relative mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-[#111111] text-white">
      {showChrome && (
        <WalletHeader
          onAvatarPress={() => setModal("account")}
          onSettingsPress={() => navigate("settings")}
          onActivityPress={() => setModal("activity")}
          onNavigate={(path) => navigate(path as Route)}
          activeRoute={route}
        />
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
        {body()}
      </div>

      {showChrome && !footerHidden && (
        <WalletFooterNavigation
          activeRoute={route}
          onNavigate={(path) => navigate(path as Route)}
          onOpenModal={(kind) => setModal(kind as ModalKind)}
        />
      )}

      <AnimatePresence>
        {modal === "send" && <SendModal onClose={() => setModal(null)} />}
        {modal === "receive" && <ReceiveModal onClose={() => setModal(null)} />}
        {modal === "buy" && <BuyModal onClose={() => setModal(null)} />}
        {modal === "cash" && <CashModal onClose={() => setModal(null)} />}
        {modal === "trade" && <TradeModal onClose={() => setModal(null)} />}
        {modal === "account" && <AccountModal onClose={() => setModal(null)} />}
        {modal === "activity" && <RecentActivityModal onClose={() => setModal(null)} />}
        {modal === "manage-tokens" && <ManageTokensModal onClose={() => setModal(null)} />}
        {modal === "token" && <TokenDetailModal symbol={tokenSymbol} onClose={() => setModal(null)} />}
        {modal === "chats" && <ChatsModal onClose={() => setModal(null)} />}
      </AnimatePresence>

      <Toaster theme="dark" position="top-center" richColors />
    </div>
  );
}

function SimulatorApp() {
  const [showSplash, setShowSplash] = React.useState(true);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), SIM_SPLASH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <>
      <WalletShell />
      <AnimatePresence>{showSplash && <SplashScreen />}</AnimatePresence>
    </>
  );
}

registerServiceWorker();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SimulatorApp />
  </React.StrictMode>,
);
