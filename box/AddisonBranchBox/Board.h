// What the dispatcher's box knows and how it shows it, with nothing in it that
// needs the box itself: box/test runs this same file on a computer.
#pragma once
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>

// One line from the game (src/lib/dispatcherBox.js).
struct State {
  std::string signal, reason, clock, next, due, train;
  bool flash = false, whistle = false, over = false, paused = false, done = false;
  int limit = 0, mph = 0, score = 0, orderNo = 0;
  std::vector<std::string> order;
};

// A small reader for the game's JSON. Anything unknown is passed over, so a
// newer game can say more without the box needing a new program.
class Reader {
 public:
  explicit Reader(const std::string& s) : p(s.c_str()), end(p + s.size()) {}

  bool state(State& out) {
    State s;
    if (!object([&](const std::string& k) { return field(s, k); })) return false;
    ws();
    if (p != end || s.signal.empty()) return false;
    out = s;
    return true;
  }

 private:
  const char* p;
  const char* end;
  int depth = 0;

  void ws() { while (p < end && (*p == ' ' || *p == '\t' || *p == '\r' || *p == '\n')) p++; }
  bool eat(char c) { ws(); if (p < end && *p == c) { p++; return true; } return false; }
  bool word(const char* w) {
    ws();
    const char* q = p;
    while (*w) { if (q >= end || *q != *w) return false; q++; w++; }
    p = q;
    return true;
  }
  bool boolean(bool& b) {
    if (word("true")) { b = true; return true; }
    if (word("false")) { b = false; return true; }
    return false;
  }
  bool number(int& n) {
    ws();
    char* q = nullptr;
    double v = strtod(p, &q);
    if (q == p || q > end) return false;
    p = q;
    n = v > 1e6 ? 1000000 : v < -1e6 ? -1000000 : (int)v;
    return true;
  }
  static void put(std::string& s, unsigned c) {
    // The box's lettering has plain characters only.
    if (c >= 32 && c < 127) s += (char)c;
    else if (c == 0x2019 || c == 0x2018) s += '\'';
    else if (c == 0x201C || c == 0x201D) s += '"';
    else if (c == 0x2013 || c == 0x2014 || c == 0x2212 || c == 0xB7) s += '-';
    else s += ' ';
  }
  bool string(std::string& s) {
    if (!eat('"')) return false;
    s.clear();
    while (p < end && *p != '"') {
      unsigned char c = *p++;
      if (c == '\\') {
        if (p >= end) return false;
        char e = *p++;
        if (e == 'u') {
          if (end - p < 4) return false;
          put(s, strtoul(std::string(p, 4).c_str(), nullptr, 16));
          p += 4;
        } else put(s, e == 'n' || e == 't' || e == 'r' ? ' ' : e);
      } else if (c < 0x80) put(s, c);
      else {
        int more = c >= 0xF0 ? 3 : c >= 0xE0 ? 2 : 1;
        unsigned v = c & (0x3F >> more);
        while (more-- && p < end && ((unsigned char)*p & 0xC0) == 0x80) v = (v << 6) | (*p++ & 0x3F);
        put(s, v);
      }
    }
    return eat('"');
  }
  template <class F> bool object(F f) {
    if (!eat('{')) return false;
    if (eat('}')) return true;
    do {
      std::string k;
      if (!string(k) || !eat(':') || !f(k)) return false;
    } while (eat(','));
    return eat('}');
  }
  template <class F> bool list(F f) {
    if (!eat('[')) return false;
    if (eat(']')) return true;
    do { if (!f()) return false; } while (eat(','));
    return eat(']');
  }
  bool skip() {
    ws();
    if (p >= end || depth > 8) return false;
    depth++;
    bool ok;
    std::string s;
    int n;
    bool b;
    if (*p == '{') ok = object([&](const std::string&) { return skip(); });
    else if (*p == '[') ok = list([&] { return skip(); });
    else if (*p == '"') ok = string(s);
    else ok = word("null") || boolean(b) || number(n);
    depth--;
    return ok;
  }
  bool field(State& s, const std::string& k) {
    if (k == "signal") return string(s.signal);
    if (k == "reason") return string(s.reason);
    if (k == "clock") return string(s.clock);
    if (k == "next") return string(s.next);
    if (k == "due") return string(s.due);
    if (k == "train") return string(s.train);
    if (k == "flash") return boolean(s.flash);
    if (k == "whistle") return boolean(s.whistle);
    if (k == "over") return boolean(s.over);
    if (k == "paused") return boolean(s.paused);
    if (k == "done") return boolean(s.done);
    if (k == "limit") return number(s.limit);
    if (k == "mph") return number(s.mph);
    if (k == "score") return number(s.score);
    if (k == "order") {
      if (word("null")) return true;
      return object([&](const std::string& o) {
        if (o == "no") return number(s.orderNo);
        if (o == "lines") return list([&] {
          std::string l;
          if (!string(l)) return false;
          if (s.order.size() < 12) s.order.push_back(l);
          return true;
        });
        return skip();
      });
    }
    return skip();
  }
};

// Colours, as 0xRRGGBB: the game's cream cards and lineside lamps.
namespace col {
const uint32_t cream = 0xF0E4C4, ink = 0x201A12, rim = 0x7A1E14, faint = 0x6B5F48;
const uint32_t red = 0xE02418, yellow = 0xF5B400, green = 0x18A848, dark = 0x3A362E;
}  // namespace col

inline uint32_t lampColour(const std::string& signal) {
  return signal == "red" ? col::red : signal == "yellow" ? col::yellow : signal == "green" ? col::green : col::dark;
}

// Is the lamp lit at `ms`? A flashing one is on and off twice in three seconds or so.
inline bool lampLit(const State& s, uint32_t ms) {
  return s.signal != "off" && (!s.flash || (ms / 400) % 2 == 0);
}

// Is anything going on? A train moving, one held by an order, or any change but
// the clock's. A game left open with nothing happening lets the box go dark.
inline bool lively(const State& was, const State& s) {
  if (!s.paused && !s.done && (s.mph > 0 || s.signal == "red")) return true;
  return was.mph != s.mph || was.score != s.score || was.signal != s.signal || was.reason != s.reason ||
         was.orderNo != s.orderNo || was.train != s.train || was.paused != s.paused || was.done != s.done;
}

// The light unit's colour, turned down to suit a dim room. 0 is dark.
// A red warning with a whistle due as well flashes red and yellow in turn.
inline uint32_t lightColour(const State& s, uint32_t ms) {
  if (!lampLit(s, ms)) return s.whistle && s.signal == "red" ? 0x200E00 : 0;
  return s.signal == "red" ? 0x240000 : s.signal == "yellow" ? 0x200E00 : s.signal == "green" ? 0x001C03 : 0;
}

enum Size { SMALL, MEDIUM, LARGE };
enum Align { LEFT, CENTRE, RIGHT };

// The pages, 320 by 240. `Pen` draws: rect, disc, text (y is the middle of the
// line) and width.
template <class Pen> std::string cut(Pen& g, std::string t, Size z, int w) {
  if (g.width(t, z) <= w) return t;
  while (!t.empty() && g.width(t + "...", z) > w) t.pop_back();
  return t + "...";
}

// As large as fits: medium lettering, else small, else cut short.
template <class Pen> void fitted(Pen& g, const std::string& t, int x, int y, int w, Align a, uint32_t c) {
  Size z = g.width(t, MEDIUM) <= w ? MEDIUM : SMALL;
  g.text(cut(g, t, z, w), x, y, z, a, c);
}

template <class Pen> std::vector<std::string> wrap(Pen& g, const std::string& t, Size z, int w) {
  std::vector<std::string> out;
  std::string line, word;
  for (size_t i = 0; i <= t.size(); i++) {
    if (i < t.size() && t[i] != ' ') { word += t[i]; continue; }
    if (word.empty()) continue;
    std::string longer = line.empty() ? word : line + " " + word;
    if (!line.empty() && g.width(longer, z) > w) { out.push_back(line); line = word; }
    else line = longer;
    word.clear();
  }
  if (!line.empty()) out.push_back(line);
  return out;
}

template <class Pen> void drawBoard(Pen& g, const State& s, uint32_t ms) {
  g.rect(0, 0, 320, 240, col::cream);
  g.rect(0, 0, 320, 34, col::rim);
  g.text(s.clock, 10, 17, MEDIUM, LEFT, col::cream);
  g.text("No. " + s.train, 168, 17, SMALL, CENTRE, col::cream);
  g.text(std::to_string(s.score), 310, 17, MEDIUM, RIGHT, col::cream);

  g.text(std::to_string(s.mph), 92, 72, LARGE, RIGHT, s.over ? col::red : col::ink);
  g.text("mph", 102, 80, MEDIUM, LEFT, s.over ? col::red : col::ink);
  if (!s.done) g.text("Limit " + std::to_string(s.limit), 14, 112, MEDIUM, LEFT, s.over ? col::red : col::faint);
  g.disc(262, 82, 42, col::ink);
  g.disc(262, 82, 35, lampLit(s, ms) ? lampColour(s.signal) : s.whistle && s.signal == "red" ? col::yellow : col::dark);

  uint32_t band = s.paused ? col::dark : lampColour(s.signal);
  g.rect(0, 132, 320, 30, band);
  fitted(g, s.paused ? "Paused" : s.reason, 160, 147, 304, CENTRE, !s.paused && s.signal == "yellow" ? col::ink : 0xFFFFFF);

  if (!s.next.empty()) {
    fitted(g, s.next, 10, 180, 186, LEFT, col::ink);
    g.text(s.due, 310, 180, MEDIUM, RIGHT, col::ink);
  }
  g.rect(10, 200, 300, 1, col::faint);
  if (s.order.empty()) g.text("No orders", 10, 220, SMALL, LEFT, col::faint);
  else {
    g.text("Order No. " + std::to_string(s.orderNo), 10, 220, SMALL, LEFT, col::rim);
    g.text("Touch to read", 310, 220, SMALL, RIGHT, col::faint);
  }
}

template <class Pen> void drawOrder(Pen& g, const State& s) {
  g.rect(0, 0, 320, 240, col::cream);
  g.rect(0, 0, 320, 34, lampColour(s.signal));
  g.text("Order No. " + std::to_string(s.orderNo), 10, 17, MEDIUM, LEFT, s.signal == "yellow" ? col::ink : 0xFFFFFF);
  int y = 52;
  for (const auto& l : s.order) {
    for (const auto& part : wrap(g, l, SMALL, 300)) {
      if (y > 206) { g.text("The rest is in your order book", 10, 226, SMALL, LEFT, col::faint); return; }
      g.text(part, 10, y, SMALL, LEFT, col::ink);
      y += 21;
    }
    y += 5;
  }
  g.text("Touch to go back", 310, 226, SMALL, RIGHT, col::faint);
}

template <class Pen> void drawMessage(Pen& g, const std::string& title, const std::vector<std::string>& lines) {
  g.rect(0, 0, 320, 240, col::cream);
  g.rect(0, 0, 320, 34, col::rim);
  fitted(g, title, 160, 17, 304, CENTRE, col::cream);
  int y = 60;
  for (const auto& l : lines) {
    for (const auto& part : wrap(g, l, SMALL, 300)) { g.text(part, 160, y, SMALL, CENTRE, col::ink); y += 21; }
    y += 9;
  }
}
