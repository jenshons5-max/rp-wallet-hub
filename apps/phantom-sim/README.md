# Phantom (Standalone)

Eigenstaendige Wallet-App, herausgeloest aus `rp-wallet-hub/apps/phantom`.
Es gibt **keine Zahlungslogik, keine Lizenzpruefung und keine Key-Aktivierung**:
kein API-Server, kein Login, kein Paywall, kein Demo-Timer, kein `/api/auth/verify-key`.

## Starten

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # Production-Build nach dist/
```

## Was drin ist

- Home: Gesamtwert, 24h-PnL, Cash-Karte, sortierte Token-Liste
- Token-Detail, Senden, Empfangen (QR), Kaufen, Tauschen, Cash, Aktivitaet, Chats
- Konten (mehrere anlegbar), Profil bearbeiten, Einstellungen
- Erweitert: Empfaenge nach Zeitplan, Push-Benachrichtigungen, Guthaben-Boost
- Live-Preise optional ueber CoinGecko, sonst statische Kurse

## Was bewusst fehlt

- Alle Netzwerkaufrufe an eine eigene API (Wallet-Bootstrap, Transaktionen, Events)
- Lizenz-/Key-Aktivierung, Geraetelimits, Paywall, Kaufabwicklung

Alles laeuft rein lokal gegen `localStorage` als Datenhaltung.

## Als App auf dem iPhone nutzen

Die App ist als PWA eingerichtet (Manifest, Icons, Service Worker), damit "Zum Home-Bildschirm" eine
echte eigenstaendige App ergibt statt nur eines Lesezeichens.

Wichtig: Safari verlangt dafuer **HTTPS** (oder `localhost`). Ein Aufruf ueber `http://` oder eine
IP-Adresse im WLAN laesst sich nicht als App installieren.

1. `npm run build`
2. `npm run preview` - oder den Ordner `dist/` auf einen HTTPS-Host legen
3. In Safari die Seite oeffnen, Teilen-Symbol antippen, "Zum Home-Bildschirm" waehlen
4. Die App vom Home-Bildschirm starten: ohne Browserleiste, mit eigenem Icon und Namen

Nach dem ersten Start werden App-Dateien zwischengespeichert, sodass die App auch offline startet.
Preisabfragen brauchen weiterhin Internet; ohne Verbindung greifen die hinterlegten Standardkurse.
