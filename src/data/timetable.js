import { clockShift } from "@/lib/season";
// Addison Sub-Division time table, as printed: Time Table No. 119, effective
// Sept. 25, 1949. Trains 457 (northward) and 458 (southward) are first-class
// mixed trains running Tuesdays only; miles are measured from Larrabees Point.
// Times are held as minutes after midnight so the printed schedule can be read
// against the running branch clock; formatClock() renders them for the board.
export const BRANCH_TIMETABLE = {
  subdivision: "Addison Sub-Division",
  number: "Time Table No. 119",
  effective: "Effective June 1, 1946",
  mileageFrom: "Miles from Larrabees Point",
  trains: {
    south: { no: "458", direction: "Southward", featured: false },
    north: { no: "457", direction: "Northward", featured: true }
  },
  // Printed north at the top, south at the bottom: 458 reads down, 457 reads up.
  stops: [
    {
      key: "larrabee",
      name: "Larrabees Point",
      miles: 0.0,
      office: null,
      south: { time: 565, mark: "L" },
      north: { time: 565, mark: "A" }
    },
    {
      key: "houghs",
      name: "Houghs Crossing",
      miles: 3.4,
      office: null,
      south: { time: 580, mark: "s" },
      north: { time: 548, mark: "s" }
    },
    {
      key: "orwell",
      name: "Orwell",
      miles: 5.2,
      office: "W",
      south: { time: 590, mark: "s" },
      north: { time: 536, mark: "s" }
    },
    {
      key: "shoreham",
      name: "Shoreham",
      miles: 7.4,
      office: null,
      south: { time: 612, mark: "s" },
      north: { time: 517, mark: "s" }
    },
    {
      key: "whiting",
      name: "Whiting",
      miles: 10.4,
      office: null,
      south: { time: 630, mark: "s" },
      north: { time: 500, mark: "s" }
    },
    {
      key: "leicester",
      name: "Leicester Jct.",
      miles: 13.4,
      office: "J N",
      south: { time: 655, mark: "A" },
      north: { time: 480, mark: "L" }
    }
  ],
  rules: [
    "Southward trains are superior to northward trains of the same class, unless otherwise specified.",
    "No. 457 is superior to No. 458."
  ]
};

// The run opens with the branch clock standing at 8:00 AM, the hour No. 457 is
// called to leave Leicester Jct.
export const OPENING_MINUTES = 8 * 60;

// The time as the crew reads it: thirteen hours on, on a night trip.
export function formatClock(minutes) {
  const total = ((Math.floor(minutes + clockShift()) % 1440) + 1440) % 1440;
  const hour24 = Math.floor(total / 60);
  const minute = total % 60;
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour}:${String(minute).padStart(2, "0")} ${hour24 < 12 ? "AM" : "PM"}`;
}