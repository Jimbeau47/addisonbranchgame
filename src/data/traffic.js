// Who ships what to whom on the Addison Branch: every car on a waybill is one of
// these moves, from its shipper (consignor) to its receiver (consignee), with
// what it carries. All of the branch's traffic comes on and off the railroad at
// the Rutland interchange at Leicester Junction: in 1949 nothing goes across the
// lake, and the pier at Larrabee's Point is not an industry.
//
// Milk leaves the creameries for the Boston market by way of the Rutland, and
// the empties come back to them. Coal comes in to the coal sheds and the fuel
// dealer, oil in drums to the fuel dealer; the dealer sends coal on to the sheds. Feed comes in to the feed stores, merchandise
// to the freight houses, lumber on flat cars; butter and the empties go back out.
//
// An empty need not go home: one unloaded at a station may be wanted at another
// along the way, or be taken on to the end of the line at Larrabee's Point.
//
// Each move is [car type, shipper station, shipper, receiver station, receiver,
// lading]. A westbound train lifts moves bound west (toward Larrabee's Point),
// an eastbound train moves bound east.
const LJ = "Leicester Junction interchange";
// The end of the line past Larrabee's Point station: empties picked up along the
// way on a westbound trip are taken there on the train, to be used from there.
export const END_OF_LINE = "End of the line";

export const TRAFFIC = [
  // Milk: loads out to the Rutland, empties back to the creameries.
  ["milk", "whiting", "Whiting Creamery", "leicester", LJ, "Milk"],
  ["milk", "shoreham", "Shoreham creamery", "leicester", LJ, "Milk"],
  ["milk", "orwell", "Orwell creamery", "leicester", LJ, "Milk"],
  ["milk", "houghs", "Huff's Crossing Creamery", "leicester", LJ, "Milk"],
  ["milk", "larrabee", "Lakeshore creamery", "leicester", LJ, "Milk"],
  ["milk", "leicester", LJ, "whiting", "Whiting Creamery", "Empty"],
  ["milk", "leicester", LJ, "shoreham", "Shoreham creamery", "Empty"],
  ["milk", "leicester", LJ, "orwell", "Orwell creamery", "Empty"],
  ["milk", "leicester", LJ, "houghs", "Huff's Crossing Creamery", "Empty"],
  ["milk", "leicester", LJ, "larrabee", "Lakeshore creamery", "Empty"],

  // Boxcars: feed and merchandise in, butter and empties out.
  ["boxcar", "leicester", LJ, "whiting", "Crosby Feed", "Feed"],
  ["boxcar", "leicester", LJ, "orwell", "Orwell Feed", "Feed"],
  ["boxcar", "leicester", LJ, "whiting", "Freight house", "Mdse."],
  ["boxcar", "leicester", LJ, "shoreham", "Freight house", "Mdse."],
  ["boxcar", "leicester", LJ, "orwell", "Freight house", "Mdse."],
  ["boxcar", "larrabee", "Lakeshore creamery", "leicester", LJ, "Butter"],
  ["boxcar", "houghs", "Huff's Crossing Creamery", "leicester", LJ, "Butter"],
  ["boxcar", "orwell", "Orwell creamery", "leicester", LJ, "Butter"],
  ["boxcar", "shoreham", "Shoreham creamery", "leicester", LJ, "Butter"],
  ["boxcar", "whiting", "Whiting Creamery", "leicester", LJ, "Butter"],
  ["boxcar", "whiting", "Freight house", "leicester", LJ, "Empty"],
  ["boxcar", "orwell", "Freight house", "leicester", LJ, "Empty"],
  ["boxcar", "whiting", "Crosby Feed", "leicester", LJ, "Empty"],
  ["boxcar", "shoreham", "Freight house", "leicester", LJ, "Empty"],

  // Coal in hoppers and gondolas, to the coal sheds and the fuel dealer.
  ["hopper", "leicester", LJ, "houghs", "Coal shed", "Coal"],
  ["hopper", "leicester", LJ, "larrabee", "Lake Champlain Fuels", "Coal"],
  ["hopper", "houghs", "Coal shed", "leicester", LJ, "Empty"],
  ["gondola", "leicester", LJ, "houghs", "Coal shed", "Coal"],
  ["gondola", "leicester", LJ, "larrabee", "Lake Champlain Fuels", "Coal"],
  ["hopper", "larrabee", "Lake Champlain Fuels", "leicester", "Coal shed", "Coal"],
  ["hopper", "larrabee", "Lake Champlain Fuels", "houghs", "Coal shed", "Coal"],
  ["gondola", "larrabee", "Lake Champlain Fuels", "leicester", "Coal shed", "Coal"],
  ["gondola", "larrabee", "Lake Champlain Fuels", "houghs", "Coal shed", "Coal"],
  ["hopper", "houghs", "Coal shed", "larrabee", "Lake Champlain Fuels", "Empty"],
  ["gondola", "houghs", "Coal shed", "leicester", LJ, "Empty"],
  ["gondola", "houghs", "Coal shed", "larrabee", "Lake Champlain Fuels", "Empty"],
  ["gondola", "orwell", "Freight house", "leicester", LJ, "Scrap"],
  ["gondola", "whiting", "Freight house", "leicester", LJ, "Scrap"],

  // Oil in drums, by boxcar: the branch has no oil tank cars.
  ["boxcar", "leicester", LJ, "larrabee", "Lake Champlain Fuels", "Oil in drums"],
  ["boxcar", "larrabee", "Lake Champlain Fuels", "leicester", LJ, "Empty drums"],

  // Lumber and machinery on flat cars, to the freight houses.
  ["flat", "leicester", LJ, "whiting", "Freight house", "Lumber"],
  ["flat", "leicester", LJ, "orwell", "Freight house", "Farm machinery"],
  ["flat", "leicester", LJ, "shoreham", "Freight house", "Lumber"],
  ["flat", "leicester", LJ, "orwell", "Freight house", "Lumber"],
  ["flat", "whiting", "Freight house", "leicester", LJ, "Empty"],
  ["flat", "shoreham", "Freight house", "leicester", LJ, "Empty"],

  // Empties from where they were unloaded to where they are wanted next, west:
  // boxcars to the creameries for butter.
  ["boxcar", "whiting", "Crosby Feed", "shoreham", "Shoreham creamery", "Empty"],
  ["boxcar", "whiting", "Crosby Feed", "orwell", "Orwell creamery", "Empty"],
  ["boxcar", "whiting", "Freight house", "orwell", "Orwell creamery", "Empty"],
  ["boxcar", "whiting", "Freight house", "houghs", "Huff's Crossing Creamery", "Empty"],
  ["boxcar", "shoreham", "Freight house", "orwell", "Orwell creamery", "Empty"],
  ["boxcar", "shoreham", "Freight house", "larrabee", "Lakeshore creamery", "Empty"],
  ["boxcar", "orwell", "Orwell Feed", "houghs", "Huff's Crossing Creamery", "Empty"],
  ["boxcar", "orwell", "Freight house", "larrabee", "Lakeshore creamery", "Empty"],
  // and east: boxcars to the creameries, gondolas to the freight houses for scrap.
  ["boxcar", "larrabee", "Lake Champlain Fuels", "houghs", "Huff's Crossing Creamery", "Empty"],
  ["boxcar", "larrabee", "Lake Champlain Fuels", "orwell", "Orwell creamery", "Empty"],
  ["boxcar", "orwell", "Orwell Feed", "shoreham", "Shoreham creamery", "Empty"],
  ["boxcar", "orwell", "Freight house", "whiting", "Whiting Creamery", "Empty"],
  ["boxcar", "shoreham", "Freight house", "whiting", "Whiting Creamery", "Empty"],
  ["gondola", "larrabee", "Lake Champlain Fuels", "whiting", "Freight house", "Empty"],
  ["gondola", "houghs", "Coal shed", "orwell", "Freight house", "Empty"],
  ["gondola", "houghs", "Coal shed", "whiting", "Freight house", "Empty"],

  // Empties taken on to the end of the line.
  ["boxcar", "whiting", "Crosby Feed", "larrabee", END_OF_LINE, "Empty"],
  ["boxcar", "whiting", "Freight house", "larrabee", END_OF_LINE, "Empty"],
  ["boxcar", "shoreham", "Freight house", "larrabee", END_OF_LINE, "Empty"],
  ["boxcar", "orwell", "Orwell Feed", "larrabee", END_OF_LINE, "Empty"],
  ["boxcar", "orwell", "Freight house", "larrabee", END_OF_LINE, "Empty"],
  ["flat", "whiting", "Freight house", "larrabee", END_OF_LINE, "Empty"],
  ["flat", "shoreham", "Freight house", "larrabee", END_OF_LINE, "Empty"],
  ["flat", "orwell", "Freight house", "larrabee", END_OF_LINE, "Empty"],
  ["hopper", "houghs", "Coal shed", "larrabee", END_OF_LINE, "Empty"],
  ["gondola", "houghs", "Coal shed", "larrabee", END_OF_LINE, "Empty"]
].map(([type, from, shipper, to, receiver, lading]) => ({ type, from, shipper, to, receiver, lading }));
