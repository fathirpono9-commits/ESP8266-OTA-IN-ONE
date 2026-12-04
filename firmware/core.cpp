// Inti OTA + WiFi (jangan diubah)
#include <Arduino.h>
#include <ESP8266WiFi.h>
#include <ESP8266WiFiMulti.h>
#include <ESP8266mDNS.h>
#include <WiFiClientSecure.h>
#include <ESP8266HTTPClient.h>
#include <ESP8266httpUpdate.h>
#include <ESP8266WebServer.h>
#include <LittleFS.h>
#include "config.h"

void userSetup();
void userLoop();

static ESP8266WebServer web;
static ESP8266WiFiMulti multi;
static unsigned long lastCheck = 0;

static String readList() {
  File f = LittleFS.open("/wifi", "r");
  if (!f) return "";
  String v = f.readString();
  f.close();
  return v;
}
static void writeList(const String &v) {
  File f = LittleFS.open("/wifi", "w");
  f.print(v);
  f.close();
}
// Satu baris per WiFi: nama<TAB>sandi. skip = nama yang dibuang
static String without(const String &skip) {
  String all = readList(), res;
  int a = 0;
  while (a < (int)all.length()) {
    int b = all.indexOf('\n', a);
    if (b < 0) b = all.length();
    String line = all.substring(a, b);
    if (line.length() && line.substring(0, line.indexOf('\t')) != skip) res += line + "\n";
    a = b + 1;
  }
  return res;
}
static String esc(String v) {
  v.replace("&", "&amp;");
  v.replace("<", "&lt;");
  v.replace("\"", "&quot;");
  return v;
}
static void page() {
  String h = F("<meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{font:18px sans-serif;padding:12px}input,button{font:inherit;padding:10px;margin:4px 0;width:100%;box-sizing:border-box}</style><h2>WiFi ESP8266</h2><form method=post action=/save>Nama WiFi<input name=s id=s required>Sandi<input name=p id=p type=password><button>Simpan WiFi</button></form><h3>Tersimpan</h3>");
  String all = readList();
  int a = 0;
  while (a < (int)all.length()) {
    int b = all.indexOf('\n', a);
    if (b < 0) b = all.length();
    String n = esc(all.substring(a, all.indexOf('\t', a)));
    h += "<form method=post action=/del><input type=hidden name=s value=\"" + n + "\"><button>Hapus " + n + "</button></form>";
    a = b + 1;
  }
  h += F("<form method=post action=/restart><button>Restart ESP</button></form><script>var q=new URLSearchParams(location.hash.slice(1));if(q.get('s')){s.value=q.get('s');p.value=q.get('p')}</scr" "ipt>");
  web.send(200, "text/html", h);
}
static void back() {
  web.sendHeader("Location", "/");
  web.send(303);
}
static void routes() {
  web.on("/", page);
  web.on("/save", HTTP_POST, []() {
    String s = web.arg("s");
    if (s.length()) writeList(s + "\t" + web.arg("p") + "\n" + without(s));
    back();
  });
  web.on("/del", HTTP_POST, []() {
    writeList(without(web.arg("s")));
    back();
  });
  web.on("/restart", HTTP_POST, []() {
    web.send(200, "text/plain", "Restart...");
    delay(1000);
    ESP.restart();
  });
}
static bool connectWifi() {
  WiFi.mode(WIFI_STA);
  String all = readList();
  int a = 0, count = 0;
  while (a < (int)all.length()) {
    int b = all.indexOf('\n', a);
    if (b < 0) b = all.length();
    int t = all.indexOf('\t', a);
    multi.addAP(all.substring(a, t).c_str(), all.substring(t + 1, b).c_str());
    count++;
    a = b + 1;
  }
  for (int i = 0; count && i < 4; i++)
    if (multi.run(8000) == WL_CONNECTED) return true;
  return false;
}
static void setupMode() {
  WiFi.mode(WIFI_AP);
  WiFi.softAP("ESP-Setup", "12345678");
  web.begin(80);
  unsigned long start = millis();
  while (millis() - start < 180000 || WiFi.softAPgetStationNum() > 0) {
    web.handleClient();
    delay(2);
  }
  ESP.restart();
}
static void checkUpdate() {
  if (WiFi.status() != WL_CONNECTED) return;
  String base = String("https://github.com/") + FW_REPO + "/releases/download/firmware/";
  WiFiClientSecure client;
  client.setInsecure();
  HTTPClient http;
  http.setFollowRedirects(HTTPC_STRICT_FOLLOW_REDIRECTS);
  if (!http.begin(client, base + "version.txt")) return;
  String v = http.GET() == 200 ? http.getString() : "";
  http.end();
  v.trim();
  if (v.length() == 0 || v == FW_VERSION) return;
  Serial.println("Update ke versi " + v);
  ESPhttpUpdate.setFollowRedirects(HTTPC_STRICT_FOLLOW_REDIRECTS);
  if (ESPhttpUpdate.update(client, base + "firmware.ino.bin") == HTTP_UPDATE_FAILED)
    Serial.println(ESPhttpUpdate.getLastErrorString());
}

void setup() {
  Serial.begin(115200);
  LittleFS.begin();
  routes();
  // Tahan tombol FLASH setelah menyala untuk masuk mode setup
  pinMode(0, INPUT_PULLUP);
  delay(2000);
  if (digitalRead(0) == LOW || !connectWifi()) setupMode();
  web.begin(8080);
  MDNS.begin("arduinoios");
  Serial.println(WiFi.localIP());
  checkUpdate();
  userSetup();
}

void loop() {
  web.handleClient();
  MDNS.update();
  if (millis() - lastCheck > 30000) { checkUpdate(); lastCheck = millis(); }
  userLoop();
}
