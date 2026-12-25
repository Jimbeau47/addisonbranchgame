import { CAR_ROSTER, CABOOSES, inkFor } from "@/data/carRoster";

// A westbound starting consist carries 5 to 7 randomly selected freight cars.
export function freightCarCount() {
  return 5 + Math.floor(Math.random() * 3);
}

// Draw distinct cars from the roster, optionally excluding already-used numbers.
export function drawCars(count = freightCarCount(), excludeNumbers = new Set()) {
  const pool = CAR_ROSTER.filter((c) => !excludeNumbers.has(c.number));
  const picked = [];
  while (picked.length < count && pool.length) {
    const idx = Math.floor(Math.random() * pool.length);
    const car = pool.splice(idx, 1).at(0);
    if (car) picked.push(car);
  }
  return picked.map((car) => ({ ...car, ink: inkFor(car.color) }));
}

// Caboose #45 always rides the tail of the starting consist.
export function pickCaboose() {
  const caboose = CABOOSES.find((c) => c.number === "45") || CABOOSES.at(0);
  return { ...caboose, ink: inkFor(caboose.color) };
}
