// Runs the box's own reader and pages on a computer: reads the game's lines from
// standard input and draws each as an SVG in the folder named.
//   clang++ -std=c++17 box/test/test.cpp -o /tmp/boxtest && /tmp/boxtest OUT < lines
#include <cassert>
#include <fstream>
#include <iostream>
#include "../AddisonBranchBox/Board.h"
struct Pen {
  std::string out; bool spill = false;
  static int px(Size z) { return z == LARGE ? 47 : z == MEDIUM ? 24 : 18; }
  static std::string hex(uint32_t c) { char b[8]; snprintf(b, 8, "#%06x", c); return b; }
  int width(const std::string& t, Size z) { double w = 0; for (char c : t) w += strchr0(" .,:'ilIjtf", c) ? .32 : strchr0("mwMW", c) ? .9 : .6; return w * px(z); }
  static bool strchr0(const char* s, char c) { while (*s) if (*s++ == c) return true; return false; }
  void rect(int x, int y, int w, int h, uint32_t c) { char b[200]; snprintf(b, 200, "<rect x='%d' y='%d' width='%d' height='%d' fill='%s'/>", x, y, w, h, hex(c).c_str()); out += b; }
  void disc(int x, int y, int r, uint32_t c) { char b[200]; snprintf(b, 200, "<circle cx='%d' cy='%d' r='%d' fill='%s'/>", x, y, r, hex(c).c_str()); out += b; }
  void text(const std::string& t, int x, int y, Size z, Align a, uint32_t c) {
    int w = width(t, z), l = a == LEFT ? x : a == RIGHT ? x - w : x - w / 2;
    if (l < 0 || l + w > 320 || y > 234) { spill = true; std::cout << "SPILLS: " << t << "\n"; }
    out += "<text x='" + std::to_string(x) + "' y='" + std::to_string(y + px(z) * 36 / 100) + "' font-family='Helvetica' font-weight='bold' font-size='" + std::to_string(px(z)) + "' text-anchor='" + (a == LEFT ? "start" : a == RIGHT ? "end" : "middle") + "' fill='" + hex(c) + "'>" + t + "</text>";
  }
};
int main(int argc, char** argv) {
  State s;
  for (std::string bad : {"", "{", "[]", "{}", "null", "{\"signal\":\"red\"", "{\"signal\":\"red\"}x", "{\"signal\":\"\\u00", "{\"signal\":3}"}) assert(!Reader(bad).state(s));
  assert(Reader("{\"signal\":\"red\",\"new\":{\"a\":[1,{\"b\":null}]},\"score\":-45,\"reason\":\"Hough\xE2\x80\x99s \\\"x\\\"\"}").state(s));
  assert(s.score == -45 && s.reason == "Hough's \"x\"" && s.order.empty());
  State a; a.signal = "yellow"; State b = a;
  b.clock = "8:01 AM"; assert(!lively(a, b));               // only the clock
  b.mph = 5; assert(lively(b, b)); b.paused = true; assert(!lively(b, b) && lively(a, b));
  a.signal = "red"; assert(lively(a, a)); a.paused = true; assert(!lively(a, a));
  State f; f.signal = "red"; f.flash = true;
  assert(lightColour(f, 0) == 0x240000 && lightColour(f, 400) == 0);
  f.whistle = true; assert(lightColour(f, 400) == 0x200E00);
  f.flash = false; assert(lightColour(f, 400) == 0x240000);
  std::string l, all; int n = 0, spills = 0;
  while (std::getline(std::cin, l)) {
    if (!Reader(l).state(s)) { std::cout << "NOT READ: " << l << "\n"; return 1; }
    for (size_t k = 0; k < l.size(); k++) { State t; assert(!Reader(l.substr(0, k)).state(t)); }
    Pen g; drawBoard(g, s, 0); spills += g.spill; all += "<g transform='translate(" + std::to_string(n % 3 * 330) + "," + std::to_string(n / 3 * 250) + ")'>" + g.out + "</g>"; n++;
    if (!s.order.empty()) { Pen o; drawOrder(o, s); spills += o.spill; if (n % 3 == 2 || s.done) { all += "<g transform='translate(" + std::to_string(n % 3 * 330) + "," + std::to_string(n / 3 * 250) + ")'>" + o.out + "</g>"; n++; } }
  }
  Pen m; drawMessage(m, "Wi-Fi setup", {"On your phone, join this Wi-Fi:", "AddisonBranchBox", "Password: 12345678", "A page opens. If not, browse to", "192.168.4.1"});
  all += "<g transform='translate(" + std::to_string(n % 3 * 330) + "," + std::to_string(n / 3 * 250) + ")'>" + m.out + "</g>"; n++;
  std::ofstream(std::string(argv[1]) + "/pages.svg") << "<svg xmlns='http://www.w3.org/2000/svg' width='980' height='" << (n + 2) / 3 * 250 << "'>" << all << "</svg>";
  std::cout << "read all, " << n << " pages, " << spills << " with spills\n";
  return spills ? 1 : 0;
}
