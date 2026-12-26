// The Addison Branch dispatcher's box: an M5Stack CoreS3-SE with a Unit RGB in
// its red socket (Port A). It joins the home Wi-Fi, announces itself there, and
// shows whatever the Apple TV game tells it. All it says back is when its screen
// goes dark or wakes, which the game passes over.
//
// Needs the ESP32 board package (3.x) and the M5Unified and M5GFX libraries.
#include <ArduinoOTA.h>
#include <DNSServer.h>
#include <ESPmDNS.h>
#include <M5Unified.h>
#include <Preferences.h>
#include <WebServer.h>
#include <WiFi.h>
#include "Board.h"
// The password a new program must give to be taken over Wi-Fi. It is made on the
// owner's Mac and kept out of the repository; without it only the cable works.
#if __has_include("update_password.h")
#include "update_password.h"
#endif

const int LIGHT_PIN = 2;  // Port A's yellow wire
const int LIGHTS = 3;
const uint16_t PORT = 5145;
const uint32_t SLEEP_MS = 2 * 60 * 1000;  // the screen goes dark this long after anything last happened
const int BRIGHTNESS = 110;
const uint32_t QUIET_MS = 6000;  // the game speaks at least once a second

M5Canvas canvas(&M5.Display);
Preferences prefs;
WiFiServer server(PORT);
WiFiClient game;
WebServer web(80);
DNSServer dns;

State state;
bool haveState = false, showOrder = false, setupMode = false, announced = false;
int shownOrder = 0;
std::string line;
uint32_t heardAt = 0, lostAt = 0, restartAt = 0;
String apName = "AddisonBranchBox", apPass, networks;

// ---- drawing

struct Pen {
  void face(Size z) {
    canvas.setFont(z == LARGE ? &fonts::FreeSansBold24pt7b : z == MEDIUM ? &fonts::FreeSansBold12pt7b : &fonts::FreeSansBold9pt7b);
  }
  static uint16_t c(uint32_t v) { return canvas.color565(v >> 16, (v >> 8) & 255, v & 255); }
  void rect(int x, int y, int w, int h, uint32_t v) { canvas.fillRect(x, y, w, h, c(v)); }
  void disc(int x, int y, int r, uint32_t v) { canvas.fillSmoothCircle(x, y, r, c(v)); }
  int width(const std::string& t, Size z) { face(z); return canvas.textWidth(t.c_str()); }
  void text(const std::string& t, int x, int y, Size z, Align a, uint32_t v) {
    face(z);
    canvas.setTextColor(c(v));
    canvas.setTextDatum(a == LEFT ? middle_left : a == RIGHT ? middle_right : middle_center);
    canvas.drawString(t.c_str(), x, y);
  }
} pen;

void show() { canvas.pushSprite(0, 0); }

void message(const std::string& title, const std::vector<std::string>& lines) {
  static std::string last;
  static bool wasBoard = true;
  std::string sig = title;
  for (auto& l : lines) sig += "|" + l;
  if (sig == last && !wasBoard && !haveState) return;
  last = sig;
  wasBoard = haveState;
  drawMessage(pen, title, lines);
  show();
}

// ---- the light: three SK6812 lamps on one wire, green-red-blue, 800 kHz

void light(uint32_t rgb) {
  static uint32_t last = 0xFFFFFFFF, at = 0;
  if (rgb == last && millis() - at < 1000) return;
  last = rgb;
  at = millis();
  static rmt_data_t bits[LIGHTS * 24];
  uint32_t grb = ((rgb & 0x00FF00) << 8) | ((rgb & 0xFF0000) >> 8) | (rgb & 0xFF);
  for (int i = 0; i < LIGHTS * 24; i++) {
    bool on = grb & (1UL << (23 - i % 24));
    bits[i].level0 = 1;
    bits[i].duration0 = on ? 6 : 3;  // tenths of a microsecond
    bits[i].level1 = 0;
    bits[i].duration1 = on ? 6 : 9;
  }
  rmtWrite(LIGHT_PIN, bits, LIGHTS * 24, 20);
}

// ---- Wi-Fi setup: the box makes a small network of its own, whose password is
// on its screen, and asks for the home Wi-Fi on a page there. The home password
// is typed on the owner's phone and kept in the box only.

String escaped(const String& s) {
  String o;
  for (char ch : s) {
    if (ch == '&') o += "&amp;";
    else if (ch == '<') o += "&lt;";
    else if (ch == '>') o += "&gt;";
    else if (ch == '"') o += "&quot;";
    else o += ch;
  }
  return o;
}

void setupPage() {
  web.send(200, "text/html",
           "<!DOCTYPE html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>"
           "<title>Dispatcher's box</title><style>body{font:18px sans-serif;background:#f0e4c4;color:#201a12;margin:24px;max-width:26em}"
           "input,button{font:inherit;width:100%;box-sizing:border-box;padding:12px;margin:6px 0 18px}button{background:#7a1e14;color:#fff;border:0;border-radius:8px}</style>"
           "<h2>Dispatcher's box</h2><p>Choose the Wi-Fi your Apple TV is on. The box can only use 2.4 GHz networks.</p>"
           "<form method=post action=/save><label>Network<input name=ssid list=n required maxlength=32 autocapitalize=none autocorrect=off></label>"
           "<datalist id=n>" + networks + "</datalist>"
           "<label>Password<input name=pass type=password maxlength=63></label><button>Save</button></form>");
}

void startSetup() {
  setupMode = true;
  game.stop();
  haveState = false;
  WiFi.disconnect(true);
  WiFi.mode(WIFI_AP_STA);
  int n = WiFi.scanNetworks();
  networks = "";
  for (int i = 0; i < n && i < 20; i++)
    if (WiFi.SSID(i).length()) networks += "<option value=\"" + escaped(WiFi.SSID(i)) + "\">";
  WiFi.scanDelete();
  apPass = String(10000000UL + esp_random() % 90000000UL);
  WiFi.softAP(apName.c_str(), apPass.c_str());
  delay(100);
  dns.start(53, "*", WiFi.softAPIP());
  web.on("/save", HTTP_POST, [] {
    String ssid = web.arg("ssid"), pass = web.arg("pass");
    if (!ssid.length() || (pass.length() && pass.length() < 8)) {
      web.send(400, "text/html", "<meta name=viewport content='width=device-width'><p>Wi-Fi passwords have at least 8 characters. Go back and try again.");
      return;
    }
    prefs.putString("ssid", ssid);
    prefs.putString("pass", pass);
    web.send(200, "text/html", "<meta name=viewport content='width=device-width'><h2>Saved</h2><p>The box is starting again. You can close this page.");
    restartAt = millis() + 1500;
  });
  web.onNotFound(setupPage);
  web.begin();
  drawMessage(pen, "Wi-Fi setup", {"On your phone, join this Wi-Fi:", apName.c_str(), std::string("Password: ") + apPass.c_str(), "A page opens. If not, browse to", WiFi.softAPIP().toString().c_str()});
  show();
}

// ---- the screen's sleep: the light goes out with it. Wi-Fi stays on, so the
// game wakes it as soon as anything happens.

bool asleep = false;
uint32_t busyAt = 0;

void wake() {
  busyAt = millis();
  if (!asleep) return;
  asleep = false;
  M5.Display.wakeup();
  M5.Display.setBrightness(BRIGHTNESS);
  if (game) game.print("{\"asleep\":false}\n");
}

void sleepIfIdle() {
  if (asleep || millis() - busyAt < SLEEP_MS) return;
  asleep = true;
  M5.Display.setBrightness(0);
  M5.Display.sleep();
  light(0);
  if (game) game.print("{\"asleep\":true}\n");
}

// ---- the game

void hangUp() {
  game.stop();
  line.clear();
  haveState = showOrder = false;
}

void listen() {
  WiFiClient caller = server.accept();
  if (caller) {
    // The newest caller is the game; an older line is one it has given up.
    hangUp();
    game = caller;
    game.setNoDelay(true);
    heardAt = millis();
  }
  char buf[512];
  for (int turns = 0; turns < 8 && game.available() > 0; turns++) {
    int n = game.read((uint8_t*)buf, sizeof buf);
    if (n <= 0) break;
    for (int i = 0; i < n; i++) {
      if (buf[i] != '\n') {
        if (line.size() < 4096) line += buf[i];
        continue;
      }
      State was = state;
      if (Reader(line).state(state)) {
        if (!haveState || lively(was, state)) wake();
        haveState = true;
        heardAt = millis();
        if (state.orderNo != shownOrder) showOrder = false;
        shownOrder = state.orderNo;
      }
      line.clear();
    }
  }
  if (game && (!game.connected() || millis() - heardAt > QUIET_MS)) hangUp();
}

// ---- new programs over Wi-Fi

void takeUpdates() {
#ifdef UPDATE_PASSWORD
  static bool begun = false;
  if (!begun) {
    begun = true;
    ArduinoOTA.setMdnsEnabled(false);
    ArduinoOTA.setPassword(UPDATE_PASSWORD);
    ArduinoOTA.onStart([] {
      wake();
      hangUp();
      light(0);
      drawMessage(pen, "Dispatcher's box", {"Taking a new program.", "Please leave it plugged in."});
      show();
    });
    ArduinoOTA.onError([](ota_error_t) { ESP.restart(); });
    ArduinoOTA.begin();
  }
  ArduinoOTA.handle();
#endif
}

// ----

void setup() {
  auto cfg = M5.config();
  cfg.output_power = true;  // the red socket's power, for the light
  M5.begin(cfg);
  // The wide way up, with the printed marks along the bottom: this model's own way.
  if (M5.Display.width() < M5.Display.height()) M5.Display.setRotation(0);
  M5.Display.setBrightness(BRIGHTNESS);
  canvas.setPsram(true);
  canvas.setColorDepth(16);
  canvas.createSprite(320, 240);
  rmtInit(LIGHT_PIN, RMT_TX_MODE, RMT_MEM_NUM_BLOCKS_1, 10000000);
  light(0);
  prefs.begin("box");
  String ssid = prefs.getString("ssid", "");
  if (!ssid.length()) { startSetup(); return; }
  WiFi.persistent(false);
  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  WiFi.setAutoReconnect(true);
  WiFi.begin(ssid.c_str(), prefs.getString("pass", "").c_str());
  lostAt = millis();
}

void loop() {
  M5.update();
  uint32_t now = millis();
  if (restartAt && now > restartAt) ESP.restart();
  if (setupMode) {
    dns.processNextRequest();
    web.handleClient();
    // Setup begun by a long touch is left by another, if a network is known.
    if (M5.Touch.getCount() && M5.Touch.getDetail().wasHold() && prefs.getString("ssid", "").length()) ESP.restart();
    delay(2);
    return;
  }

  static uint32_t downAt = 0;
  static bool down = false;
  bool touching = M5.Touch.getCount() > 0;
  static bool waking = false;  // the touch that wakes the screen does nothing else
  if (touching && !down) waking = asleep;
  if (touching) wake();
  if (touching && !down) downAt = now;
  if (touching && now - downAt > 5000) { light(0); startSetup(); return; }
  if (!touching && down && !waking && now - downAt < 1000 && haveState && !state.order.empty()) showOrder = !showOrder;
  down = touching;

  if (WiFi.status() != WL_CONNECTED) {
    if (haveState) hangUp();
    announced = false;
    sleepIfIdle();
    if (now - lostAt > 20000) { WiFi.reconnect(); lostAt = now; }
    light(0);
    message("Dispatcher's box", {"Joining your Wi-Fi...", prefs.getString("ssid", "").c_str(), "To choose another network, keep a finger on the screen for 5 seconds."});
    delay(20);
    return;
  }
  lostAt = now;
  if (!announced) {
    MDNS.end();
    if (MDNS.begin("addisonbranchbox")) {
      MDNS.setInstanceName("Addison Branch dispatcher's box");
      server.begin();
      MDNS.addService("addisonbranch", "tcp", PORT);
      announced = true;
    }
  }

  takeUpdates();
  listen();
  if (!haveState) {
    sleepIfIdle();
    light(0);
    message("Dispatcher's box", {"Ready.", "Waiting for the Addison Branch game on your Apple TV."});
    delay(10);
    return;
  }
  sleepIfIdle();
  if (asleep) { delay(10); return; }
  light(lightColour(state, now));
  static uint32_t drawnAt = 0;
  if (now - drawnAt >= 100) {
    drawnAt = now;
    if (showOrder) drawOrder(pen, state);
    else drawBoard(pen, state, now);
    show();
  }
  delay(2);
}
