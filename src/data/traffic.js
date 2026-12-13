// Who ships what to whom on the Addison Branch: every car on a waybill is one of
// these moves, from its shipper (consignor) to its receiver (consignee), with
// what it carries. The branch's traffic comes on and off the railroad at its two
// ends: the Rutland interchange at Leicester Junction, and the pier at
// Larrabee's Point, where cars are worked to and from the lake and the D&H.
//
// Milk leaves the creameries for the Boston market by way of the Rutland, and
// the empties come back to them. Coal, fuel oil and kerosene come in to the
// coal sheds and the fuel dealer. Feed comes in to the feed stores, merchandise
// to the freight houses, lumber on flat cars; butter and the empties go back out.
//
// Each move is [car type, shipper station, shipper, receiver station, receiver,
// lading]. A westbound train lifts moves bound west (toward Larrabee's Point),
// an eastbound train moves bound east.
const LJ = "Leicester Junction interchange";
const PIER = "Larrabee's Point pier";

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
  ["boxcar", "leicester", LJ, "larrabee", PIER, "Mdse."],
  ["boxcar", "larrabee", PIER, "orwell", "Orwell Feed", "Feed"],
  ["boxcar", "larrabee", PIER, "whiting", "Crosby Feed", "Feed"],
  ["boxcar", "larrabee", PIER, "shoreham", "Freight house", "Mdse."],
  ["boxcar", "larrabee", PIER, "whiting", "Freight house", "Mdse."],
  ["boxcar", "larrabee", "Lakeshore creamery", "leicester", LJ, "Butter"],
  ["boxcar", "houghs", "Huff's Crossing Creamery", "leicester", LJ, "Butter"],
  ["boxcar", "orwell", "Orwell creamery", "leicester", LJ, "Butter"],
  ["boxcar", "shoreham", "Shoreham creamery", "leicester", LJ, "Butter"],
  ["boxcar", "whiting", "Whiting Creamery", "leicester", LJ, "Butter"],
  ["boxcar", "whiting", "Freight house", "leicester", LJ, "Empty"],
  ["boxcar", "shoreham", "Freight house", "leicester", LJ, "Empty"],
  ["boxcar", "orwell", "Freight house", "larrabee", PIER, "Empty"],
  ["boxcar", "whiting", "Crosby Feed", "larrabee", PIER, "Empty"],
  ["boxcar", "shoreham", "Freight house", "larrabee", PIER, "Mdse."],

  // Coal in hoppers and gondolas, to the coal sheds and the fuel dealer.
  ["hopper", "leicester", LJ, "houghs", "Coal shed", "Coal"],
  ["hopper", "leicester", LJ, "larrabee", "Lake Champlain Fuels", "Coal"],
  ["hopper", "larrabee", PIER, "leicester", "Coal shed", "Coal"],
  ["hopper", "larrabee", PIER, "houghs", "Coal shed", "Coal"],
  ["hopper", "houghs", "Coal shed", "leicester", LJ, "Empty"],
  ["hopper", "houghs", "Coal shed", "larrabee", PIER, "Empty"],
  ["gondola", "leicester", LJ, "houghs", "Coal shed", "Coal"],
  ["gondola", "larrabee", PIER, "leicester", "Coal shed", "Coal"],
  ["gondola", "orwell", "Freight house", "leicester", LJ, "Scrap"],
  ["gondola", "whiting", "Freight house", "larrabee", PIER, "Scrap"],

  // Fuel oil and kerosene in tank cars.
  ["tank", "leicester", LJ, "larrabee", "Lake Champlain Fuels", "Fuel oil"],
  ["tank", "leicester", LJ, "houghs", "Coal shed", "Kerosene"],
  ["tank", "larrabee", "Lake Champlain Fuels", "leicester", "Coal shed", "Fuel oil"],
  ["tank", "larrabee", "Lake Champlain Fuels", "houghs", "Coal shed", "Fuel oil"],
  ["tank", "houghs", "Coal shed", "leicester", LJ, "Empty"],
  ["tank", "houghs", "Coal shed", "larrabee", "Lake Champlain Fuels", "Empty"],

  // Lumber and machinery on flat cars, to the freight houses.
  ["flat", "leicester", LJ, "whiting", "Freight house", "Lumber"],
  ["flat", "leicester", LJ, "orwell", "Freight house", "Farm machinery"],
  ["flat", "larrabee", PIER, "shoreham", "Freight house", "Lumber"],
  ["flat", "larrabee", PIER, "orwell", "Freight house", "Lumber"],
  ["flat", "whiting", "Freight house", "larrabee", PIER, "Empty"],
  ["flat", "shoreham", "Freight house", "leicester", LJ, "Empty"]
].map(([type, from, shipper, to, receiver, lading]) => ({ type, from, shipper, to, receiver, lading }));
