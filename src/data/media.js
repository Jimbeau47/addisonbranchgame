const IMG = "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/";
const VID = "https://media.base44.com/videos/public/6ac060abe3cb2eea88489ae0/";

export const CAB_PHOTO = IMG + "eef6f5f80_generated_image.png";
export const REAR_PHOTO = IMG + "602547bcc_generated_image.png";
export const TRACKSIDE = {
  depot: IMG + "e58d98651_generated_image.png",
  lake: IMG + "23fee56b8_generated_image.png"
};

// Real track-and-roadbed foreground photography (rails, ties, ballast) composited over the
// live scenery so the train reads as sitting on its right of way in the cab, head-out and
// look-back views.
export const TRACK_ROADBED = {
  forward: IMG + "192ff8591_generated_image.png",
  rear: IMG + "e722cff04_generated_image.png"
};

// Photographic Vermont scenery (track-ahead views, no locomotive in frame) used for the
// cab, look-back and trackside views. Panned/zoomed by SceneryView from the train's milepost.
export const SCENERY = [
  IMG + "0f8ce0fb7_generated_image.png",
  IMG + "4b2eb1a42_generated_image.png",
  IMG + "047cdab76_generated_image.png",
  IMG + "5e181a464_generated_image.png",
  IMG + "2965a42d6_generated_image.png"
];

// Real Rutland Railroad / Addison Branch photographs (Wikimedia Commons, public domain) mixed
// into the scenery pool so the line is populated with authentic scenes between stations.
export const RUTLAND_PHOTOS = [
  "https://upload.wikimedia.org/wikipedia/commons/1/1b/East_Shoreham_Covered_Railroad_Bridge_at_Twilight.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/7/7f/East_Shoreham_Covered_Railroad_Bridge.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/4/4a/Rutland_Railway_bridge_in_Ludlow_-_1910_postcard.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/3/38/Ludlow_station_1911_postcard.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/3/3a/Bellows_Falls_station_postcard_(2).jpg",
  "https://upload.wikimedia.org/wikipedia/commons/f/fb/Chatham_Union_Station_postcard_(3).jpg",
  "https://upload.wikimedia.org/wikipedia/commons/a/ac/Center_Rutland_Falls,_Rutland,_VT.jpg"
];

// Real video footage for each segment of the branch, east (Leicester) to west (Ticonderoga).
export const SEGMENT_VIDEOS = [
  VID + "856471f2c_Segment_1_farmland.mp4",
  VID + "cfbbc835c_Segment_2_covered_bridge.mp4",
  VID + "5d3ee74b2_Segment_3_farmland.mp4",
  VID + "a1dd42070_Segment_4_lake_shore.mp4",
  VID + "d31575d9d_Segment_5_pier.mp4"
];

// The crew's own steam-engine whistle recording, supplied by the crew and held in
// the app's own storage.
export const WHISTLE_SOUND =
  "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/49b9a71d5_whistle.wav";

// Trolley bell (same brass-clapper mechanism as a locomotive bell), from the
// Internet Archive "Red Library: Bells, Horns, Whistles" — CC0 1.0.
export const BELL_SOUND = "https://archive.org/download/Red_Library_Bells_Horns_Whistles/R04-39-Trolley%20Bell.mp3";

// The crew's own coupling sound, and the comic impact sticker shown with it when
// a drawbar closes or a cut is made.
export const COUPLING_SOUND =
  "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/e94f40b68_coupling.mp3";
export const COUPLING_FLASH = IMG + "cd924683c_generated_image.png";

// The crew's own recording, run on a loop while the engine is working a station
// on the track diagram.
export const STATION_MOVING_SOUND =
  "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/7f7660607_NewRecording19-1.wav";

// Front-window opening in the (square) cab photo, traced around the boiler and stack.
export const CAB_WINDOW_CLIP =
  "polygon(36.1% 14%, 74.4% 14%, 72.9% 51.3%, 46.1% 51.3%, 45.9% 43.9%, 44.9% 39.1%, 43% 36.3%, 40% 34.2%, 39.5% 27.8%, 38.7% 22.8%, 36.1% 22.8%)";
export const CAB_WINDOW_BOX = { left: "36.1%", top: "14%", width: "38.3%", height: "37.3%" };