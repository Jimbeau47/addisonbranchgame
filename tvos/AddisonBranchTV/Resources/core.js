var AB = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// src/data/topdown.js
	var IMG$2 = "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/";
	var TOPDOWN = {
		loco: {
			url: IMG$2 + "5f2d465b8_generated_image.png",
			ft: 60
		},
		combine: {
			url: IMG$2 + "478d6df28_generated_image.png",
			ft: 68
		},
		milk: {
			url: IMG$2 + "73834eba5_generated_image.png",
			ft: 44
		},
		boxcar: {
			url: IMG$2 + "0a061ddf8_generated_image.png",
			ft: 44
		},
		tank: {
			url: IMG$2 + "18e9d042a_generated_image.png",
			ft: 38
		},
		hopper: { ft: 36 },
		gondola: { ft: 44 },
		flat: { ft: 44 },
		crane: { ft: 44 },
		baggage: { ft: 68 },
		coach: { ft: 70 },
		pullman: { ft: 82 },
		observation: { ft: 82 },
		caboose: {
			url: IMG$2 + "a2cbbe4de_generated_image.png",
			ft: 36
		}
	};
	// src/data/historicalMaps.js
	var HISTORICAL_MAPS = [{
		name: "Brandon, VT 1904",
		url: "https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/VT/VT_Brandon_337857_1904_62500_geo.tif",
		lon0: -73.125,
		lat0: 0,
		neatline: [[43.75, -73.25], [44, -73]],
		pixelWindow: [
			560,
			306,
			4365,
			5556
		]
	}, {
		name: "Ticonderoga, NY 1902",
		url: "https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/NY/NY_Ticonderoga_144329_1902_62500_geo.tif",
		lon0: -73.375,
		lat0: 43.75,
		neatline: [[43.75, -73.5], [44, -73.25]],
		pixelWindow: [
			582,
			333,
			4387,
			5583
		]
	}];
	// src/data/historicalRouteTrace.js
	var HISTORICAL_ROUTE_TRACE = [{
		quad: 0,
		points: [
			[
				1506,
				2989.2,
				"leicester"
			],
			[1495.5, 2982.9],
			[1487.2, 2978.1],
			[1467.9, 2968.6],
			[1443.8, 2960.2],
			[1430.1, 2959],
			[1424, 2959],
			[1418, 2960],
			[1406.3, 2960.7],
			[1376.4, 2963.9],
			[1370.8, 2964.9],
			[1338.9, 2968],
			[1324, 2970.5],
			[1293.8, 2973.9],
			[1247, 2980.6],
			[1209.3, 2984.9],
			[1181.9, 2989.5],
			[1171.4, 2994.8],
			[1166.6, 2998],
			[1145.2, 3009.8],
			[1135.8, 3016.3],
			[1097.2, 3039.1],
			[1034.6, 3083.7],
			[1007.8, 3101.8],
			[1000.3, 3104.8],
			[994.4, 3106.4],
			[979.1, 3108.6],
			[968, 3108.9],
			[949.5, 3107.1],
			[940, 3105],
			[935.1, 3102.6],
			[930.4, 3099.4],
			[926.3, 3096],
			[921.7, 3090.2],
			[916.2, 3085.1],
			[888.7, 3056.6],
			[865.7, 3030.9],
			[858.2, 3024.2],
			[853.2, 3020.6],
			[839.8, 3013],
			[802.8, 2993.9],
			[
				736.5,
				2962.1,
				"whiting"
			],
			[730, 2958.3],
			[724.8, 2956.2],
			[717.1, 2952.2],
			[705.8, 2943.3],
			[697.3, 2934.9],
			[690.3, 2926.4],
			[686.5, 2920.4],
			[684.8, 2917.4],
			[679.5, 2903.5],
			[671.3, 2865.7],
			[667.6, 2854.5],
			[662.2, 2845.1],
			[653.1, 2832.6],
			[643.7, 2823.9],
			[635, 2820],
			[627.9, 2818],
			[611.4, 2815.4],
			[587.1, 2816.2],
			[560.3, 2819],
			[515.4, 2824.5],
			[500.4, 2827.1],
			[484.9, 2828.4],
			[473.6, 2830.4],
			[460.3, 2831.6],
			[441.2, 2834.4],
			[417.1, 2841.5],
			[400.3, 2849.3],
			[389.4, 2856.1],
			[376.4, 2867.3],
			[368, 2875.4],
			[358.5, 2885.4],
			[342.1, 2904.8],
			[336.5, 2910.3],
			[330.8, 2915.1],
			[324.3, 2918.6],
			[315.2, 2922.1],
			[304.2, 2925.2],
			[287.5, 2929.3],
			[278.1, 2930.9],
			[252.2, 2937.8],
			[205.2, 2953.1],
			[186.9, 2956.5],
			[164.7, 2958.2],
			[155.6, 2958.3],
			[135.2, 2956.3],
			[122.1, 2952.6],
			[100.2, 2942.6],
			[83.1, 2932.9],
			[69.1, 2927.7],
			[56.1, 2924.4],
			[39.2, 2922],
			[16.7, 2920],
			[0, 2919.5]
		]
	}, {
		quad: 1,
		points: [
			[3805, 2919.5],
			[3797.3, 2924],
			[
				3773.9,
				2936.9,
				"bridge"
			],
			[3768.8, 2940],
			[3759.6, 2943.9],
			[
				3745.6,
				2951.3,
				"shoreham"
			],
			[3714, 2968.3],
			[3704.3, 2973.8],
			[3691.8, 2982],
			[3685, 2985.2],
			[3673.7, 2991.7],
			[3645.7, 3004.5],
			[3621.5, 3012.3],
			[3592, 3019.9],
			[3565.5, 3027.4],
			[3552.1, 3030.4],
			[3541.7, 3033.5],
			[3530.4, 3038.9],
			[3516.2, 3048.8],
			[3509.7, 3054.5],
			[3497.1, 3067.2],
			[3475.8, 3092.4],
			[3470, 3098],
			[3463.7, 3105.7],
			[3443.9, 3126.9],
			[3406.9, 3169.1],
			[3401.1, 3174.6],
			[3392.2, 3185.3],
			[3361.9, 3219.5],
			[3357.4, 3225.9],
			[3353, 3234.4],
			[3351.1, 3239.7],
			[3346.8, 3247.7],
			[3342.7, 3258.9],
			[3335.6, 3273.3],
			[3325.6, 3296.3],
			[3313.8, 3321.6],
			[3304.6, 3335.9],
			[3299.6, 3342],
			[3296.6, 3344.7],
			[3277.3, 3357.8],
			[3270.9, 3359.4],
			[3265.8, 3361.7],
			[3254.8, 3364.7],
			[3247.9, 3368.2],
			[
				3237,
				3372,
				"orwell"
			],
			[3222.1, 3377.7],
			[3173.7, 3392.6],
			[3157.3, 3399.4],
			[3153.1, 3402.6],
			[3143.1, 3412.8],
			[3128.4, 3436],
			[3123.3, 3442.3],
			[3116.2, 3446.8],
			[3107.4, 3450.1],
			[3094.6, 3452.5],
			[3087.1, 3453.2],
			[3077.9, 3453.5],
			[3060.1, 3453],
			[3046.7, 3451.5],
			[3021.7, 3447.5],
			[3015.9, 3447.1],
			[2990.9, 3443.1],
			[2979, 3442.5],
			[2969, 3443.1],
			[2963.1, 3444.1],
			[2946.3, 3448.5],
			[2939.4, 3451.1],
			[2924.6, 3458.2],
			[2900, 3473.3],
			[2884.6, 3484.4],
			[2878.9, 3489.4],
			[2860.7, 3507.9],
			[2837.9, 3535.7],
			[2828.9, 3548.3],
			[2816.5, 3570],
			[2808.4, 3586.1],
			[2799.5, 3599.3],
			[2789.4, 3608.4],
			[2781.6, 3614.3],
			[2775.3, 3618.8],
			[2767.5, 3622.9],
			[2764.1, 3624.1],
			[2755.4, 3625.7],
			[2750, 3625.9],
			[2741, 3625],
			[2728.5, 3622.3],
			[2716.6, 3617.5],
			[2704.9, 3611.8],
			[2694.6, 3604.6],
			[2683.4, 3592.5],
			[2670, 3573.3],
			[2659.6, 3555.7],
			[2655.2, 3547.3],
			[2642.6, 3517],
			[2632.7, 3488.4],
			[2629.5, 3477.2],
			[2625.1, 3460.3],
			[2621.5, 3438.1],
			[2619.2, 3430.5],
			[2608.9, 3411.8],
			[2592.1, 3383.7],
			[2588, 3375.1],
			[2584.8, 3370.3],
			[2555.2, 3318.8],
			[2550.9, 3312.8],
			[2546.1, 3307.5],
			[2534.3, 3300.1],
			[2502, 3285],
			[2459.5, 3268.7],
			[2441.6, 3260.9],
			[2398.7, 3243.3],
			[2390, 3238.8],
			[2355.5, 3225.1],
			[2294.8, 3195.6],
			[2277.1, 3187.9],
			[2271.7, 3185.8],
			[2266.2, 3184.4],
			[2255.1, 3183.4],
			[2235.1, 3185.4],
			[2198.8, 3190.5],
			[2181.4, 3191],
			[2166.2, 3188.7],
			[2156.8, 3186.8],
			[2144, 3182.8],
			[2136.9, 3180.1],
			[2113.4, 3169.4],
			[2100.5, 3165.5],
			[2090.9, 3163.9],
			[2081.2, 3163.7],
			[2077.2, 3164.1],
			[2065.6, 3166.9],
			[2060.2, 3167.4],
			[2039.2, 3174.9],
			[2018.9, 3180.2],
			[1994.5, 3183.7],
			[
				1942.2,
				3188.5,
				"larrabee"
			],
			[1910, 3191],
			[1898.9, 3193.6],
			[1893.3, 3193.2],
			[1886, 3194],
			[1878.8, 3193.9],
			[1818.9, 3199.4],
			[1802.2, 3198.6],
			[1796.8, 3197.4],
			[1789.6, 3195.1],
			[1781.1, 3190.9],
			[1766.2, 3181.9],
			[1752.6, 3171],
			[1730.3, 3154.7],
			[1723.7, 3148.2],
			[1720.9, 3143.2],
			[1712.4, 3136.9],
			[1697.7, 3120],
			[1691.6, 3111.9],
			[
				1683.4,
				3111.6,
				"ticonderoga"
			]
		]
	}].flatMap(({ quad, points }) => points.map(([x, y, landmark]) => ({
		quad,
		x,
		y,
		landmark
	})));
	var ROUTE_LANDMARKS = [
		{
			id: "leicester",
			key: "leicester",
			name: "Leicester Junction Station",
			mp: 0
		},
		{
			id: "whiting",
			key: "whiting",
			name: "Whiting Station",
			mp: 2.9682
		},
		{
			id: "bridge",
			key: null,
			name: "East Shoreham Covered Railroad Bridge",
			mp: 6.0082
		},
		{
			id: "shoreham",
			key: "shoreham",
			name: "Shoreham Station",
			mp: 5.83
		},
		{
			id: "orwell",
			key: "orwell",
			name: "Orwell Station",
			mp: 8.13
		},
		{
			id: "houghs",
			key: "houghs",
			name: "Hough's Crossing Station",
			mp: 10.1
		},
		{
			id: "larrabee",
			key: "larrabee",
			name: "Larrabee's Point Station & Crossing",
			mp: 13.33
		},
		{
			id: "ticonderoga",
			key: "ticonderoga",
			name: "Ticonderoga Station"
		}
	];
	// src/lib/datum.js
	var DEG = Math.PI / 180;
	var A_S = 6378206.4;
	var F_S = 1 / 294.9786982;
	var DY = 160;
	var DZ = 176;
	var E2 = 2 * F_S - F_S * F_S;
	function nad27ToWgs84(lat, lng) {
		const ph = lat * DEG, la = lng * DEG;
		const sP = Math.sin(ph), cP = Math.cos(ph), sL = Math.sin(la), cL = Math.cos(la);
		const M = A_S * .9932313420023904 / Math.pow(1 - E2 * sP * sP, 1.5);
		const N = A_S / Math.sqrt(1 - E2 * sP * sP);
		const dPhi = (-8 * sP * cL - DY * sP * sL + DZ * cP + -237.91683236479966 * Math.sin(2 * ph)) / M;
		const dLam = (-8 * sL + DY * cL) / (N * cP);
		return [+(lat + dPhi / DEG).toFixed(6), +(lng + dLam / DEG).toFixed(6)];
	}
	// src/lib/historicalMapCoordinates.js
	var RAD = Math.PI / 180;
	var mercatorY = (lat) => Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2));
	var latitude = (y) => (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / RAD;
	function historicalMapBounds(quad) {
		return quad.neatline.map(([lat, lng]) => nad27ToWgs84(lat, lng));
	}
	function historicalMapPixelToLatLng(quad, x, y) {
		const [[south, west], [north, east]] = historicalMapBounds(quad);
		const [left, top, right, bottom] = quad.pixelWindow;
		const width = right - left;
		const height = bottom - top;
		const northY = mercatorY(north);
		return {
			lat: latitude(northY + (mercatorY(south) - northY) * y / height),
			lng: west + (east - west) * x / width
		};
	}
	// src/lib/polyline.js
	function smoothChaikin(points, iterations = 2) {
		let pts = points.map((p) => [...p]);
		for (let it = 0; it < iterations; it++) {
			const next = [pts[0]];
			for (let i = 0; i < pts.length - 1; i++) {
				const a = pts[i], b = pts[i + 1];
				next.push([.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]]);
				next.push([.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]]);
			}
			next.push(pts[pts.length - 1]);
			pts = next;
		}
		return pts;
	}
	// src/data/connectingRailroads.js
	var PIXEL_LINES = [
		{
			name: "Rutland Railroad",
			quad: 0,
			smooth: 0,
			points: [
				[1344.2, 2456],
				[1344.1, 2461.9],
				[1346.1, 2479.3],
				[1350.4, 2533.7],
				[1353.6, 2561.3],
				[1355.4, 2569.6],
				[1359.3, 2583],
				[1374.1, 2620.2],
				[1376.1, 2627.7],
				[1378, 2631.2],
				[1382.8, 2643.9],
				[1387.5, 2658.7],
				[1400.7, 2695.6],
				[1404.6, 2708.8],
				[1408.8, 2717.7],
				[1424.1, 2760.5],
				[1435.4, 2789.7],
				[1444.4, 2816],
				[1454.5, 2841],
				[1465.7, 2874.3],
				[1467.5, 2877.9],
				[1470.7, 2887.2],
				[1472.9, 2894.8],
				[1479.6, 2912.6],
				[1482.1, 2922.1],
				[1486.8, 2934.8],
				[1488.9, 2942.4],
				[1504.2, 2983.2],
				[1505.8, 2988.8],
				[1506, 2989.2],
				[1509, 2995.8],
				[1515.1, 3012.3],
				[1518.4, 3019.4],
				[1525.5, 3041.4],
				[1527.8, 3046.7],
				[1529.7, 3054.1],
				[1536.6, 3072],
				[1547.6, 3105.3],
				[1554.3, 3121.8],
				[1560.7, 3140.5],
				[1564.7, 3149.6],
				[1569.4, 3164.7],
				[1575.7, 3181.1],
				[1590.3, 3223.4],
				[1596.1, 3238],
				[1602.3, 3257],
				[1608.1, 3271.8],
				[1609.6, 3277.6],
				[1620.8, 3307.4],
				[1628, 3330],
				[1633.3, 3342.8],
				[1642.9, 3368.7],
				[1646.1, 3380],
				[1653.2, 3400.3],
				[1655.6, 3405.7],
				[1657.8, 3413.2],
				[1660.2, 3418.6],
				[1680.5, 3474.3],
				[1686, 3487]
			]
		},
		{
			name: "Delaware & Hudson Railroad",
			quad: 1,
			smooth: 0,
			points: [
				[1630.7, 2609.4],
				[1627.6, 2623],
				[1620.9, 2645.8],
				[1618.2, 2657.3],
				[1617.6, 2663.1],
				[1616.3, 2668.9],
				[1615.5, 2684.3],
				[1615.8, 2696.1],
				[1616.4, 2704.1],
				[1617.8, 2709.9],
				[1620, 2744.5],
				[1621.1, 2749.9],
				[1620.9, 2767.3],
				[1616.3, 2794.4],
				[1614, 2803.9],
				[1612.7, 2815.4],
				[1603, 2864.7],
				[1600.7, 2882.2],
				[1598.1, 2893.6],
				[1597, 2902],
				[1595.5, 2907.4],
				[1592.4, 2936.7],
				[1594.3, 2950.2],
				[1598.9, 2961.3],
				[1614.8, 2988],
				[1635.9, 3021.8],
				[1647.1, 3042.2],
				[1665.2, 3071.8],
				[1674.9, 3086.6],
				[1679.5, 3095.2],
				[1681.6, 3100.7],
				[1683.4, 3111.6],
				[1684.1, 3116.2],
				[1684.6, 3133.3],
				[1681.3, 3158.3],
				[1675.1, 3176.3],
				[1670.2, 3187.7],
				[1655.9, 3209.8],
				[1634.3, 3235.7],
				[1601.5, 3271.4],
				[1586.3, 3289.4],
				[1573.5, 3301.8],
				[1567.4, 3309.5],
				[1533.8, 3348],
				[1530.4, 3352.5],
				[1520.9, 3362.9],
				[1513.9, 3372.4],
				[1508.1, 3382.5]
			]
		},
		{
			name: "Leicester north connection",
			quad: 0,
			smooth: 2,
			points: [
				[1435.2, 2959.4],
				[1437.7, 2959],
				[1448.4, 2943.6],
				[1463.9, 2915],
				[1474.4, 2898.8]
			]
		},
		{
			name: "Addison Junction south connection",
			quad: 1,
			smooth: 2,
			points: [
				[1681.5, 3157.1],
				[1685.5, 3154.3],
				[1690.6, 3149.4],
				[1692, 3148.6],
				[1698.3, 3146.3],
				[1705.1, 3145.6],
				[1710.1, 3146.5],
				[1727.6, 3151.6],
				[1735.8, 3158.7]
			]
		}
	];
	var toLatLng = (quad, points) => points.map(([x, y]) => {
		const { lat, lng } = historicalMapPixelToLatLng(HISTORICAL_MAPS[quad], x, y);
		return [lat, lng];
	});
	var CONNECTING_RAILROADS = PIXEL_LINES.map(({ name, quad, smooth, points }) => ({
		name,
		positions: toLatLng(quad, smooth ? smoothChaikin(points, smooth) : points)
	}));
	// src/data/routeCoords.js
	var R = 3958.8;
	var toRad = (degrees) => degrees * Math.PI / 180;
	var haversine = (a, b) => {
		const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
		const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
		return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
	};
	var MP0_SHIFT = 360 / 5280;
	var APPROACH_LIMIT = .2;
	var distance = MP0_SHIFT;
	var ROUTE_POINTS = HISTORICAL_ROUTE_TRACE.map((pixel, index) => {
		const point = historicalMapPixelToLatLng(HISTORICAL_MAPS[pixel.quad], pixel.x, pixel.y);
		if (index > 0) {
			const previousPixel = HISTORICAL_ROUTE_TRACE[index - 1];
			const previous = historicalMapPixelToLatLng(HISTORICAL_MAPS[previousPixel.quad], previousPixel.x, previousPixel.y);
			distance += haversine(previous, point);
		}
		return {
			...point,
			mp: distance,
			landmark: pixel.landmark
		};
	});
	var BRANCH_END_MP = ROUTE_POINTS[ROUTE_POINTS.length - 1].mp;
	function buildApproach(line, anchor, direction) {
		const anchorIdx = line.points.findIndex((p) => p[0] === anchor[0] && p[1] === anchor[1]);
		if (anchorIdx < 0) return [];
		const latlng = (direction < 0 ? line.points.slice(0, anchorIdx + 1) : line.points.slice(anchorIdx)).map(([x, y]) => historicalMapPixelToLatLng(HISTORICAL_MAPS[line.quad], x, y));
		let cum = 0;
		return latlng.map((p, i) => {
			if (i > 0) cum += haversine(latlng[i - 1], p);
			return {
				...p,
				cum
			};
		}).map((p) => ({
			lat: p.lat,
			lng: p.lng,
			mp: direction < 0 ? p.cum : BRANCH_END_MP + p.cum
		}));
	}
	function buildSouthApproach(anchor, limitMi) {
		const idx = RUTLAND.points.findIndex((p) => p[0] === anchor[0] && p[1] === anchor[1]);
		if (idx < 0) return [];
		const line = RUTLAND.points.slice(idx).map(([x, y]) => historicalMapPixelToLatLng(HISTORICAL_MAPS[RUTLAND.quad], x, y));
		const points = [{
			...line[0],
			cum: 0
		}];
		let cum = 0;
		for (let i = 1; i < line.length; i++) {
			const step = haversine(line[i - 1], line[i]);
			if (cum + step >= limitMi) {
				const t = (limitMi - cum) / step;
				points.push({
					lat: line[i - 1].lat + (line[i].lat - line[i - 1].lat) * t,
					lng: line[i - 1].lng + (line[i].lng - line[i - 1].lng) * t,
					cum: limitMi
				});
				break;
			}
			cum += step;
			points.push({
				...line[i],
				cum
			});
		}
		return points.map((p) => ({
			lat: p.lat,
			lng: p.lng,
			mp: MP0_SHIFT - p.cum
		})).reverse();
	}
	var RUTLAND = PIXEL_LINES.find((l) => l.name === "Rutland Railroad");
	var DH = PIXEL_LINES.find((l) => l.name === "Delaware & Hudson Railroad");
	var LEICESTER_PIXEL = HISTORICAL_ROUTE_TRACE[0];
	var TICONDEROGA_PIXEL = HISTORICAL_ROUTE_TRACE[HISTORICAL_ROUTE_TRACE.length - 1];
	var SOUTH_APPROACH = buildSouthApproach([LEICESTER_PIXEL.x, LEICESTER_PIXEL.y], .2681818181818182);
	var WEST_APPROACH = buildApproach(DH, [TICONDEROGA_PIXEL.x, TICONDEROGA_PIXEL.y], 1);
	var TRACK_MIN_MP = SOUTH_APPROACH.length ? SOUTH_APPROACH[0].mp : MP0_SHIFT;
	var TRACK_MAX_MP = WEST_APPROACH.length ? Math.min(WEST_APPROACH[WEST_APPROACH.length - 1].mp, BRANCH_END_MP + APPROACH_LIMIT) : BRANCH_END_MP;
	var TRACK_POINTS = [
		...SOUTH_APPROACH,
		...ROUTE_POINTS,
		...WEST_APPROACH
	];
	var POI_ANCHORS = ROUTE_LANDMARKS.map(({ id, mp: overrideMp, ...definition }) => {
		const point = overrideMp != null ? positionAtMp(overrideMp) : ROUTE_POINTS.find((p) => p.landmark === id);
		return {
			...definition,
			lat: point.lat,
			lng: point.lng,
			mp: overrideMp != null ? overrideMp : point.mp
		};
	});
	var STATION_COORDS = Object.fromEntries(POI_ANCHORS.filter((point) => point.key).map(({ key, lat, lng, mp }) => [key, {
		lat,
		lng,
		mp
	}]));
	function positionAtMp(mp) {
		return interpolateTrack(mp);
	}
	function interpolateTrack(mp) {
		const first = TRACK_POINTS[0], last = TRACK_POINTS[TRACK_POINTS.length - 1];
		if (mp <= first.mp) return {
			lat: first.lat,
			lng: first.lng
		};
		if (mp >= last.mp) return {
			lat: last.lat,
			lng: last.lng
		};
		let low = 1, high = TRACK_POINTS.length - 1;
		while (low < high) {
			const middle = Math.floor((low + high) / 2);
			if (TRACK_POINTS[middle].mp < mp) low = middle + 1;
			else high = middle;
		}
		const a = TRACK_POINTS[low - 1], b = TRACK_POINTS[low];
		const t = (mp - a.mp) / (b.mp - a.mp);
		return {
			lat: a.lat + (b.lat - a.lat) * t,
			lng: a.lng + (b.lng - a.lng) * t
		};
	}
	function trackPointAt(mp) {
		if (mp >= TRACK_MIN_MP && mp <= TRACK_MAX_MP) return interpolateTrack(mp);
		const span = .01;
		const [edge, inner, over] = mp < TRACK_MIN_MP ? [
			TRACK_MIN_MP,
			TRACK_MIN_MP + span,
			TRACK_MIN_MP - mp
		] : [
			TRACK_MAX_MP,
			TRACK_MAX_MP - span,
			mp - TRACK_MAX_MP
		];
		const a = interpolateTrack(edge), b = interpolateTrack(inner);
		return {
			lat: a.lat + (a.lat - b.lat) * over / span,
			lng: a.lng + (a.lng - b.lng) * over / span
		};
	}
	// src/data/carRoster.js
	var CAR_ROSTER = [
		{
			number: "8016",
			road: "Rutland",
			type: "boxcar",
			color: "#87382a"
		},
		{
			number: "8065",
			road: "Rutland",
			type: "boxcar",
			color: "#8b3d2a"
		},
		{
			number: "8073",
			road: "Rutland",
			type: "boxcar",
			color: "#8e3b2a"
		},
		{
			number: "8086",
			road: "Rutland",
			type: "boxcar",
			color: "#9d3d2a"
		},
		{
			number: "8138",
			road: "Rutland",
			type: "boxcar",
			color: "#8a3a2c"
		},
		{
			number: "8201",
			road: "Rutland",
			type: "boxcar",
			color: "#8c4b37"
		},
		{
			number: "209175",
			road: "Canadian Pacific",
			type: "boxcar",
			color: "#823434",
			braced: true
		},
		{
			number: "10738",
			road: "Nickel Plate Road",
			type: "boxcar",
			color: "#5d4036"
		},
		{
			number: "23758",
			road: "Delaware & Hudson",
			type: "boxcar",
			color: "#874039"
		},
		{
			number: "43528",
			road: "Delaware, Lackawanna & Western",
			type: "boxcar",
			color: "#6f3a34"
		},
		{
			number: "380",
			road: "Whiting Milk Co.",
			type: "milk",
			color: "#4a5a42",
			title: "MILK REFRIGERATOR"
		},
		{
			number: "990",
			road: "Sheffield Farms",
			type: "milk",
			color: "#435a3e",
			label: "Milk tank car",
			title: "MILK TANK CAR"
		},
		{
			number: "27487",
			road: "Delaware & Hudson",
			type: "hopper",
			color: "#5c3c3a"
		},
		{
			number: "880",
			road: "Rutland",
			type: "gondola",
			color: "#4e634d"
		},
		{
			number: "2764",
			road: "Rutland",
			type: "flat",
			color: "#4e4a42"
		}
	];
	var CABOOSES = [
		{
			number: "45",
			road: "Rutland",
			color: "#c9573d"
		},
		{
			number: "28",
			road: "Rutland",
			color: "#a8402f"
		},
		{
			number: "X116",
			road: "Rutland",
			color: "#a8a9a9",
			work: true
		}
	];
	function inkFor(hex) {
		const n = parseInt(hex.slice(1), 16);
		const r = n >> 16 & 255;
		const g = n >> 8 & 255;
		const b = n & 255;
		return .299 * r + .587 * g + .114 * b > 150 ? "#101010" : "#ffffff";
	}
	// src/data/freightCars.js
	function freightCarCount() {
		return 5 + Math.floor(Math.random() * 3);
	}
	function drawCars(count = freightCarCount(), excludeNumbers = /* @__PURE__ */ new Set()) {
		const pool = CAR_ROSTER.filter((c) => !excludeNumbers.has(c.number));
		const picked = [];
		while (picked.length < count && pool.length) {
			const idx = Math.floor(Math.random() * pool.length);
			const car = pool.splice(idx, 1).at(0);
			if (car) picked.push(car);
		}
		return picked.map((car) => ({
			...car,
			ink: inkFor(car.color)
		}));
	}
	var drawOne = (list) => list[Math.floor(Math.random() * list.length)];
	function pickCaboose() {
		const caboose = drawOne(CABOOSES.filter((c) => !c.work));
		return {
			...caboose,
			ink: inkFor(caboose.color)
		};
	}
	// src/data/traffic.js
	var LJ = "Leicester Junction interchange";
	var END_OF_LINE = "End of the line";
	var TRAFFIC = [
		[
			"milk",
			"whiting",
			"Whiting Creamery",
			"leicester",
			LJ,
			"Milk"
		],
		[
			"milk",
			"shoreham",
			"Shoreham creamery",
			"leicester",
			LJ,
			"Milk"
		],
		[
			"milk",
			"orwell",
			"Orwell creamery",
			"leicester",
			LJ,
			"Milk"
		],
		[
			"milk",
			"houghs",
			"Huff's Crossing Creamery",
			"leicester",
			LJ,
			"Milk"
		],
		[
			"milk",
			"larrabee",
			"Lakeshore creamery",
			"leicester",
			LJ,
			"Milk"
		],
		[
			"milk",
			"leicester",
			LJ,
			"whiting",
			"Whiting Creamery",
			"Empty"
		],
		[
			"milk",
			"leicester",
			LJ,
			"shoreham",
			"Shoreham creamery",
			"Empty"
		],
		[
			"milk",
			"leicester",
			LJ,
			"orwell",
			"Orwell creamery",
			"Empty"
		],
		[
			"milk",
			"leicester",
			LJ,
			"houghs",
			"Huff's Crossing Creamery",
			"Empty"
		],
		[
			"milk",
			"leicester",
			LJ,
			"larrabee",
			"Lakeshore creamery",
			"Empty"
		],
		[
			"boxcar",
			"leicester",
			LJ,
			"whiting",
			"Crosby Feed",
			"Feed"
		],
		[
			"boxcar",
			"leicester",
			LJ,
			"orwell",
			"Orwell Feed",
			"Feed"
		],
		[
			"boxcar",
			"leicester",
			LJ,
			"whiting",
			"Freight house",
			"Mdse."
		],
		[
			"boxcar",
			"leicester",
			LJ,
			"shoreham",
			"Freight house",
			"Mdse."
		],
		[
			"boxcar",
			"leicester",
			LJ,
			"orwell",
			"Freight house",
			"Mdse."
		],
		[
			"boxcar",
			"larrabee",
			"Lakeshore creamery",
			"leicester",
			LJ,
			"Butter"
		],
		[
			"boxcar",
			"houghs",
			"Huff's Crossing Creamery",
			"leicester",
			LJ,
			"Butter"
		],
		[
			"boxcar",
			"orwell",
			"Orwell creamery",
			"leicester",
			LJ,
			"Butter"
		],
		[
			"boxcar",
			"shoreham",
			"Shoreham creamery",
			"leicester",
			LJ,
			"Butter"
		],
		[
			"boxcar",
			"whiting",
			"Whiting Creamery",
			"leicester",
			LJ,
			"Butter"
		],
		[
			"boxcar",
			"whiting",
			"Freight house",
			"leicester",
			LJ,
			"Empty"
		],
		[
			"boxcar",
			"orwell",
			"Freight house",
			"leicester",
			LJ,
			"Empty"
		],
		[
			"boxcar",
			"whiting",
			"Crosby Feed",
			"leicester",
			LJ,
			"Empty"
		],
		[
			"boxcar",
			"shoreham",
			"Freight house",
			"leicester",
			LJ,
			"Empty"
		],
		[
			"hopper",
			"leicester",
			LJ,
			"houghs",
			"Coal shed",
			"Coal"
		],
		[
			"hopper",
			"leicester",
			LJ,
			"larrabee",
			"Lake Champlain Fuels",
			"Coal"
		],
		[
			"hopper",
			"houghs",
			"Coal shed",
			"leicester",
			LJ,
			"Empty"
		],
		[
			"gondola",
			"leicester",
			LJ,
			"houghs",
			"Coal shed",
			"Coal"
		],
		[
			"gondola",
			"leicester",
			LJ,
			"larrabee",
			"Lake Champlain Fuels",
			"Coal"
		],
		[
			"hopper",
			"larrabee",
			"Lake Champlain Fuels",
			"leicester",
			"Coal shed",
			"Coal"
		],
		[
			"hopper",
			"larrabee",
			"Lake Champlain Fuels",
			"houghs",
			"Coal shed",
			"Coal"
		],
		[
			"gondola",
			"larrabee",
			"Lake Champlain Fuels",
			"leicester",
			"Coal shed",
			"Coal"
		],
		[
			"gondola",
			"larrabee",
			"Lake Champlain Fuels",
			"houghs",
			"Coal shed",
			"Coal"
		],
		[
			"hopper",
			"houghs",
			"Coal shed",
			"larrabee",
			"Lake Champlain Fuels",
			"Empty"
		],
		[
			"gondola",
			"houghs",
			"Coal shed",
			"leicester",
			LJ,
			"Empty"
		],
		[
			"gondola",
			"houghs",
			"Coal shed",
			"larrabee",
			"Lake Champlain Fuels",
			"Empty"
		],
		[
			"gondola",
			"orwell",
			"Freight house",
			"leicester",
			LJ,
			"Scrap"
		],
		[
			"gondola",
			"whiting",
			"Freight house",
			"leicester",
			LJ,
			"Scrap"
		],
		[
			"boxcar",
			"leicester",
			LJ,
			"larrabee",
			"Lake Champlain Fuels",
			"Oil in drums"
		],
		[
			"boxcar",
			"larrabee",
			"Lake Champlain Fuels",
			"leicester",
			LJ,
			"Empty drums"
		],
		[
			"flat",
			"leicester",
			LJ,
			"whiting",
			"Freight house",
			"Lumber"
		],
		[
			"flat",
			"leicester",
			LJ,
			"orwell",
			"Freight house",
			"Farm machinery"
		],
		[
			"flat",
			"leicester",
			LJ,
			"shoreham",
			"Freight house",
			"Lumber"
		],
		[
			"flat",
			"leicester",
			LJ,
			"orwell",
			"Freight house",
			"Lumber"
		],
		[
			"flat",
			"whiting",
			"Freight house",
			"leicester",
			LJ,
			"Empty"
		],
		[
			"flat",
			"shoreham",
			"Freight house",
			"leicester",
			LJ,
			"Empty"
		],
		[
			"boxcar",
			"whiting",
			"Crosby Feed",
			"shoreham",
			"Shoreham creamery",
			"Empty"
		],
		[
			"boxcar",
			"whiting",
			"Crosby Feed",
			"orwell",
			"Orwell creamery",
			"Empty"
		],
		[
			"boxcar",
			"whiting",
			"Freight house",
			"orwell",
			"Orwell creamery",
			"Empty"
		],
		[
			"boxcar",
			"whiting",
			"Freight house",
			"houghs",
			"Huff's Crossing Creamery",
			"Empty"
		],
		[
			"boxcar",
			"shoreham",
			"Freight house",
			"orwell",
			"Orwell creamery",
			"Empty"
		],
		[
			"boxcar",
			"shoreham",
			"Freight house",
			"larrabee",
			"Lakeshore creamery",
			"Empty"
		],
		[
			"boxcar",
			"orwell",
			"Orwell Feed",
			"houghs",
			"Huff's Crossing Creamery",
			"Empty"
		],
		[
			"boxcar",
			"orwell",
			"Freight house",
			"larrabee",
			"Lakeshore creamery",
			"Empty"
		],
		[
			"boxcar",
			"larrabee",
			"Lake Champlain Fuels",
			"houghs",
			"Huff's Crossing Creamery",
			"Empty"
		],
		[
			"boxcar",
			"larrabee",
			"Lake Champlain Fuels",
			"orwell",
			"Orwell creamery",
			"Empty"
		],
		[
			"boxcar",
			"orwell",
			"Orwell Feed",
			"shoreham",
			"Shoreham creamery",
			"Empty"
		],
		[
			"boxcar",
			"orwell",
			"Freight house",
			"whiting",
			"Whiting Creamery",
			"Empty"
		],
		[
			"boxcar",
			"shoreham",
			"Freight house",
			"whiting",
			"Whiting Creamery",
			"Empty"
		],
		[
			"gondola",
			"larrabee",
			"Lake Champlain Fuels",
			"whiting",
			"Freight house",
			"Empty"
		],
		[
			"gondola",
			"houghs",
			"Coal shed",
			"orwell",
			"Freight house",
			"Empty"
		],
		[
			"gondola",
			"houghs",
			"Coal shed",
			"whiting",
			"Freight house",
			"Empty"
		],
		[
			"boxcar",
			"whiting",
			"Crosby Feed",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"boxcar",
			"whiting",
			"Freight house",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"boxcar",
			"shoreham",
			"Freight house",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"boxcar",
			"orwell",
			"Orwell Feed",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"boxcar",
			"orwell",
			"Freight house",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"flat",
			"whiting",
			"Freight house",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"flat",
			"shoreham",
			"Freight house",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"flat",
			"orwell",
			"Freight house",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"hopper",
			"houghs",
			"Coal shed",
			"larrabee",
			END_OF_LINE,
			"Empty"
		],
		[
			"gondola",
			"houghs",
			"Coal shed",
			"larrabee",
			END_OF_LINE,
			"Empty"
		]
	].map(([type, from, shipper, to, receiver, lading]) => ({
		type,
		from,
		shipper,
		to,
		receiver,
		lading
	}));
	// src/data/branch.js
	var IMG$1 = "https://base44.com";
	var STATION_RADIUS = .05;
	var STATIONS = {
		leicester: {
			name: "Leicester Junction",
			mp: STATION_COORDS.leicester.mp,
			industry: "Rutland main line interchange",
			interchange: true,
			photo: IMG$1 + "ec5072002_generated_image.png",
			trackside: "depot"
		},
		whiting: {
			name: "Whiting",
			mp: STATION_COORDS.whiting.mp,
			industry: "Whiting Creamery",
			photo: IMG$1 + "c410cc96d_generated_image.png",
			trackside: "depot"
		},
		shoreham: {
			name: "Shoreham",
			mp: STATION_COORDS.shoreham.mp,
			industry: "Shoreham creamery",
			photo: IMG$1 + "2f4c7b4cb_generated_image.png",
			trackside: "depot"
		},
		orwell: {
			name: "Orwell",
			mp: STATION_COORDS.orwell.mp,
			industry: "Orwell creamery",
			photo: IMG$1 + "3298fdc53_generated_image.png",
			trackside: "depot"
		},
		houghs: {
			name: "Hough's Crossing",
			mp: STATION_COORDS.houghs.mp,
			industry: "Huff's Crossing Creamery",
			photo: IMG$1 + "2f4c7b4cb_generated_image.png",
			trackside: "depot"
		},
		larrabee: {
			name: "Larrabee's Point",
			mp: STATION_COORDS.larrabee.mp,
			industry: "Lake Champlain Fuels",
			photo: IMG$1 + "2d01c80c0_generated_image.png",
			trackside: "lake"
		},
		ticonderoga: {
			name: "Fort Ticonderoga",
			mp: STATION_COORDS.ticonderoga.mp,
			industry: "D&H interchange",
			interchange: true,
			photo: IMG$1 + "ef4ad60c9_generated_image.png",
			trackside: "lake"
		}
	};
	var STATION_ORDER = [
		"leicester",
		"whiting",
		"shoreham",
		"orwell",
		"houghs",
		"larrabee",
		"ticonderoga"
	];
	var ROUTE_LIMIT_MP = STATIONS.larrabee.mp;
	STATION_ORDER.filter((key) => STATIONS[key].mp <= ROUTE_LIMIT_MP + .001);
	var LIST = STATION_ORDER.map((key) => ({
		key,
		...STATIONS[key]
	}));
	function stationAt(mp, mph) {
		if (Math.abs(mph) >= 1) return null;
		const s = LIST.find((st) => Math.abs(st.mp - mp) < STATION_RADIUS);
		return s ? s.key : null;
	}
	function nearestStation(mp) {
		return LIST.reduce((best, st) => Math.abs(st.mp - mp) < Math.abs(best.mp - mp) ? st : best, LIST.at(0));
	}
	var STATION_INDUSTRIES = {
		leicester: [{
			name: "Leicester Junction interchange",
			mp: 0
		}, {
			name: "Coal shed",
			mp: .05 - 430 / 5280
		}],
		whiting: [
			{
				name: "Crosby Feed",
				mp: 2.828
			},
			{
				name: "Whiting Creamery",
				mp: 2.888
			},
			{
				name: "Freight house",
				mp: 2.97
			}
		],
		shoreham: [{
			name: "Shoreham creamery",
			mp: 5.75
		}, {
			name: "Freight house",
			mp: 5.83
		}],
		orwell: [
			{
				name: "Orwell Feed",
				mp: 8.03
			},
			{
				name: "Orwell creamery",
				mp: 8.1
			},
			{
				name: "Freight house",
				mp: 8.16
			}
		],
		houghs: [{
			name: "Coal shed",
			mp: 10.1322
		}, {
			name: "Huff's Crossing Creamery",
			mp: 10.18
		}],
		larrabee: [{
			name: "Lake Champlain Fuels",
			mp: 13.334
		}, {
			name: "Lakeshore creamery",
			mp: 13.365
		}]
	};
	function industryAt(stationKey, name) {
		return (STATION_INDUSTRIES[stationKey] || []).find((i) => i.name === name) || null;
	}
	var END_OF_LINE_MP = 13.49;
	var hasLpWork = (cars = []) => cars.some((c) => !c.unloading && c.status !== "delivered" && (c.dest === "larrabee" && c.destIndustry !== "End of the line" || c.status === "waiting" && c.location === "larrabee"));
	var legOf = (move) => STATIONS[move.to].mp > STATIONS[move.from].mp ? "west" : "east";
	function pickRandom(arr) {
		return arr[Math.floor(Math.random() * arr.length)];
	}
	function billFor(car, move, direction, onboard) {
		const from = industryAt(move.from, move.shipper);
		const to = industryAt(move.to, move.receiver);
		return {
			id: car.number,
			number: car.number,
			road: car.road,
			type: car.type,
			label: car.label,
			color: car.color,
			ink: car.ink,
			direction,
			origin: move.from,
			originIndustry: move.shipper,
			originMp: from ? from.mp : STATIONS[move.from].mp,
			dest: move.to,
			destIndustry: move.receiver,
			destMp: move.receiver === "End of the line" ? END_OF_LINE_MP : to ? to.mp : STATIONS[move.to].mp,
			lading: move.lading,
			status: onboard ? "onboard" : "waiting",
			location: onboard ? null : move.from
		};
	}
	function movesFor(type, direction, onboard) {
		const start = direction === "east" ? "larrabee" : "leicester";
		return TRAFFIC.filter((m) => m.type === type && legOf(m) === direction && (onboard ? m.from === start : m.from !== start));
	}
	function drawRiding(count, used, direction) {
		const out = [];
		for (const car of drawCars(CAR_ROSTER.length, used)) {
			if (out.length >= count) break;
			const moves = movesFor(car.type, direction, true);
			if (!moves.length) continue;
			used.add(car.number);
			out.push(billFor(car, pickRandom(moves), direction, true));
		}
		return out;
	}
	var ONE_CAR_SPOTS = [
		{
			station: "leicester",
			industry: "Coal shed"
		},
		{
			station: "orwell",
			industry: "Orwell Feed"
		},
		{
			station: "houghs",
			industry: "Huff's Crossing Creamery"
		},
		{
			station: "houghs",
			industry: "Coal shed"
		}
	];
	var INTERCHANGE = "Leicester Junction interchange";
	var isOneCarSpot = (station, industry) => ONE_CAR_SPOTS.some((s) => s.station === station && s.industry === industry);
	function unloadingCars(working, used, direction) {
		const out = [];
		const taken = new Set(working.filter((c) => c.status === "waiting").map((c) => `${c.origin}|${c.originIndustry}`));
		for (const c of working) {
			const key = `${c.dest}|${c.destIndustry}`;
			if (!isOneCarSpot(c.dest, c.destIndustry) || taken.has(key) || Math.random() < .5) continue;
			const car = drawCars(CAR_ROSTER.length, used).find((r) => r.type === c.type);
			if (!car) continue;
			used.add(car.number);
			taken.add(key);
			const move = {
				type: car.type,
				from: c.dest,
				shipper: c.destIndustry,
				to: c.dest,
				receiver: c.destIndustry,
				lading: "Unloading"
			};
			out.push({
				...billFor(car, move, direction, false),
				unloading: true
			});
		}
		return out;
	}
	var EAST_ONBOARD = [3, 4];
	var EAST_PICKUPS = [5, 7];
	var WEST_PICKUPS = [2, 4];
	var PASSING_STATIONS = [
		"whiting",
		"shoreham",
		"orwell"
	];
	var STATION_PICKUPS = 3;
	var between$1 = ([lo, hi]) => lo + Math.floor(Math.random() * (hi - lo + 1));
	function drawPickups(count, used, direction, riding) {
		const bound = (key) => riding.filter((c) => c.dest === key).length;
		const fewest = Math.min(...PASSING_STATIONS.map(bound));
		const clear = pickRandom(PASSING_STATIONS.filter((k) => bound(k) === fewest));
		const at = {};
		const full = (m) => isOneCarSpot(m.to, m.receiver) && [...riding, ...out].some((c) => c.dest === m.to && c.destIndustry === m.receiver);
		const spot = (m) => `${m.from}|${m.shipper}`;
		const out = [];
		for (const car of drawCars(CAR_ROSTER.length, used)) {
			if (out.length >= count) break;
			const moves = movesFor(car.type, direction, false).filter((m) => m.from !== clear && !full(m) && (at[spot(m)] || 0) < (isOneCarSpot(m.from, m.shipper) ? 1 : 2) && (at[m.from] || 0) < STATION_PICKUPS);
			if (!moves.length) continue;
			const load = (m) => (at[spot(m)] || 0) * 10 + (at[m.from] || 0);
			const least = Math.min(...moves.map(load));
			const move = pickRandom(moves.filter((m) => load(m) === least));
			at[spot(move)] = (at[spot(move)] || 0) + 1;
			at[move.from] = (at[move.from] || 0) + 1;
			used.add(car.number);
			out.push(billFor(car, move, direction, false));
		}
		return out;
	}
	function initCars(direction = "west") {
		const dir = direction === "east" ? "east" : "west";
		const used = /* @__PURE__ */ new Set();
		const onboard = drawRiding(dir === "east" ? between$1(EAST_ONBOARD) : freightCarCount(), used, dir).sort((a, b) => dir === "east" ? b.destMp - a.destMp : a.destMp - b.destMp);
		const pickups = drawPickups(between$1(dir === "east" ? EAST_PICKUPS : WEST_PICKUPS), used, dir, onboard);
		const empties = unloadingCars([...onboard, ...pickups], used, dir);
		return [
			...onboard,
			...pickups,
			...empties
		];
	}
	// src/data/branchSideTracks.js
	var FT_PER_MI$4 = 5280;
	var LJ_SHIFT_MP = 430 / FT_PER_MI$4;
	var SIDE_TRACKS = [
		{
			id: "leicester-siding",
			kind: "siding",
			switchMps: [.01856060606060607, .11856060606060607],
			side: "south",
			offsetFt: 14,
			easementMp: .012,
			spotStation: "leicester"
		},
		{
			id: "leicester-lead",
			kind: "spur",
			switchMp: .10856060606060607,
			endMp: .10856060606060607 - 800 / FT_PER_MI$4,
			side: "south",
			offsetFt: 34,
			offOf: "leicester-siding",
			easementMp: .012
		},
		{
			id: "whiting-siding",
			kind: "siding",
			switchMps: [2.79, 3.04],
			side: "south",
			offsetFt: 14,
			easementMp: .02,
			spotStation: "whiting"
		},
		{
			id: "shoreham-siding",
			kind: "siding",
			switchMps: [5.72, 5.86],
			side: "south",
			offsetFt: 14,
			easementMp: .012,
			spotStation: "shoreham"
		},
		{
			id: "orwell-siding",
			kind: "siding",
			switchMps: [8.04, 8.22],
			side: "north",
			offsetFt: 14,
			easementMp: .02,
			spotStation: "orwell"
		},
		{
			id: "orwell-spur",
			kind: "spur",
			switchMp: 8,
			endMp: 8.075757575757576,
			side: "south",
			offsetFt: 14,
			easementMp: .012
		},
		{
			id: "houghs-stub",
			kind: "spur",
			switchMp: 10.07,
			endMp: 10.230984848484848,
			side: "south",
			offsetFt: 14,
			easementMp: .012,
			spotStation: "houghs"
		},
		{
			id: "larrabee-siding",
			kind: "siding",
			switchMps: [13.27, 13.41],
			side: "south",
			offsetFt: 14,
			easementMp: .012,
			spotStation: "larrabee"
		},
		{
			id: "larrabee-stub",
			kind: "spur",
			switchMp: 13.443,
			endMp: 13.46,
			side: "north",
			offsetFt: 45,
			easementMp: .017,
			angleDeg: 40
		}
	];
	STATIONS.ticonderoga.mp - .027, STATIONS.ticonderoga.mp + .025, STATIONS.ticonderoga.mp - .006;
	// src/data/branchLandmarks.js
	var CROSSINGS = [
		{
			mp: .85,
			name: "Farm crossing",
			farm: true
		},
		{
			mp: 3.85,
			name: "Farm crossing",
			farm: true
		},
		{
			mp: 6.85,
			name: "Farm crossing",
			farm: true
		},
		{
			mp: 8.8,
			name: "Farm crossing",
			farm: true
		},
		{
			mp: 11.9,
			name: "Farm crossing",
			farm: true
		},
		{
			mp: 1.6,
			name: "Leicester-Whiting Road"
		},
		{
			mp: 2.124,
			name: "Walker Road"
		},
		{
			mp: 2.941,
			name: "South Main Street"
		},
		{
			mp: 3.312,
			name: "Shoreham-Whiting Road"
		},
		{
			mp: 4.356,
			name: "Shoreham-Whiting Road"
		},
		{
			mp: 5.895,
			name: "Shoreham Depot Road"
		},
		{
			mp: 7.668,
			name: "Smith Road"
		},
		{
			mp: 8.12,
			name: "North Orwell Road"
		},
		{
			mp: 9.457,
			name: "Vermont Route 22A"
		},
		{
			mp: 10.124,
			name: "Vermont Route 73"
		},
		{
			mp: 10.564,
			name: "Vermont Route 73"
		},
		{
			mp: 13.24,
			name: "Vermont Route 73"
		},
		{
			mp: 13.321,
			name: "Hanson Road"
		}
	].sort((a, b) => a.mp - b.mp);
	var ROAD_CROSSINGS = CROSSINGS.map((c) => c.mp);
	var WHISTLE_POST_OFFSET_MP = 900 / 5280;
	var WHISTLE_NEED_MP = .15;
	var YARD_LIMIT_OFFSET_MP = .1;
	var SLOW_AHEAD_OFFSET_MP = .15;
	var POST_SWITCH_CLEAR_MP = 100 / 5280;
	var BOARD_GAP_MP = 40 / 5280;
	var LEMON_FAIR = {
		southFrom: 4.7,
		bridgeFrom: 5.9543,
		bridgeTo: 5.975,
		northTo: 6.5
	};
	var LAKE_END_MP = 13.5;
	var STATION_KEYS$2 = Object.keys(STATIONS);
	function nearestStationKey$2(mp) {
		return STATION_KEYS$2.reduce((best, key) => Math.abs(STATIONS[key].mp - mp) < Math.abs(STATIONS[best].mp - mp) ? key : best, STATION_KEYS$2[0]);
	}
	STATION_KEYS$2.map((key) => {
		const mps = SIDE_TRACKS.flatMap((t) => t.kind === "spur" ? [t.switchMp] : t.switchMps).filter((m) => nearestStationKey$2(m) === key);
		return mps.length ? {
			key,
			name: STATIONS[key].name,
			mp: Math.min(...mps)
		} : null;
	}).filter(Boolean);
	var YARD_SPANS = STATION_KEYS$2.map((key) => {
		const mps = SIDE_TRACKS.flatMap((t) => t.kind === "spur" ? t.offOf ? [t.switchMp] : [t.switchMp, t.endMp] : t.switchMps).filter((m) => nearestStationKey$2(m) === key);
		return mps.length ? {
			key,
			lo: Math.min(...mps),
			hi: Math.max(...mps)
		} : null;
	}).filter(Boolean);
	function clearOfRoads(mp, away = 0, halfFt = 2) {
		const need = (20 + halfFt) / 5280;
		let out = mp;
		for (let pass = 0; pass < 3; pass++) CROSSINGS.forEach((c) => {
			const d = out - c.mp;
			if (Math.abs(d) < need) out = c.mp + (away || Math.sign(d) || 1) * need;
		});
		return out;
	}
	var BRIDGE_CLEAR_MP = 40 / 5280;
	var offBridge = (mp) => mp > LEMON_FAIR.bridgeFrom - BRIDGE_CLEAR_MP && mp < LEMON_FAIR.bridgeTo + BRIDGE_CLEAR_MP ? LEMON_FAIR.bridgeFrom - BRIDGE_CLEAR_MP : mp;
	var YARD_LIMITS = YARD_SPANS.flatMap((s) => [{
		station: s.key,
		name: STATIONS[s.key].name,
		mp: offBridge(clearOfRoads(s.lo - YARD_LIMIT_OFFSET_MP, 0, 3))
	}, {
		station: s.key,
		name: STATIONS[s.key].name,
		mp: offBridge(clearOfRoads(s.hi + YARD_LIMIT_OFFSET_MP, 0, 3))
	}]).filter((y) => y.mp < 13.48);
	var YARD_LIMIT_SPANS = (() => {
		const byStation = /* @__PURE__ */ new Map();
		YARD_LIMITS.forEach((y) => byStation.set(y.station, [...byStation.get(y.station) || [], y.mp]));
		return [...byStation.entries()].map(([station, mps]) => ({
			station,
			lo: Math.min(...mps),
			hi: mps.length > 1 ? Math.max(...mps) : LAKE_END_MP
		}));
	})();
	/** True while milepost `mp` lies inside any station's yard limits. */
	function inYardLimits$1(mp) {
		return YARD_LIMIT_SPANS.some((y) => mp > y.lo && mp < y.hi);
	}
	/** The station whose yard limits take in milepost `mp`, or null out on the line. */
	function yardAt(mp) {
		return YARD_LIMIT_SPANS.find((y) => mp > y.lo && mp < y.hi)?.station || null;
	}
	/**
	* The station whose yard limits any part of the train is in: from the moment its
	* leading end reaches a yard limit board until its rear end has passed the board
	* at the other end. (The yard's speed limit goes by the leading end alone.) `lo` and `hi` are the mileposts of the two ends of the train; the
	* yard the engine stands in comes first.
	*/
	function yardOver(lo, hi, engineMp = null) {
		if (engineMp != null) {
			const here = yardAt(engineMp);
			if (here) return here;
		}
		return YARD_LIMIT_SPANS.find((y) => hi > y.lo && lo < y.hi)?.station || null;
	}
	var LJ_YARD_MP = (() => {
		const y = YARD_LIMIT_SPANS.find((s) => s.station === "leicester");
		return y ? (y.lo + y.hi) / 2 : 0;
	})();
	var onJunctionTrack = (track) => typeof track === "string" && track.startsWith("lj-");
	var branchMpOf = (track, mp) => onJunctionTrack(track) ? LJ_YARD_MP : mp;
	var naturalPost = (crossingMp, dir, offset = WHISTLE_POST_OFFSET_MP) => crossingMp - dir * offset;
	var spanAt = (mp) => YARD_LIMIT_SPANS.find((y) => mp > y.lo && mp < y.hi) || null;
	function postAhead(crossingMp, dir) {
		let mp = naturalPost(crossingMp, dir);
		const yard = spanAt(mp);
		if (yard) mp = crossingMp > yard.lo && crossingMp < yard.hi ? (dir > 0 ? yard.lo : yard.hi) - dir * POST_SWITCH_CLEAR_MP : (dir > 0 ? yard.hi : yard.lo) + dir * POST_SWITCH_CLEAR_MP;
		mp = clearOfRoads(mp, -dir);
		const limit = YARD_LIMITS.find((y) => Math.abs(y.mp - mp) < BOARD_GAP_MP);
		if (limit) mp = limit.mp + (limit.mp > STATIONS[limit.station].mp ? 1 : -1) * BOARD_GAP_MP;
		return Math.max(0, Math.min(LAKE_END_MP, mp));
	}
	function needsWhistle(crossingMp, dir) {
		const yard = spanAt(crossingMp);
		if (!yard) return true;
		const post = naturalPost(crossingMp, dir, WHISTLE_NEED_MP);
		return post <= yard.lo || post >= yard.hi;
	}
	var WHISTLE_POSTS = [1, -1].flatMap((dir) => {
		const ordered = ROAD_CROSSINGS.filter((mp) => needsWhistle(mp, dir)).sort((a, b) => dir * a - dir * b);
		const posts = [];
		ordered.forEach((mp) => {
			const last = posts[posts.length - 1];
			const prevCrossing = last && last.crossings[last.crossings.length - 1];
			if (last && (mp - prevCrossing) * dir < .17045454545454544) {
				last.crossings.push(mp);
				return;
			}
			posts.push({
				dir,
				mp: postAhead(mp, dir),
				crossing: mp,
				crossings: [mp]
			});
		});
		return posts;
	});
	function whistlePostFor(crossingMp, dir) {
		return WHISTLE_POSTS.find((p) => p.dir === dir && p.crossings.includes(crossingMp)) || null;
	}
	/** True while milepost `mp` is on the covered bridge, where 10 mph is the limit. */
	function onCoveredBridge(mp) {
		return mp >= LEMON_FAIR.bridgeFrom && mp <= LEMON_FAIR.bridgeTo;
	}
	var BRIDGE_SIGN_OFFSET_MP = .05;
	var PAST_SIGN_MP = .01;
	(() => {
		const out = [];
		const bridge = [LEMON_FAIR.bridgeFrom, LEMON_FAIR.bridgeTo];
		const lowerAhead = (mp, dir) => {
			const ahead = (m) => (m - mp) * dir > 0 && (m - mp) * dir < .15;
			return ahead(dir > 0 ? bridge[0] : bridge[1]) || YARD_LIMITS.some((y) => ahead(y.mp));
		};
		YARD_SPANS.forEach((s, i) => {
			[{
				dir: 1,
				mp: s.lo - SLOW_AHEAD_OFFSET_MP
			}, {
				dir: -1,
				mp: s.hi + SLOW_AHEAD_OFFSET_MP
			}].forEach((a) => {
				if (a.mp > 0 && a.mp < 13.48) out.push({
					...a,
					mp: clearOfRoads(a.mp, -a.dir),
					text: "15 AHEAD"
				});
			});
			const lims = YARD_LIMITS.filter((y) => y.station === s.key).map((y) => y.mp);
			if (i < YARD_SPANS.length - 1 && lims.length > 1) {
				const mp = Math.max(...lims);
				if (!lowerAhead(mp, 1)) out.push({
					dir: 1,
					mp,
					text: "25"
				});
			}
			if (i > 0) {
				const mp = Math.min(...lims);
				if (!lowerAhead(mp, -1)) out.push({
					dir: -1,
					mp,
					text: "25"
				});
			}
		});
		const atLimits = (mp) => YARD_LIMITS.find((l) => Math.abs(l.mp - mp) < .012)?.mp ?? mp;
		out.push({
			dir: 1,
			mp: atLimits(bridge[0] - BRIDGE_SIGN_OFFSET_MP),
			text: "10"
		});
		out.push({
			dir: -1,
			mp: atLimits(bridge[1] + BRIDGE_SIGN_OFFSET_MP),
			text: "10"
		});
		[{
			dir: 1,
			mp: bridge[1] + PAST_SIGN_MP
		}, {
			dir: -1,
			mp: bridge[0] - PAST_SIGN_MP
		}].forEach((a) => {
			if (!lowerAhead(a.mp, a.dir) && !yardAt(a.mp)) out.push({
				...a,
				text: "25"
			});
		});
		out.forEach((b) => {
			if (YARD_LIMITS.some((y) => y.mp === b.mp)) return;
			const w = WHISTLE_POSTS.find((p) => p.dir === b.dir && Math.abs(p.mp - b.mp) * 5280 < 40);
			if (w) b.mp = clearOfRoads(w.mp - b.dir * (50 / 5280), -b.dir);
		});
		return out.sort((a, b) => a.mp - b.mp);
	})();
	CROSSINGS.filter((c) => inYardLimits$1(c.mp));
	// src/data/junctionYard.js
	var FT_PER_MI$3 = 5280;
	var BRANCH_EAST_MP = -300 / FT_PER_MI$3;
	var WYE_N_BRANCH_X = -Math.round(.317 * FT_PER_MI$3);
	var WYE_N_BRANCH_MP = -WYE_N_BRANCH_X / FT_PER_MI$3;
	var T_SWITCH_SOUTH_DY = 112;
	var T_SWITCH_NORTH_DY = -2256;
	var WYE_S_LENGTH_FT = 151;
	var WYE_N_LENGTH_FT = 1503;
	var T_MERGE_FT_SOUTH = 1201;
	var T_BOTTOM_DY = 1313;
	var ML_BOTTOM_DY = 5392;
	var T_TOP_DY = -7536;
	var T_MP_AT_SOUTH_SWITCH = -.24325757575757578;
	var T_MP_SOUTH = T_MP_AT_SOUTH_SWITCH - 1201 / FT_PER_MI$3;
	var ML_MP_SOUTH = T_MP_AT_SOUTH_SWITCH - 5280 / FT_PER_MI$3;
	var T_MP_SOUTH_SWITCH = T_MP_AT_SOUTH_SWITCH;
	var LJ_STATION_T_MP = T_MP_AT_SOUTH_SWITCH - 528 / FT_PER_MI$3;
	var CROSSOVER_FT_SOUTH = [250, 120];
	var CROSSOVER_MP = CROSSOVER_FT_SOUTH.map((ft) => T_MP_AT_SOUTH_SWITCH - ft / FT_PER_MI$3);
	var WYE_S$1 = [
		[430, T_SWITCH_SOUTH_DY],
		[428.6, 95.1],
		[424.5, 79.4],
		[418.1, 65],
		[409.6, 51.9],
		[399.4, 40.1],
		[387.5, 29.8],
		[374.4, 20.9],
		[360.4, 13.5],
		[345.7, 7.7],
		[330.5, 3.4],
		[315.2, .9],
		[307.6, .2],
		[300, 0]
	];
	var WYE_N = (() => {
		const a = [430, T_SWITCH_NORTH_DY];
		const d = [WYE_N_BRANCH_X, 0];
		const b = [430, T_SWITCH_NORTH_DY * .15];
		const c = [WYE_N_BRANCH_X + (430 - WYE_N_BRANCH_X) * .55, 0];
		return Array.from({ length: 41 }, (_, i) => {
			const t = i / 40;
			const k = [
				(1 - t) ** 3,
				3 * (1 - t) ** 2 * t,
				3 * (1 - t) * t * t,
				t ** 3
			];
			return [0, 1].map((j) => Math.round((k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j]) * 10) / 10);
		});
	})();
	var lengthOf = (points) => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
	function makeTrack({ id, label, width, points, mpAtStart, mpAtEnd, bleed = false, labelAt, rotate, anchor, lengthFt: realFt }) {
		const lengthFt = realFt || lengthOf(points);
		const mp0 = mpAtStart != null ? mpAtStart : mpAtEnd - lengthFt / FT_PER_MI$3;
		return {
			id,
			label,
			width,
			points,
			lengthFt,
			drawnFt: lengthOf(points),
			mp0,
			mp1: mp0 + lengthFt / FT_PER_MI$3,
			bleed,
			labelAt,
			rotate,
			anchor
		};
	}
	var JUNCTION_TRACKS = [
		makeTrack({
			id: "lj-ml",
			label: "Rutland main line (ML)",
			width: 6,
			points: [[440, ML_BOTTOM_DY], [440, T_TOP_DY]],
			mpAtStart: ML_MP_SOUTH,
			bleed: true,
			labelAt: [458, -200],
			rotate: true
		}),
		makeTrack({
			id: "lj-t",
			label: "Team track (T)",
			width: 5,
			points: [[430, T_BOTTOM_DY], [430, T_TOP_DY]],
			mpAtStart: T_MP_SOUTH,
			bleed: true,
			labelAt: [412, 240],
			rotate: true
		}),
		makeTrack({
			id: "lj-x",
			label: "",
			width: 5,
			points: [
				0,
				.2,
				.35,
				.5,
				.65,
				.8,
				1
			].map((t) => [430 + 10 * t * t * (3 - 2 * t), T_SWITCH_SOUTH_DY + CROSSOVER_FT_SOUTH[0] + (CROSSOVER_FT_SOUTH[1] - CROSSOVER_FT_SOUTH[0]) * t]),
			lengthFt: CROSSOVER_FT_SOUTH[0] - CROSSOVER_FT_SOUTH[1],
			mpAtStart: CROSSOVER_MP[0]
		}),
		makeTrack({
			id: "lj-wye-s",
			label: "A · Addison branch",
			width: 5,
			points: WYE_S$1,
			lengthFt: WYE_S_LENGTH_FT,
			mpAtEnd: BRANCH_EAST_MP,
			labelAt: [366, 46]
		}),
		makeTrack({
			id: "lj-wye-n",
			label: "Wye · north leg",
			width: 5,
			points: WYE_N,
			lengthFt: WYE_N_LENGTH_FT,
			mpAtEnd: WYE_N_BRANCH_MP,
			labelAt: [-300, Math.round(T_SWITCH_NORTH_DY * .3)]
		})
	];
	var JUNCTION_BLEED = [];
	var JUNCTION_TRACK_BY_ID = Object.fromEntries(JUNCTION_TRACKS.map((t) => [t.id, t]));
	var tFractionAtDy = (dy) => (T_BOTTOM_DY - dy) / 8849;
	function mpAtFraction(track, f) {
		return track.mp0 + (track.mp1 - track.mp0) * f;
	}
	function fractionAtMp(track, mp) {
		const span = track.mp1 - track.mp0;
		return span ? (mp - track.mp0) / span : 0;
	}
	function tangentAt(track, f) {
		const pts = track.points;
		const clamped = Math.max(0, Math.min(1, f));
		let acc = 0;
		const target = clamped * track.drawnFt;
		for (let i = 1; i < pts.length; i++) {
			const a = pts[i - 1];
			const b = pts[i];
			const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
			if (acc + seg >= target || i === pts.length - 1) {
				const len = seg || 1;
				return [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
			}
			acc += seg;
		}
		return [1, 0];
	}
	var JUNCTION_LINKS = [
		{
			id: "lj-branch-joint",
			kind: "joint",
			a: {
				track: null,
				mp: BRANCH_EAST_MP
			},
			b: {
				track: "lj-wye-s",
				f: 1
			}
		},
		{
			id: "lj-t-south",
			kind: "switch",
			name: "Team track south switch",
			diverging: "Wye",
			a: {
				track: "lj-t",
				f: tFractionAtDy(T_SWITCH_SOUTH_DY)
			},
			b: {
				track: "lj-wye-s",
				f: 0
			}
		},
		{
			id: "lj-t-north",
			kind: "switch",
			name: "Team track north switch",
			diverging: "Wye",
			a: {
				track: "lj-t",
				f: tFractionAtDy(T_SWITCH_NORTH_DY)
			},
			b: {
				track: "lj-wye-n",
				f: 0
			}
		},
		{
			id: "lj-wye-n",
			kind: "switch",
			name: "North leg switch",
			diverging: "Wye",
			a: {
				track: null,
				mp: WYE_N_BRANCH_MP
			},
			b: {
				track: "lj-wye-n",
				f: 1
			}
		}
	];
	var STAND_AT = {
		"lj-t-south": [414, 96],
		"lj-t-north": [414, -2272],
		"lj-wye-n": [WYE_N_BRANCH_X, 20]
	};
	var STAND_ROUTES = {
		"lj-t-south": [90, 135],
		"lj-t-north": [90, 135],
		"lj-wye-n": [0, -45]
	};
	var JUNCTION_SWITCHES = JUNCTION_LINKS.filter((l) => l.kind === "switch").map((link) => ({
		id: link.id,
		name: link.name,
		diverging: link.diverging,
		at: STAND_AT[link.id],
		mp: link.a.mp,
		angle: STAND_ROUTES[link.id][0],
		sidingAngle: STAND_ROUTES[link.id][1]
	}));
	// src/lib/routing.js
	var MAIN_TANGENT = [-1, 0];
	var MAIN_MP_LO = BRANCH_EAST_MP;
	var MAIN_MP_HI = Math.min(TRACK_MAX_MP, LAKE_END_MP);
	function spanOfSide(track) {
		const mps = track.kind === "spur" ? [track.switchMp, track.endMp] : track.switchMps;
		return [Math.min(...mps), Math.max(...mps)];
	}
	var SPANS = {
		...Object.fromEntries(SIDE_TRACKS.map((t) => [t.id, spanOfSide(t)])),
		...Object.fromEntries(JUNCTION_TRACKS.map((t) => [t.id, [t.mp0, t.mp1]]))
	};
	var trackKey = (trackId) => trackId == null || trackId === "main" ? null : trackId;
	function trackSpan(trackId) {
		const id = trackKey(trackId);
		if (id == null) return [MAIN_MP_LO, MAIN_MP_HI];
		return SPANS[id] || null;
	}
	function endpoint(ep) {
		if (!ep.track) return {
			track: null,
			mp: ep.mp,
			tangent: MAIN_TANGENT,
			end: null
		};
		const junction = JUNCTION_TRACK_BY_ID[ep.track];
		if (junction) {
			const f = ep.f != null ? ep.f : fractionAtMp(junction, ep.mp);
			return {
				track: junction.id,
				mp: mpAtFraction(junction, f),
				tangent: tangentAt(junction, f),
				end: f <= 1e-6 ? "lo" : f >= 1 - 1e-6 ? "hi" : null
			};
		}
		const span = SPANS[ep.track];
		const end = Math.abs(ep.mp - span[0]) < 1e-9 ? "lo" : Math.abs(ep.mp - span[1]) < 1e-9 ? "hi" : null;
		return {
			track: ep.track,
			mp: ep.mp,
			tangent: MAIN_TANGENT,
			end
		};
	}
	var LINKS = [...SIDE_TRACKS.flatMap((track) => {
		return (track.kind === "spur" ? [{
			id: `${track.id}-switch`,
			mp: track.switchMp
		}] : track.switchMps.map((mp, i) => ({
			id: `${track.id}-${i === 0 ? "east" : "west"}`,
			mp
		}))).map((point) => ({
			id: point.id,
			kind: "switch",
			diverging: track.kind === "spur" ? "Spur" : "Siding",
			a: {
				track: track.offOf || null,
				mp: point.mp
			},
			b: {
				track: track.id,
				mp: point.mp
			}
		}));
	}), ...JUNCTION_LINKS].map((link) => ({
		...link,
		a: endpoint(link.a),
		b: endpoint(link.b)
	}));
	function nextNode(track, mp, dir) {
		let best = null;
		for (const link of LINKS) for (const [mine, other] of [[link.a, link.b], [link.b, link.a]]) {
			if (mine.track !== track) continue;
			const d = (mine.mp - mp) * dir;
			if (d > 1e-9 && (!best || d < best.d)) best = {
				d,
				link,
				mine,
				other
			};
		}
		return best;
	}
	function joinAtEnd(track, endMp) {
		for (const link of LINKS) for (const [mine, other] of [[link.a, link.b], [link.b, link.a]]) if (mine.track === track && Math.abs(mine.mp - endMp) <= 1e-7) return {
			link,
			mine,
			other
		};
		return null;
	}
	function crossing(node, dir, turnouts) {
		const { link, mine, other } = node;
		const joint = link.kind === "joint";
		const open = joint || turnouts?.[link.id] === "siding";
		const dA = [dir * mine.tangent[0], dir * mine.tangent[1]];
		const inward = other.end === "lo" ? other.tangent : other.end === "hi" ? [-other.tangent[0], -other.tangent[1]] : null;
		const canEnter = joint || !inward || dA[0] * inward[0] + dA[1] * inward[1] > 0;
		const along = dA[0] * other.tangent[0] + dA[1] * other.tangent[1];
		return {
			open,
			canEnter,
			dirAfter: along > 0 ? 1 : along < 0 ? -1 : dir
		};
	}
	// src/lib/trainPhysics.js
	var G = 32.174;
	var MPH_PER_FPS = 3600 / 5280;
	var LOCO$1 = {
		weightLb: 132e3,
		driversLb: 104e3,
		startingTeLbf: 26e3,
		horsepower: 1e3
	};
	var ROTATING_MASS = 1.06;
	var BREAKAWAY_LBF_PER_TON = 11;
	var BRAKE_APPLY_PCT = 45;
	var BRAKE_RELEASE_PCT = 18;
	var SUBSTEP = .1;
	var adhesion = (mph) => .29 - .0013 * Math.min(mph, 40);
	function resistanceLbf(tons, mph) {
		return tons * (5.6 + .01 * mph + .001 * mph * mph);
	}
	function tractiveEffortLbf(mph) {
		const boilerLimited = LOCO$1.horsepower * 375 / Math.max(mph, 3);
		return Math.min(LOCO$1.startingTeLbf, boilerLimited);
	}
	function integrate(v, s) {
		const mph = Math.abs(v);
		const tons = s.tons;
		const massLb = (LOCO$1.weightLb + tons * 2e3) * ROTATING_MASS;
		const pull = s.rev ? s.rev * Math.min(s.throttle / 100 * tractiveEffortLbf(mph), LOCO$1.driversLb * adhesion(mph)) : 0;
		const rolling = mph < .6 ? tons * BREAKAWAY_LBF_PER_TON : resistanceLbf(tons, mph);
		const braking = s.brake / 100 * (tons + LOCO$1.weightLb / 2e3) * 150;
		if (mph < 1e-4) {
			const net = Math.abs(pull) - rolling - braking;
			if (net <= 0) return 0;
			const nv = Math.sign(pull) * net * G / massLb * MPH_PER_FPS * s.h;
			return Math.abs(nv) > 40 ? Math.sign(nv) * 40 : nv;
		}
		const sign = Math.sign(v);
		const nv = v + (pull - sign * (rolling + braking)) * G / massLb * MPH_PER_FPS * s.h;
		if (Math.sign(nv) !== sign) return 0;
		return Math.abs(nv) > 40 ? sign * 40 : nv;
	}
	function advanceEngine(state, controls, dt) {
		if (!(dt > 0)) return;
		const want = Math.max(0, Math.min(100, controls.brake || 0));
		const was = Math.max(0, Math.min(100, state.brake || 0));
		const rate = (want > was ? BRAKE_APPLY_PCT : BRAKE_RELEASE_PCT) * dt;
		state.brake = was + Math.max(-rate, Math.min(rate, want - was));
		const shared = {
			tons: Math.max(0, controls.cars || 0) * 62,
			throttle: Math.max(0, Math.min(100, controls.throttle || 0)),
			rev: Math.sign(controls.reverser || 0),
			brake: state.brake,
			h: SUBSTEP
		};
		let v = state.v || 0;
		let left = dt;
		while (left > 1e-6) {
			shared.h = Math.min(SUBSTEP, left);
			left -= shared.h;
			v = integrate(v, shared);
		}
		state.v = v;
	}
	// src/lib/routeDistance.js
	var FT_PER_MI$2 = 5280;
	function walkRoute(start, dir, turnouts, maxFt = 2 * FT_PER_MI$2) {
		const segs = [];
		let track = trackKey(start.track);
		let mp = start.mp;
		let way = Math.sign(dir) || 1;
		let done = 0;
		const stop = (by) => {
			segs.stoppedBy = by;
			return segs;
		};
		for (let guard = 0; guard < 32 && done < maxFt; guard++) {
			const span = trackSpan(track);
			if (!span) return stop("end");
			const endMp = way > 0 ? span[1] : span[0];
			const toEndFt = Math.abs(endMp - mp) * FT_PER_MI$2;
			if (toEndFt < 1e-9) {
				const hop = joinAtEnd(track, endMp);
				if (!hop) return stop("end");
				const { open, canEnter, dirAfter } = crossing(hop, way, turnouts);
				if (!open || !canEnter) return stop("switch");
				track = hop.other.track;
				mp = hop.other.mp;
				way = dirAfter;
				continue;
			}
			const node = nextNode(track, mp, way);
			const nodeFt = node ? node.d * FT_PER_MI$2 : Infinity;
			const step = Math.min(maxFt - done, toEndFt, nodeFt);
			const to = mp + way * (step / FT_PER_MI$2);
			if (step > 0) segs.push({
				track,
				fromMp: mp,
				toMp: to,
				startFt: done,
				way
			});
			done += step;
			mp = to;
			if (done >= maxFt) break;
			if (nodeFt <= toEndFt + 1e-9) {
				const { open, canEnter, dirAfter } = crossing(node, way, turnouts);
				if (open && canEnter) {
					track = node.other.track;
					mp = node.other.mp;
					way = dirAfter;
					continue;
				}
				if (!open && !node.mine.end) {
					mp = node.mine.mp + way * 1e-6;
					continue;
				}
				return stop("switch");
			}
			return stop("end");
		}
		return segs;
	}
	function distanceOn(seg, mp) {
		const lo = Math.min(seg.fromMp, seg.toMp);
		const hi = Math.max(seg.fromMp, seg.toMp);
		if (mp < lo - 1e-9 || mp > hi + 1e-9) return null;
		return seg.startFt + Math.abs(mp - seg.fromMp) * FT_PER_MI$2;
	}
	function distanceToUnit(segs, u) {
		const key = trackKey(u.track);
		const half = (u.len || 0) / 2 / FT_PER_MI$2;
		let near = null;
		let centre = null;
		for (const seg of segs) {
			if (seg.track !== key) continue;
			const c = distanceOn(seg, u.mp);
			if (c != null && (centre == null || c < centre)) centre = c;
			const f = distanceOn(seg, u.mp - seg.way * half);
			if (f != null && (near == null || f < near)) near = f;
		}
		if (near != null) return near;
		if (centre != null) return Math.max(0, centre - (u.len || 0) / 2);
		return null;
	}
	// src/lib/consistPath.js
	var FT_PER_MI$1 = 5280;
	var KEEP_FT = 2e4;
	function appendPath(path, seg) {
		if (!seg || !(Math.abs(seg.to - seg.from) > 1e-12)) return;
		const last = path[path.length - 1];
		const atHead = last && last.track === seg.track && Math.abs(last.to - seg.from) < 1e-9;
		if (atHead && Math.sign(last.to - last.from) === Math.sign(seg.to - seg.from)) {
			last.to = seg.to;
			trim(path);
			return;
		}
		if (atHead) {
			const ranOut = giveBack(path, seg);
			if (ranOut == null) return;
			path.push({
				track: seg.track,
				from: ranOut,
				to: seg.to
			});
			trim(path);
			return;
		}
		path.push({
			track: seg.track,
			from: seg.from,
			to: seg.to
		});
		trim(path);
	}
	function giveBack(path, seg) {
		let left = Math.abs(seg.to - seg.from) * FT_PER_MI$1;
		let head = seg.from;
		while (left > 1e-9 && path.length) {
			const last = path[path.length - 1];
			if (last.track !== seg.track || Math.abs(last.to - head) > 1e-9) break;
			const dir = Math.sign(last.to - last.from) || 1;
			const len = Math.abs(last.to - last.from) * FT_PER_MI$1;
			const take = Math.min(len, left);
			last.to -= dir * (take / FT_PER_MI$1);
			left -= take;
			head = last.to;
			if (len - take <= 1e-9) path.pop();
		}
		return left > 1e-9 ? head : null;
	}
	function trim(path) {
		let total = 0;
		for (let i = path.length - 1; i >= 0; i--) {
			const seg = path[i];
			const len = Math.abs(seg.to - seg.from) * FT_PER_MI$1;
			total += len;
			if (total > KEEP_FT) {
				const over = total - KEEP_FT;
				const dir = Math.sign(seg.to - seg.from) || 1;
				seg.from += dir * (over / FT_PER_MI$1);
				path.splice(0, i);
				return;
			}
		}
	}
	function extendPathBack(path, feet, turnouts) {
		if (!path.length) return path;
		const held = path.reduce((sum, seg) => sum + Math.abs(seg.to - seg.from) * FT_PER_MI$1, 0);
		if (held >= feet) return path;
		const first = path[0];
		const way = Math.sign(first.to - first.from);
		if (!way) return path;
		const segs = walkRoute({
			track: first.track,
			mp: first.from
		}, -way, turnouts, feet - held + 200);
		if (!segs.length) return path;
		return [...segs.map((s) => ({
			track: s.track,
			from: s.toMp,
			to: s.fromMp
		})).reverse(), ...path];
	}
	// src/lib/trainSim.js
	var CLEAR = 2e-5;
	function bump(s, kind = "end") {
		if (Math.abs(s.v) > .5) s.bang = {
			kind,
			mph: Math.abs(s.v)
		};
		s.v = 0;
	}
	function moveAlongRail(s, dMp, turnouts) {
		const trace = {
			track: trackKey(s.track),
			mp: s.mp,
			segs: []
		};
		rollRail(s, dMp, turnouts, trace);
		if (!Array.isArray(s.path)) return;
		trace.segs.forEach((seg) => appendPath(s.path, seg));
		appendPath(s.path, {
			track: trace.track,
			from: trace.mp,
			to: s.mp
		});
	}
	function rollRail(s, dMp, turnouts, trace) {
		s.track = trackKey(s.track);
		let dir = Math.sign(dMp);
		if (!dir) return;
		let left = Math.abs(dMp);
		const hop = (track, mp) => {
			trace.segs.push({
				track: trace.track,
				from: trace.mp,
				to: s.mp
			});
			trace.track = track;
			trace.mp = mp;
		};
		for (let guard = 0; guard < 16 && left > 0; guard++) {
			const span = trackSpan(s.track);
			if (!span) {
				bump(s);
				return;
			}
			const endMp = dir > 0 ? span[1] : span[0];
			const endD = (endMp - s.mp) * dir;
			if (endD <= 1e-9) {
				const join = joinAtEnd(s.track, endMp);
				if (join) {
					const { open, canEnter, dirAfter } = crossing(join, dir, turnouts);
					if (open && canEnter) {
						if (dirAfter !== dir) s.pol = -s.pol;
						dir = dirAfter;
						hop(join.other.track, join.other.mp);
						s.track = join.other.track;
						s.mp = join.other.mp;
						continue;
					}
					bump(s, "switch");
					return;
				}
				s.mp = endMp;
				bump(s);
				return;
			}
			const node = nextNode(s.track, s.mp, dir);
			const nodeD = node ? node.d : Infinity;
			const step = Math.min(left, endD, nodeD);
			s.mp += dir * step;
			left -= step;
			if (left <= 1e-9) return;
			if (nodeD <= endD + 1e-9) {
				const { open, canEnter, dirAfter } = crossing(node, dir, turnouts);
				if (open && canEnter) {
					if (dirAfter !== dir) s.pol = -s.pol;
					dir = dirAfter;
					hop(node.other.track, node.other.mp);
					s.track = node.other.track;
					s.mp = node.other.mp;
					continue;
				}
				if (open) {
					s.mp = node.mine.mp - dir * CLEAR;
					bump(s, "switch");
					return;
				}
				if (node.mine.end) {
					s.mp = node.mine.mp - dir * CLEAR;
					bump(s, "switch");
					return;
				}
				s.mp += dir * 1e-6;
				continue;
			}
			bump(s);
			return;
		}
	}
	var COAST_DRAG = .5;
	var COAST_QUAD = .0011;
	function stepCoast(u, dt, turnouts, limit) {
		if (!u.v) return false;
		const sign = Math.sign(u.v);
		const nv = u.v - sign * (COAST_DRAG + COAST_QUAD * u.v * u.v) * dt;
		u.v = Math.sign(nv) === sign ? nv : 0;
		if (u.pol == null) u.pol = 1;
		u.track = trackKey(u.track);
		if (!u.v) return true;
		const dmp = u.v / 3600 * dt * u.pol;
		if (limit && Math.sign(dmp) === limit.dir && Math.abs(dmp) >= limit.feet / 5280) {
			const struck = u.v;
			moveAlongRail(u, limit.dir * (Math.max(0, limit.feet) / 5280), turnouts);
			if (limit.rail && Math.abs(struck) > .5) u.bang = {
				kind: limit.rail,
				mph: Math.abs(struck)
			};
			u.bumped = struck;
			u.v = 0;
			return true;
		}
		moveAlongRail(u, dmp, turnouts);
		return true;
	}
	function stepSim(s, c, dt) {
		if (s.track === void 0) s.track = null;
		if (s.pol == null) s.pol = 1;
		advanceEngine(s, c, dt);
		let dmp = s.v / 3600 * dt * s.pol;
		const limits = c.limits && c.limits.current;
		let held = false;
		const sign = Math.sign(dmp);
		const lim = sign ? limits && limits[sign] : null;
		if (lim) {
			const room = Math.max(0, lim.feet) / 5280;
			if (Math.abs(dmp) >= room) {
				dmp = sign * room;
				held = true;
			}
		}
		moveAlongRail(s, dmp, c.turnouts);
		if (!held) return;
		if (lim.rail) bump(s, lim.stop || "end");
		else if (lim.struck) {
			if (Math.abs(s.v) > .5) s.bang = {
				kind: "struck",
				mph: Math.abs(s.v)
			};
			s.struck = lim.struck;
			s.v = 0;
		} else s.v = 0;
	}
	var TOUCH_FT = 1.5;
	var COUPLE_FT = TOUCH_FT;
	var unitLen = (type) => TOPDOWN[type] ? TOPDOWN[type].ft : 40;
	var cutUnit = (u, len, cut) => ({
		...u,
		len,
		attached: false,
		mp: cut.mp,
		track: cut.track,
		v: cut.v || 0,
		pol: cut.pol || 1,
		flying: !!cut.flying
	});
	function positionAlong(head, way, feet, turnouts) {
		const stepDir = way || 1;
		const s = {
			track: trackKey(head.track),
			mp: head.mp,
			pol: stepDir,
			v: 1
		};
		moveAlongRail(s, stepDir * feet / 5280, turnouts);
		return {
			track: s.track,
			mp: s.mp,
			pol: head.pol || 1,
			away: s.pol,
			flip: s.pol * stepDir
		};
	}
	function cutAway(u, feet, turnouts) {
		const away = u.away || 1;
		const s = {
			track: trackKey(u.track),
			mp: u.mp,
			pol: away,
			v: 1
		};
		if (feet > 0) moveAlongRail(s, away * feet / 5280, turnouts);
		return {
			mp: s.mp,
			track: s.track || "main"
		};
	}
	function placeUnits(units, { path = [], head, dir = 1, slack = {}, turnouts, standing = {} }) {
		const locoIdx = Math.max(0, units.findIndex((u) => u.id === "loco"));
		const loco = units[locoIdx];
		if (!loco) return [];
		const locoLen = unitLen(loco.type);
		const fallback = {
			track: head.track,
			mp: head.mp,
			pol: head.pol || 1
		};
		let need = locoLen + 1;
		units.forEach((u) => {
			need += unitLen(u.type) + 1;
		});
		extendPathBack(path, need + 120, turnouts);
		const out = [{
			...loco,
			len: locoLen,
			attached: true,
			mp: head.mp,
			track: head.track,
			pol: head.pol || 1
		}];
		let back = locoLen / 2 + 1;
		for (let i = locoIdx + 1; i < units.length; i++) {
			const u = units[i];
			const len = unitLen(u.type);
			const cut = standing[u.id];
			const centre = back + len / 2 + (slack[u.id] || 0);
			back += len + 1;
			if (cut) {
				out.push(cutUnit(u, len, cut));
				continue;
			}
			const pos = positionAlong(head, -(head.pol || 1), centre, turnouts) || fallback;
			out.push({
				...u,
				len,
				attached: true,
				mp: pos.mp,
				track: pos.track,
				pol: pos.pol,
				away: pos.away,
				flip: pos.flip
			});
		}
		let ahead = locoLen / 2 + 1;
		const front = [];
		for (let i = locoIdx - 1; i >= 0; i--) {
			const u = units[i];
			const len = unitLen(u.type);
			const cut = standing[u.id];
			const centre = ahead + len / 2 + (slack[u.id] || 0);
			ahead += len + 1;
			if (cut) {
				front.unshift(cutUnit(u, len, cut));
				continue;
			}
			const pos = positionAlong(head, head.pol || 1, centre, turnouts) || fallback;
			front.unshift({
				...u,
				len,
				attached: true,
				mp: pos.mp,
				track: pos.track,
				pol: pos.pol,
				away: pos.away,
				flip: pos.flip
			});
		}
		return [...front, ...out];
	}
	var pairKey = (a, b) => [a, b].sort().join("|");
	function touching(a, b, broken) {
		if (trackKey(a.track) !== trackKey(b.track)) return false;
		if (broken && broken.has(pairKey(a.id, b.id))) return false;
		return Math.abs(a.mp - b.mp) * 5280 - (a.len + b.len) / 2 <= TOUCH_FT;
	}
	function standingPiece(placed, id, broken = /* @__PURE__ */ new Set()) {
		const start = placed.find((u) => u.id === id);
		if (!start || start.attached) return [];
		const string = [start];
		let grew = true;
		while (grew) {
			grew = false;
			for (const u of placed) {
				if (u.attached || string.includes(u)) continue;
				if (string.some((s) => touching(s, u, broken))) {
					string.push(u);
					grew = true;
				}
			}
		}
		return string;
	}
	function stringOrder(string, dir) {
		return [...string].sort((a, b) => dir * a.mp - dir * b.mp).map((u) => u.id);
	}
	function consistReach(placed) {
		const i = placed.findIndex((u) => u.id === "loco");
		const loco = placed[i];
		if (!loco) return null;
		let ahead = loco.len / 2;
		let behind = loco.len / 2;
		for (let k = i - 1; k >= 0; k--) {
			if (!placed[k].attached) break;
			ahead += 1 + placed[k].len;
		}
		for (let k = i + 1; k < placed.length; k++) {
			if (!placed[k].attached) break;
			behind += 1 + placed[k].len;
		}
		return {
			loco,
			ahead,
			behind
		};
	}
	function contactsByDirection(placed, equipment, turnouts) {
		const reach = consistReach(placed);
		if (!reach) return [];
		const { loco, ahead, behind } = reach;
		const nose = loco.pol || 1;
		const start = {
			track: loco.track,
			mp: loco.mp
		};
		const walks = [{
			dir: nose,
			end: "front",
			extent: ahead,
			segs: walkRoute(start, nose, turnouts, ahead + 10560)
		}, {
			dir: -nose,
			end: "rear",
			extent: behind,
			segs: walkRoute(start, -nose, turnouts, behind + 10560)
		}];
		const out = [];
		for (const w of walks) {
			const walked = w.segs.reduce((sum, seg) => Math.max(sum, seg.startFt + Math.abs(seg.toMp - seg.fromMp) * 5280), 0);
			if (walked < w.extent + 10560 - 1) out.push({
				gap: Math.max(0, walked - w.extent),
				unitId: null,
				dir: w.dir,
				end: w.end,
				rail: true,
				stop: w.segs.stoppedBy || "end"
			});
			let best = null;
			for (const u of equipment) {
				if (u.attached || u.id === loco.id) continue;
				const d = distanceToUnit(w.segs, u);
				if (d == null) continue;
				const gap = Math.max(0, d - w.extent);
				if (!best || gap < best.gap) best = {
					gap,
					unitId: u.id,
					dir: w.dir,
					end: w.end
				};
			}
			if (best) out.push(best);
		}
		return out;
	}
	// src/lib/switchLine.js
	var OFFSET_OF = Object.fromEntries(SIDE_TRACKS.map((t) => [t.id, t.offsetFt]));
	var offsetOf = (trackId) => trackKey(trackId) == null ? 0 : OFFSET_OF[trackId] ?? 0;
	function diverging(mine, other) {
		if (JUNCTION_TRACK_BY_ID[other.track]) {
			const way = other.end === "lo" ? 1 : -1;
			return [way * other.tangent[0], way * other.tangent[1]];
		}
		const out = offsetOf(other.track) - offsetOf(mine.track);
		return out > 0 ? [0, 1] : out < 0 ? [0, -1] : null;
	}
	var SWITCH_REACH_FT = 1e3;
	function nextTurnout({ track, mp, dir }, skip = null, turnouts = null, maxFt = SWITCH_REACH_FT) {
		let mine = trackKey(track);
		let at = mp;
		let way = dir;
		let walked = 0;
		let best = null;
		for (let guard = 0; guard < 24 && !best; guard++) {
			const node = nextNode(mine, at, way);
			if (!node) return null;
			walked += node.d * 5280;
			if (walked > maxFt) return null;
			if (node.link.kind === "switch" && !(skip && skip(node.link.id))) {
				best = {
					d: walked,
					link: node.link,
					near: node.mine,
					far: node.other
				};
				dir = way;
				break;
			}
			if (!turnouts && node.link.kind === "switch") {
				at = node.mine.mp;
				continue;
			}
			const { open, canEnter, dirAfter } = crossing(node, way, turnouts || {});
			if (open && canEnter) {
				mine = node.other.track;
				at = node.other.mp;
				way = dirAfter;
			} else if (!open && !node.mine.end) at = node.mine.mp;
			else return null;
		}
		if (!best) return null;
		const leave = diverging(best.near, best.far);
		if (!leave) return null;
		const travel = [dir * best.near.tangent[0], dir * best.near.tangent[1]];
		const left = [travel[1], -travel[0]];
		const leavesLeft = leave[0] * left[0] + leave[1] * left[1] > 0;
		return {
			id: best.link.id,
			mp: best.near.mp,
			near: best.near,
			far: best.far,
			dir,
			courses: leavesLeft ? {
				left: "siding",
				right: "main"
			} : {
				left: "main",
				right: "siding"
			}
		};
	}
	function trackWord(trackId) {
		const id = trackKey(trackId);
		if (id == null) return "main";
		if (JUNCTION_TRACK_BY_ID[id]) return "wye";
		if (id.endsWith("lead")) return "lead";
		return SIDE_TRACKS.find((x) => x.id === id)?.kind === "spur" ? "spur" : "siding";
	}
	function passage(next, lined) {
		if (!next) return null;
		const { near, far, dir } = next;
		const over = lined === "siding";
		const dA = [dir * near.tangent[0], dir * near.tangent[1]];
		const inward = far.end === "lo" ? far.tangent : far.end === "hi" ? [-far.tangent[0], -far.tangent[1]] : null;
		const canEnter = !inward || dA[0] * inward[0] + dA[1] * inward[1] > 0;
		const on = trackWord(near.track);
		const other = trackWord(far.track);
		let kind;
		if (near.end) kind = over && canEnter ? "out" : "against";
		else if (canEnter) kind = over ? "diverge" : "straight";
		else kind = over ? "against" : "straight";
		return {
			kind,
			on,
			to: kind === "diverge" || kind === "out" ? other : on,
			other,
			facing: !near.end && canEnter
		};
	}
	// src/lib/switchFouling.js
	var FOUL_FT = 6;
	var SWITCHES = new Map(LINKS.filter((l) => l.kind === "switch").map((l) => [l.id, l]));
	function switchFouled(id, units = [], trainTrack = null) {
		const link = SWITCHES.get(id);
		if (!link) return false;
		const foul = FOUL_FT / 5280;
		return units.some((u) => {
			const track = trackKey(u.attached ? u.track !== void 0 ? u.track : trainTrack : u.track);
			const half = (u.len || 0) / 2 / 5280;
			return [link.a, link.b].some((ep) => trackKey(ep.track) === track && Math.abs(u.mp - ep.mp) <= half + foul);
		});
	}
	// src/data/stationExtras.js
	var STATION_EXTRAS = {
		leicester: [...JUNCTION_TRACKS.map((track) => ({
			kind: "track",
			id: track.id,
			width: track.width,
			points: track.points,
			label: track.label,
			labelAt: track.labelAt,
			rotate: track.rotate,
			anchor: track.anchor,
			bleed: track.bleed
		})), ...JUNCTION_BLEED.map((track) => ({
			kind: "track",
			id: track.id,
			width: track.width,
			points: track.points,
			bleed: true
		}))],
		larrabee: [{
			kind: "mark",
			id: "end-track",
			mp: 13.49,
			dy: 40,
			label: "End of usable track · MP 13.49 (bridge repairs)",
			anchor: "start"
		}]
	};
	// src/data/shorehamSiding.js
	var ANGLED_KNEE = .35;
	// src/lib/turnoutGeometry.js
	var LEAD_MIN = 46;
	var LEAD_MAX = 168;
	var SAMPLES = 10;
	function leadFor(run) {
		return Math.max(LEAD_MIN, Math.min(run * .32, LEAD_MAX));
	}
	function leadOf(t) {
		const dx = Math.sign(t.x2 - t.x1) || 1;
		const run = Math.abs(t.x2 - t.x1);
		return {
			dx,
			run,
			lead: Math.min(leadFor(run), run * (t.kind === "spur" ? .6 : .35))
		};
	}
	function reverseCurve(x0, y0, dx, dy, lead, samples = SAMPLES) {
		if (!dy || !lead) return [{
			x: x0,
			y: y0
		}, {
			x: x0 + dx * lead,
			y: y0 + dy
		}];
		const theta = 2 * Math.atan(Math.abs(dy) / lead);
		const radius = lead / 2 / Math.sin(theta);
		const sgn = Math.sign(dy);
		const half = [];
		for (let i = 0; i <= samples; i++) {
			const phi = theta * i / samples;
			half.push({
				x: x0 + dx * radius * Math.sin(phi),
				y: y0 + sgn * radius * (1 - Math.cos(phi))
			});
		}
		const mx = x0 + dx * lead / 2;
		const my = y0 + dy / 2;
		const out = [...half];
		for (let i = half.length - 2; i >= 0; i--) out.push({
			x: 2 * mx - half[i].x,
			y: 2 * my - half[i].y
		});
		return out;
	}
	function leadCurve(x0, y0, dx, dy, lead, slope = 0, samples = SAMPLES) {
		const x3 = x0 + dx * lead;
		const y3 = y0 + dy;
		if (!lead || !dy) return [{
			x: x0,
			y: y0
		}, {
			x: x3,
			y: y3
		}];
		const h = dx * lead / 3;
		const p0 = {
			x: x0,
			y: y0
		};
		const p1 = {
			x: x0 + h,
			y: y0 + h * slope
		};
		const p2 = {
			x: x3 - h,
			y: y3
		};
		const p3 = {
			x: x3,
			y: y3
		};
		const out = [];
		for (let i = 0; i <= samples; i++) {
			const u = i / samples;
			const v = 1 - u;
			const a = v * v * v;
			const b = 3 * v * v * u;
			const c = 3 * v * u * u;
			const d = u * u * u;
			out.push({
				x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
				y: a * p0.y + b * p1.y + c * p2.y + d * p3.y
			});
		}
		return out;
	}
	function sidingPointsFor(t, mainY) {
		const fromY = t.throatY ?? mainY;
		if (t.kind === "spur" && t.angleDeg) {
			const knee = t.x1 + (t.x2 - t.x1) * ANGLED_KNEE;
			const out = [];
			for (let i = 0; i <= 20; i++) {
				const s = i / 20;
				const a = (1 - s) * (1 - s);
				const b = 2 * s * (1 - s);
				const c = s * s;
				out.push({
					x: a * t.x1 + b * knee + c * t.x2,
					y: (a + b) * fromY + c * t.y
				});
			}
			return out;
		}
		const { dx, lead } = leadOf(t);
		const head = leadCurve(t.x1, fromY, dx, t.y - fromY, lead, t.throatSlope || 0);
		if (t.kind === "spur") {
			head.push({
				x: t.x2,
				y: t.y
			});
			return head;
		}
		head.push({
			x: t.x2 - dx * lead,
			y: t.y
		});
		head.push(...reverseCurve(t.x2 - dx * lead, t.y, dx, mainY - t.y, lead).slice(1));
		return head;
	}
	function slopeAtX(pts, x) {
		if (!pts || pts.length < 2) return 0;
		for (let i = 1; i < pts.length; i++) {
			const a = pts[i - 1];
			const b = pts[i];
			if (x >= Math.min(a.x, b.x) && x <= Math.max(a.x, b.x)) {
				const span = b.x - a.x;
				return Math.abs(span) < 1e-4 ? 0 : (b.y - a.y) / span;
			}
		}
		return 0;
	}
	function yAtX(pts, x) {
		if (!pts || pts.length < 2) return null;
		const lo = Math.min(pts[0].x, pts[pts.length - 1].x);
		const hi = Math.max(pts[0].x, pts[pts.length - 1].x);
		if (x < lo || x > hi) return null;
		for (let i = 1; i < pts.length; i++) {
			const a = pts[i - 1];
			const b = pts[i];
			if (x >= Math.min(a.x, b.x) && x <= Math.max(a.x, b.x)) {
				const span = b.x - a.x;
				if (Math.abs(span) < 1e-4) return a.y;
				return a.y + (b.y - a.y) * ((x - a.x) / span);
			}
		}
		return pts[pts.length - 1].y;
	}
	var FT_PER_MI = 5280;
	var SIDING_LEVEL_FT = 28;
	var FIRST_LEVEL_FT = 34;
	var TURNOUT_WINDOW_MP = .25;
	var STATION_GROUNDS = {
		leicester: [{
			kind: "depot",
			name: "Leicester Junction station",
			mp: -387 / FT_PER_MI,
			side: "south",
			w: 40,
			d: 78,
			dy: 601,
			onT: true
		}, {
			kind: "coal",
			name: "Coal shed",
			mp: .05 - LJ_SHIFT_MP,
			side: "south",
			w: 46,
			d: 22,
			dy: 85
		}],
		whiting: [
			{
				kind: "depot",
				name: "Whiting station",
				mp: STATIONS.whiting.mp,
				side: "north",
				w: 80,
				d: 28
			},
			{
				kind: "freight",
				name: "Freight house",
				mp: 2.97,
				side: "south",
				w: 64,
				d: 26
			},
			{
				kind: "creamery",
				name: "Crosby Feed",
				mp: 2.828,
				side: "south",
				w: 96,
				d: 32
			},
			{
				kind: "creamery",
				name: "Whiting Creamery",
				mp: 2.888,
				side: "south",
				w: 104,
				d: 34
			}
		],
		shoreham: [
			{
				kind: "depot",
				name: "Shoreham station",
				mp: STATIONS.shoreham.mp,
				side: "north",
				w: 78,
				d: 28,
				dy: -51
			},
			{
				kind: "freight",
				name: "Freight house",
				mp: 5.83,
				side: "south",
				w: 64,
				d: 26
			},
			{
				kind: "creamery",
				name: "Shoreham creamery",
				mp: 5.75,
				side: "south",
				w: 104,
				d: 34
			}
		],
		orwell: [
			{
				kind: "depot",
				name: "Orwell station",
				mp: STATIONS.orwell.mp,
				side: "south",
				w: 78,
				d: 28,
				dy: 23
			},
			{
				kind: "freight",
				name: "Freight house",
				mp: 8.16,
				side: "north",
				w: 64,
				d: 26
			},
			{
				kind: "creamery",
				name: "Orwell creamery",
				mp: 8.1,
				side: "north",
				w: 104,
				d: 34
			},
			{
				kind: "freight",
				name: "Orwell Feed",
				mp: 8.03,
				side: "south",
				w: 64,
				d: 26
			}
		],
		houghs: [
			{
				kind: "depot",
				name: "Hough's Crossing station",
				mp: STATIONS.houghs.mp,
				side: "north",
				w: 66,
				d: 24
			},
			{
				kind: "coal",
				name: "Coal shed",
				mp: 10.1322,
				side: "south",
				w: 46,
				d: 22
			},
			{
				kind: "creamery",
				name: "Huff's Crossing Creamery",
				mp: 10.18,
				side: "south",
				w: 104,
				d: 34
			}
		],
		larrabee: [
			{
				kind: "depot",
				name: "Larrabee's Point station",
				mp: STATIONS.larrabee.mp,
				side: "north",
				w: 76,
				d: 28,
				dy: -58,
				style: "larrabee",
				label: false
			},
			{
				kind: "turn",
				name: "Turntable",
				mp: 13.4636,
				side: "north",
				d: 50,
				dy: -101.5,
				yawDeg: -40
			},
			{
				kind: "freight",
				name: "Lake Champlain Fuels",
				mp: 13.334,
				side: "south",
				w: 96,
				d: 30
			},
			{
				kind: "creamery",
				name: "Lakeshore creamery",
				mp: 13.365,
				side: "south",
				w: 104,
				d: 34
			}
		],
		ticonderoga: [{
			kind: "depot",
			name: "Fort Ticonderoga station",
			mp: STATIONS.ticonderoga.mp,
			side: "north",
			w: 80,
			d: 28
		}, {
			kind: "freight",
			name: "D&H interchange freight house",
			mp: STATIONS.ticonderoga.mp + .025,
			side: "north",
			w: 74,
			d: 28
		}]
	};
	function stationTracks(stationKey) {
		const station = STATIONS[stationKey];
		if (!station) return [];
		const levels = {
			north: 0,
			south: 0
		};
		const drawn = [];
		const xOf = (mp) => (station.mp - mp) * FT_PER_MI;
		SIDE_TRACKS.filter((track) => {
			return (track.kind === "spur" ? [track.switchMp, track.endMp] : track.switchMps).some((mp) => Math.abs(mp - station.mp) <= TURNOUT_WINDOW_MP);
		}).forEach((track) => {
			const mps = track.kind === "spur" ? [track.switchMp, track.endMp] : track.switchMps;
			const eastMp = Math.min(...mps);
			const westMp = Math.max(...mps);
			const level = levels[track.side] = levels[track.side] + 1;
			const parent = track.offOf ? drawn.find((t) => t.id === track.offOf) : null;
			const throatX = xOf(track.kind === "spur" ? track.switchMp : eastMp);
			const parentPts = parent ? sidingPointsFor(parent, 270) : null;
			const onParent = parentPts ? yAtX(parentPts, throatX) : null;
			const throatY = onParent != null ? onParent : parent ? parent.y : null;
			const throatSlope = parentPts ? slopeAtX(parentPts, throatX) : 0;
			const angledOff = track.angleDeg ? Math.abs(xOf(track.endMp) - throatX) * (1 - ANGLED_KNEE) * Math.tan(track.angleDeg * Math.PI / 180) / .85 : 0;
			drawn.push({
				id: track.id,
				kind: track.kind,
				side: track.side,
				parentId: track.offOf || null,
				angleDeg: track.angleDeg || 0,
				y: angledOff ? 270 + (track.side === "north" ? -angledOff : angledOff) : track.side === "north" ? 236 - (level - 1) * SIDING_LEVEL_FT : 304 + (level - 1) * SIDING_LEVEL_FT,
				x1: throatX,
				x2: xOf(track.kind === "spur" ? track.endMp : westMp),
				throatY,
				throatSlope,
				mpRange: [eastMp, westMp],
				label: track.kind === "siding" ? "Siding" : "Spur",
				switches: track.kind === "spur" ? [{
					id: `${track.id}-switch`,
					x: throatX,
					y: throatY ?? 270
				}] : [{
					id: `${track.id}-east`,
					x: throatX,
					y: 270
				}, {
					id: `${track.id}-west`,
					x: xOf(westMp),
					y: 270
				}]
			});
		});
		return drawn;
	}
	var PLATFORM_FT = 23;
	function stationBuildings(stationKey) {
		const station = STATIONS[stationKey];
		const tracks = stationTracks(stationKey);
		const levelsOn = (side) => tracks.filter((t) => t.side === side).length;
		return (STATION_GROUNDS[stationKey] || []).map((b) => {
			const w = b.w || 60;
			const d = b.d || 24;
			const levels = levelsOn(b.side);
			const front = (levels ? FIRST_LEVEL_FT + (levels - 1) * SIDING_LEVEL_FT : 0) + PLATFORM_FT;
			return {
				...b,
				w,
				d,
				x: (station.mp - b.mp) * FT_PER_MI,
				y: b.dy != null ? 270 + b.dy : b.side === "north" ? 270 - front - d : 270 + front
			};
		});
	}
	// src/lib/three3d/junctionWorld.js
	var FT$6 = 5280;
	var BRANCH_JOIN_MP = .35;
	var DIVERGE_MP = .068;
	var NORTH_CONNECTION_MAIN = [43.86203423284785, -73.15245520147174];
	var cubic = (a, b, c, d, t) => {
		const u = 1 - t;
		return {
			x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
			z: u * u * u * a.z + 3 * u * u * t * b.z + 3 * u * t * t * c.z + t * t * t * d.z
		};
	};
	function measured(fn, n = 400) {
		const pts = [];
		const s = [0];
		for (let i = 0; i <= n; i++) {
			pts.push(fn(i / n));
			if (i) s.push(s[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
		}
		const length = s[n];
		const at = (d) => {
			const t = Math.max(0, Math.min(length, d));
			let lo = 0;
			let hi = n;
			while (hi - lo > 1) {
				const mid = lo + hi >> 1;
				if (s[mid] <= t) lo = mid;
				else hi = mid;
			}
			const k = s[hi] - s[lo] ? (t - s[lo]) / (s[hi] - s[lo]) : 0;
			const a = pts[lo];
			const b = pts[hi];
			const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
			return {
				x: a.x + (b.x - a.x) * k,
				z: a.z + (b.z - a.z) * k,
				tx: (b.x - a.x) / len,
				tz: (b.z - a.z) / len
			};
		};
		return {
			length,
			at,
			pts
		};
	}
	function buildJunctionWorld(rawCentre, toWorld) {
		let raw = CONNECTING_RAILROADS.find((r) => r.name === "Rutland Railroad").positions.map(toWorld);
		if (raw[0].z > raw[raw.length - 1].z) raw = raw.reverse();
		const dense = [raw[0]];
		for (let i = 1; i < raw.length; i++) {
			const a = raw[i - 1];
			const b = raw[i];
			const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 10));
			for (let k = 1; k <= n; k++) dense.push({
				x: a.x + (b.x - a.x) * k / n,
				z: a.z + (b.z - a.z) * k / n
			});
		}
		const W = 15;
		const smooth = dense.map((_, i) => {
			let x = 0;
			let z = 0;
			let c = 0;
			for (let k = Math.max(0, i - W); k <= Math.min(dense.length - 1, i + W); k++) {
				x += dense[k].x;
				z += dense[k].z;
				c++;
			}
			return {
				x: x / c,
				z: z / c
			};
		});
		const n = smooth.length;
		const cx = smooth.reduce((t, p) => t + p.x, 0) / n;
		const cz = smooth.reduce((t, p) => t + p.z, 0) / n;
		let sxx = 0;
		let sxz = 0;
		let szz = 0;
		smooth.forEach((p) => {
			sxx += (p.x - cx) ** 2;
			sxz += (p.x - cx) * (p.z - cz);
			szz += (p.z - cz) ** 2;
		});
		const ang = .5 * Math.atan2(2 * sxz, sxx - szz);
		let ux = Math.cos(ang);
		let uz = Math.sin(ang);
		if (uz < 0) {
			ux = -ux;
			uz = -uz;
		}
		const proj = smooth.map((p) => (p.x - cx) * ux + (p.z - cz) * uz);
		const s0 = Math.min(...proj);
		const s1 = Math.max(...proj);
		const rut = measured((t) => {
			const d = s0 + (s1 - s0) * t;
			return {
				x: cx + ux * d,
				z: cz + uz * d
			};
		}, 8);
		const along = (q) => {
			let best = 0;
			let bd = Infinity;
			for (let d = 0; d <= rut.length; d += 5) {
				const p = rut.at(d);
				const dd = Math.hypot(p.x - q.x, p.z - q.z);
				if (dd < bd) {
					bd = dd;
					best = d;
				}
			}
			return best;
		};
		const beside = (d, west) => {
			const p = rut.at(d);
			return {
				x: p.x - p.tz * west,
				z: p.z + p.tx * west,
				tx: p.tx,
				tz: p.tz
			};
		};
		const dK = along(rawCentre(DIVERGE_MP));
		const dN = along(toWorld(NORTH_CONNECTION_MAIN));
		const end = rawCentre(BRANCH_JOIN_MP);
		const k0 = beside(dK, 28);
		const reach = Math.hypot(end.x - k0.x, end.z - k0.z) * .42;
		return {
			rut,
			beside,
			dK,
			dN,
			curve: measured((t) => cubic(k0, {
				x: k0.x - k0.tx * reach,
				z: k0.z - k0.tz * reach
			}, {
				x: end.x - end.tx * reach,
				z: end.z - end.tz * reach
			}, end, t)),
			along
		};
	}
	function layJunction(rawCentre, toWorld, { branchEastMp, wyeNorthMp }) {
		const g = buildJunctionWorld(rawCentre, toWorld);
		const besideFt = (BRANCH_JOIN_MP - branchEastMp) * FT$6 - g.curve.length;
		const dQ = g.dK + besideFt;
		const dS = dQ + 150;
		const branchAt = (mp) => {
			const d = (mp - branchEastMp) * FT$6;
			if (d <= besideFt) {
				const p = g.beside(dQ - d, 28);
				return {
					x: p.x,
					z: p.z,
					tx: -p.tx,
					tz: -p.tz
				};
			}
			return g.curve.at(d - besideFt);
		};
		const wyeS = measured((t) => {
			const e = t * t * (3 - 2 * t);
			return g.beside(dS - t * 150, 14 + 14 * e);
		});
		const n0 = g.beside(g.dN, 14);
		const n3 = branchAt(wyeNorthMp);
		const nReach = Math.hypot(n3.x - n0.x, n3.z - n0.z) * .5;
		const wyeN = measured((t) => cubic(n0, {
			x: n0.x + n0.tx * nReach,
			z: n0.z + n0.tz * nReach
		}, {
			x: n3.x - n3.tx * nReach,
			z: n3.z - n3.tz * nReach
		}, n3, t));
		return {
			...g,
			dQ,
			dS,
			besideFt,
			branchAt,
			wyeS,
			wyeN,
			switchSpacingFt: dS - g.dN
		};
	}
	// src/lib/planTrack.js
	var sidingPoints = (t) => sidingPointsFor(t, 270);
	function centerAt(pts, x) {
		if (!pts || pts.length < 2) return null;
		const lo = Math.min(pts[0].x, pts[pts.length - 1].x);
		const hi = Math.max(pts[0].x, pts[pts.length - 1].x);
		if (x < lo || x > hi) return null;
		const yAt = (px) => {
			const cx = Math.min(hi, Math.max(lo, px));
			for (let i = 1; i < pts.length; i++) {
				const a = pts[i - 1];
				const b = pts[i];
				if (cx >= Math.min(a.x, b.x) && cx <= Math.max(a.x, b.x)) {
					const span = b.x - a.x;
					if (Math.abs(span) < 1e-4) return a.y;
					return a.y + (b.y - a.y) * ((cx - a.x) / span);
				}
			}
			return pts[pts.length - 1].y;
		};
		const y = yAt(x);
		const ahead = yAt(x + 6);
		const behind = yAt(x - 6);
		return {
			y,
			angle: Math.atan2(ahead - behind, 12) * 180 / Math.PI
		};
	}
	function pointAtFraction(pts, f) {
		if (!pts || pts.length < 2) return null;
		const segs = [];
		let total = 0;
		for (let i = 1; i < pts.length; i++) {
			const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
			segs.push(len);
			total += len;
		}
		let target = Math.max(0, Math.min(1, f)) * total;
		for (let i = 1; i < pts.length; i++) {
			const seg = segs[i - 1];
			const a = pts[i - 1];
			const b = pts[i];
			if (target <= seg || i === pts.length - 1) {
				const t = seg ? Math.max(0, Math.min(1, target / seg)) : 0;
				return {
					x: a.x + (b.x - a.x) * t,
					y: a.y + (b.y - a.y) * t,
					angle: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI
				};
			}
			target -= seg;
		}
		return {
			x: pts[0].x,
			y: pts[0].y,
			angle: 0
		};
	}
	// src/lib/planRail.js
	function buildRail({ junction, side, stationMp, underY = 270 }) {
		if (junction) {
			const pts = junction.points.map(([x, dy]) => ({
				x,
				y: 270 + dy
			}));
			const span = junction.mp1 - junction.mp0;
			return {
				pts,
				at: (mp) => {
					const f = span ? (mp - junction.mp0) / span : 0;
					const pos = pointAtFraction(pts, f);
					if (!pos) return {
						x: pts[0].x,
						y: pts[0].y,
						angle: 0
					};
					if (f >= 0 && f <= 1) return pos;
					const dist = (f < 0 ? -f : f - 1) * junction.drawnFt;
					const rad = pos.angle * Math.PI / 180;
					const way = f < 0 ? -1 : 1;
					return {
						x: pos.x + Math.cos(rad) * dist * way,
						y: pos.y + Math.sin(rad) * dist * way,
						angle: pos.angle
					};
				}
			};
		}
		const pts = side ? sidingPoints(side) : null;
		return {
			pts,
			at: (mp) => {
				const x = (stationMp - mp) * FT_PER_MI;
				const pos = pts ? centerAt(pts, x) : null;
				return {
					x,
					y: pos ? pos.y : underY,
					angle: pos ? pos.angle : 0
				};
			}
		};
	}
	// src/lib/three3d/worldPath.js
	var FT$5 = 5280;
	var FT_PER_DEG = 364e3;
	var STEP_FT$1 = 5;
	var SMOOTH = 30;
	var LO = Math.min(TRACK_MIN_MP, -.3) - .2;
	var HI = Math.max(TRACK_MAX_MP, 13.6) + .4;
	var ORIGIN = trackPointAt(7);
	var COS = Math.cos(ORIGIN.lat * Math.PI / 180);
	var N = Math.ceil((HI - LO) * FT$5 / STEP_FT$1) + 1;
	var CX = new Float64Array(N);
	var CZ = new Float64Array(N);
	var TX = new Float64Array(N);
	var TZ = new Float64Array(N);
	{
		const rx = new Float64Array(N);
		const rz = new Float64Array(N);
		for (let i = 0; i < N; i++) {
			const p = trackPointAt(LO + i * STEP_FT$1 / FT$5);
			rx[i] = (p.lng - ORIGIN.lng) * FT_PER_DEG * COS;
			rz[i] = -(p.lat - ORIGIN.lat) * FT_PER_DEG;
		}
		const px = new Float64Array(N + 1);
		const pz = new Float64Array(N + 1);
		for (let i = 0; i < N; i++) {
			px[i + 1] = px[i] + rx[i];
			pz[i + 1] = pz[i] + rz[i];
		}
		for (let i = 0; i < N; i++) {
			const a = Math.max(0, i - SMOOTH);
			const b = Math.min(N - 1, i + SMOOTH);
			CX[i] = (px[b + 1] - px[a]) / (b - a + 1);
			CZ[i] = (pz[b + 1] - pz[a]) / (b - a + 1);
		}
		for (let i = 0; i < N; i++) {
			const a = Math.max(0, i - 2);
			const b = Math.min(N - 1, i + 2);
			const dx = CX[b] - CX[a];
			const dz = CZ[b] - CZ[a];
			const len = Math.hypot(dx, dz) || 1;
			TX[i] = dx / len;
			TZ[i] = dz / len;
		}
	}
	function tracedCentre(mp) {
		const f = Math.max(0, Math.min(N - 1.001, (mp - LO) * FT$5 / STEP_FT$1));
		const i = Math.floor(f);
		const t = f - i;
		let x = CX[i] + (CX[i + 1] - CX[i]) * t;
		let z = CZ[i] + (CZ[i + 1] - CZ[i]) * t;
		const tx = TX[i] + (TX[i + 1] - TX[i]) * t;
		const tz = TZ[i] + (TZ[i + 1] - TZ[i]) * t;
		const len = Math.hypot(tx, tz) || 1;
		const over = mp < LO ? mp - LO : mp > HI ? mp - HI : 0;
		if (over) {
			x += tx / len * over * FT$5;
			z += tz / len * over * FT$5;
		}
		return {
			x,
			z,
			tx: tx / len,
			tz: tz / len
		};
	}
	var toWorldLatLng = ([lat, lng]) => ({
		x: (lng - ORIGIN.lng) * FT_PER_DEG * COS,
		z: -(lat - ORIGIN.lat) * FT_PER_DEG
	});
	var JUNCTION = layJunction(tracedCentre, toWorldLatLng, {
		branchEastMp: BRANCH_EAST_MP,
		wyeNorthMp: WYE_N_BRANCH_MP
	});
	function centre(mp) {
		if (mp < .35) return JUNCTION.branchAt(mp);
		return tracedCentre(mp);
	}
	var rutlandFt = (mp) => JUNCTION.dS - (mp - T_MP_SOUTH_SWITCH) * FT$5;
	var T_MERGE_AT = () => JUNCTION.dS + T_MERGE_FT_SOUTH;
	function tOffset(ft) {
		const t = Math.max(0, Math.min(1, (T_MERGE_AT() - ft) / 130));
		return 14 * t * t * (3 - 2 * t);
	}
	function crossoverOffset(mp) {
		const t = Math.max(0, Math.min(1, (mp - CROSSOVER_MP[0]) / (CROSSOVER_MP[1] - CROSSOVER_MP[0])));
		return 14 * (1 - t * t * (3 - 2 * t));
	}
	function junctionPoint(trackId, mp) {
		const track = JUNCTION_TRACK_BY_ID[trackId];
		if (trackId === "lj-t" || trackId === "lj-ml" || trackId === "lj-x") {
			const ft = rutlandFt(mp);
			const off = trackId === "lj-t" ? tOffset(ft) : trackId === "lj-x" ? crossoverOffset(mp) : 0;
			const p = JUNCTION.beside(ft, off);
			return {
				x: p.x,
				z: p.z,
				tx: -p.tx,
				tz: -p.tz
			};
		}
		const curve = trackId === "lj-wye-s" ? JUNCTION.wyeS : JUNCTION.wyeN;
		const f = fractionAtMp(track, mp);
		const p = curve.at(f * curve.length);
		const over = f < 0 ? f * curve.length : f > 1 ? (f - 1) * curve.length : 0;
		return {
			x: p.x + p.tx * over,
			z: p.z + p.tz * over,
			tx: p.tx,
			tz: p.tz
		};
	}
	function junctionBeside(trackId, mp, westFt = 0) {
		const p = JUNCTION.beside(rutlandFt(mp), (trackId === "lj-t" ? 14 : 0) + westFt);
		return {
			x: p.x,
			z: p.z,
			tx: -p.tx,
			tz: -p.tz
		};
	}
	JUNCTION.beside(JUNCTION.dS + 528, 14);
	JUNCTION.dS + 1056;
	JUNCTION.dS + T_MERGE_FT_SOUTH + 25 + 60;
	function squeeze(lat) {
		const a = Math.abs(lat);
		const r = a <= 34 ? a * 14 / 34 : 14 + (a - 34) * .85;
		return Math.sign(lat) * r;
	}
	function world(mp, lat = 0, squeezed = true) {
		const c = centre(mp);
		const l = squeezed ? squeeze(lat) : lat;
		return {
			x: c.x + l * c.tz,
			z: c.z - l * c.tx,
			tx: c.tx,
			tz: c.tz
		};
	}
	var rails = /* @__PURE__ */ new Map();
	function railOf(trackId) {
		if (rails.has(trackId)) return rails.get(trackId);
		let made = null;
		const junction = JUNCTION_TRACK_BY_ID[trackId];
		if (junction) made = {
			stationMp: STATIONS.leicester.mp,
			rail: buildRail({
				junction,
				stationMp: STATIONS.leicester.mp
			})
		};
		else {
			const keys = Object.keys(STATIONS);
			for (const key of keys) {
				const tracks = stationTracks(key);
				const t = tracks.find((tr) => tr.id === trackId);
				if (!t) continue;
				const parent = t.parentId ? tracks.find((tr) => tr.id === t.parentId) : null;
				made = {
					stationMp: STATIONS[key].mp,
					rail: buildRail({
						side: t,
						stationMp: STATIONS[key].mp,
						underY: parent ? parent.y : 270
					})
				};
				break;
			}
		}
		rails.set(trackId, made);
		return made;
	}
	function planPoint(trackId, mp) {
		if (!trackId || trackId === "main") return {
			mp,
			lat: 0
		};
		const r = railOf(trackId);
		if (!r) return {
			mp,
			lat: 0
		};
		const p = r.rail.at(mp);
		return {
			mp: r.stationMp - p.x / FT$5,
			lat: p.y - 270
		};
	}
	function onTrack(trackId, mp) {
		if (trackId && JUNCTION_TRACK_BY_ID[trackId]) return junctionPoint(trackId, mp);
		const p = planPoint(trackId, mp);
		return world(p.mp, p.lat);
	}
	function sideTrackLines() {
		const out = [];
		const seen = /* @__PURE__ */ new Set();
		Object.keys(STATIONS).forEach((key) => {
			stationTracks(key).forEach((t) => {
				if (seen.has(t.id)) return;
				seen.add(t.id);
				const r = railOf(t.id);
				if (!r || !r.rail.pts) return;
				out.push({
					id: t.id,
					pts: r.rail.pts.map((p) => ({
						mp: r.stationMp - p.x / FT$5,
						lat: p.y - 270
					}))
				});
			});
		});
		return out;
	}
	// src/lib/switchStands.js
	function stationSwitchName(key, trackId, switchId, kind) {
		const st = STATIONS[key];
		const what = kind === "spur" ? "spur" : trackId.startsWith(`${key}-`) ? trackId.slice(key.length + 1) : trackId;
		const end = switchId.endsWith("-east") ? "east end" : switchId.endsWith("-west") ? "west end" : null;
		return `${st.name} ${what.replace(/-/g, " ")}${end ? `, ${end}` : ""}`;
	}
	var cache = null;
	function switchStands() {
		if (cache) return cache;
		const out = [];
		Object.keys(STATIONS).forEach((key) => {
			const st = STATIONS[key];
			stationTracks(key).forEach((t) => t.switches.forEach((s) => {
				const away = t.side === "north" ? 1 : -1;
				const lat = squeeze((s.y ?? 270) - 270) + away * 7.5;
				out.push({
					id: s.id,
					name: stationSwitchName(key, t.id, s.id, t.kind),
					...world(st.mp - s.x / FT$5, lat, false)
				});
			}));
		});
		const tMp = (id) => {
			const link = JUNCTION_LINKS.find((l) => l.id === id);
			const t = JUNCTION_TRACK_BY_ID[link.a.track];
			return t.mp0 + (t.mp1 - t.mp0) * link.a.f;
		};
		const WORLD_AT = {
			"lj-t-south": () => junctionBeside("lj-t", tMp("lj-t-south") - 16 / FT$5, 8),
			"lj-t-north": () => junctionBeside("lj-t", tMp("lj-t-north") + 16 / FT$5, 8),
			"lj-wye-n": () => world(WYE_N_BRANCH_MP, 20, false)
		};
		JUNCTION_SWITCHES.forEach((s) => {
			if (!WORLD_AT[s.id]) return;
			out.push({
				id: s.id,
				name: `Leicester Junction ${s.name.charAt(0).toLowerCase()}${s.name.slice(1)}`,
				...WORLD_AT[s.id]()
			});
		});
		cache = out;
		return out;
	}
	function standById(id) {
		return switchStands().find((s) => s.id === id) || null;
	}
	// src/data/turnouts.js
	var STATION_KEYS$1 = Object.keys(STATIONS);
	function nearestStationKey$1(mp) {
		return STATION_KEYS$1.reduce((best, key) => Math.abs(STATIONS[key].mp - mp) < Math.abs(STATIONS[best].mp - mp) ? key : best, STATION_KEYS$1[0]);
	}
	var SIDE_TURNOUTS = SIDE_TRACKS.flatMap((track) => {
		return (track.kind === "spur" ? [{
			id: `${track.id}-switch`,
			end: "switch",
			mp: track.switchMp
		}] : track.switchMps.map((mp, i) => ({
			id: `${track.id}-${i === 0 ? "east" : "west"}`,
			end: i === 0 ? "east" : "west",
			mp
		}))).map((point) => {
			const station = nearestStationKey$1(point.mp);
			return {
				id: point.id,
				mp: point.mp,
				station,
				trackId: track.id,
				kind: track.kind,
				name: `${STATIONS[station].name} ${track.kind} · ${point.end} switch`
			};
		});
	});
	var JUNCTION_TURNOUTS = JUNCTION_SWITCHES.map((sw) => ({
		id: sw.id,
		mp: sw.mp,
		station: "leicester",
		trackId: "lj-t",
		kind: "switch",
		diverging: sw.diverging,
		junction: true,
		name: `Leicester Junction · ${sw.name}`
	}));
	var TURNOUTS = [...SIDE_TURNOUTS, ...JUNCTION_TURNOUTS];
	var WYE_LINED = /* @__PURE__ */ new Set(["lj-t-south"]);
	function initTurnouts() {
		return Object.fromEntries(TURNOUTS.map((t) => [t.id, WYE_LINED.has(t.id) ? "siding" : "main"]));
	}
	// src/lib/three3d/railPoint.js
	var JOINS = /* @__PURE__ */ new Map();
	LINKS.forEach((l) => [l.a, l.b].forEach((e) => {
		if (!JOINS.has(e.track)) JOINS.set(e.track, []);
		JOINS.get(e.track).push(e.mp);
	}));
	var joinBetween = (track, a, b) => {
		const lo = Math.min(a, b) - 1e-9;
		const hi = Math.max(a, b) + 1e-9;
		return (JOINS.get(track) || []).some((mp) => mp >= lo && mp <= hi);
	};
	function railPoint(u, ft, turnouts) {
		if (u.place) {
			const p = u.place(ft);
			return onTrack(p.track, p.mp);
		}
		const track = trackKey(u.track);
		const pol = u.pol || 1;
		const to = u.mp + pol * ft / FT$5;
		if (!turnouts || !ft || !joinBetween(track, u.mp, to)) return onTrack(track, to);
		const s = {
			track,
			mp: u.mp,
			pol: 1,
			v: 1
		};
		moveAlongRail(s, pol * ft / FT$5, turnouts);
		if (!s.v) return onTrack(track, to);
		return onTrack(s.track, s.mp);
	}
	function tailEnd(tail, from, others, turnouts) {
		const half = (tail.len || 40) / 2;
		const mid = railPoint(tail, 0, turnouts);
		const far = [half, -half].map((ft) => railPoint(tail, ft, turnouts)).reduce((a, b) => Math.hypot(a.x - from.x, a.z - from.z) >= Math.hypot(b.x - from.x, b.z - from.z) ? a : b);
		const l = Math.hypot(far.x - mid.x, far.z - mid.z) || 1;
		const ax = (far.x - mid.x) / l;
		const az = (far.z - mid.z) / l;
		return {
			x: far.x,
			z: far.z,
			ax,
			az,
			gap: gapBeyond({
				x: far.x,
				z: far.z,
				ax,
				az
			}, others, turnouts)
		};
	}
	function gapBeyond({ x, z, ax, az }, others, turnouts) {
		let gap = Infinity;
		others.forEach((u) => {
			const half = (u.len || 40) / 2;
			[half, -half].forEach((ft) => {
				const p = railPoint(u, ft, turnouts);
				const d = (p.x - x) * ax + (p.z - z) * az;
				const off = Math.abs((p.x - x) * az - (p.z - z) * ax);
				if (d > -3 && d < 90 && off < 5 + d * .06) gap = Math.min(gap, Math.max(0, d));
			});
		});
		return gap;
	}
	var tailLift = (gap) => Math.max(0, Math.min(1, 1 - (gap - 8) / 40));
	// src/lib/stationProximity.js
	var STATION_AREA_PAD_MP = .05;
	function nearestStationKey(mp) {
		const keys = Object.keys(STATIONS);
		return keys.reduce((best, key) => Math.abs(STATIONS[key].mp - mp) < Math.abs(STATIONS[best].mp - mp) ? key : best, keys[0]);
	}
	function yardExtent(key) {
		const station = STATIONS[key];
		const mps = [station.mp];
		for (const t of SIDE_TRACKS) {
			const ends = t.switchMps || [t.switchMp, t.endMp].filter((m) => m != null);
			for (const m of ends) if (nearestStationKey(m) === key) mps.push(m);
		}
		for (const item of STATION_EXTRAS[key] || []) for (const [x] of item.points || []) mps.push(station.mp - x / 5280);
		if (key === "leicester") {
			for (const track of JUNCTION_TRACKS) if (track.id.startsWith("lj-wye")) mps.push(track.mp0, track.mp1);
		}
		return {
			lo: Math.min(...mps) - STATION_AREA_PAD_MP,
			hi: Math.max(...mps) + STATION_AREA_PAD_MP
		};
	}
	var STATION_AREAS = Object.keys(STATIONS).map((key) => ({
		key,
		station: STATIONS[key],
		...yardExtent(key)
	}));
	function stationInDetailRange(mp, trainMp = 0) {
		const lo = mp - trainMp;
		const hi = mp + trainMp;
		let best = null;
		for (const area of STATION_AREAS) {
			if (hi < area.lo || lo > area.hi) continue;
			const gap = mp < area.lo ? area.lo - mp : mp > area.hi ? mp - area.hi : 0;
			if (!best || gap < best.gap) best = {
				key: area.key,
				station: area.station,
				gap
			};
		}
		return best;
	}
	// src/lib/spotPlacement.js
	var SPOT_FOR = {
		milk: ["creamery", "freight"],
		boxcar: ["freight", "creamery"],
		tank: ["coal", "water"],
		hopper: ["coal"],
		gondola: ["coal"],
		flat: ["freight"],
		combine: ["depot"],
		caboose: ["depot"]
	};
	var GAP_FT$2 = 8;
	var END_CLEAR_FT = 12;
	var rangeOf = (t) => [Math.min(t.x1, t.x2), Math.max(t.x1, t.x2)];
	function clearRange(t) {
		if (t.id === "main") return rangeOf(t);
		const { dx, lead } = leadOf(t);
		const throatFrog = t.x1 + dx * lead;
		const farFrog = t.kind === "siding" ? t.x2 - dx * lead : t.x2;
		const lo = Math.min(throatFrog, farFrog);
		const hi = Math.max(throatFrog, farFrog);
		return hi - lo > 1 ? [lo, hi] : rangeOf(t);
	}
	var spans$1 = (t, x) => {
		const [lo, hi] = clearRange(t);
		return x >= lo && x <= hi;
	};
	var gapTo = (t, x) => {
		const [lo, hi] = clearRange(t);
		return x < lo ? lo - x : x > hi ? x - hi : 0;
	};
	var mainLine$1 = {
		id: "main",
		kind: "siding",
		side: "north",
		y: 270,
		x1: 620,
		x2: -620,
		throatY: 270
	};
	function placeOf$1(stationKey, spot) {
		const track = SIDE_TRACKS.find((t) => {
			const mps = t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps;
			return spot.mp >= Math.min(...mps) && spot.mp <= Math.max(...mps);
		});
		const side = track ? track.side : "north";
		return {
			name: spot.name,
			kind: "spot",
			mp: spot.mp,
			side,
			x: (STATIONS[stationKey].mp - spot.mp) * FT_PER_MI,
			y: side === "north" ? 230 : 310,
			w: 0,
			d: 0
		};
	}
	function industryFor(stationKey, buildings, car) {
		const billed = car.origin === stationKey && car.status !== "delivered" ? car.originIndustry : car.destIndustry;
		const named = STATIONS[stationKey] && STATIONS[stationKey].industry;
		for (const name of [billed, named]) {
			if (!name) continue;
			const hit = buildings.find((b) => b.name.toLowerCase() === name.toLowerCase());
			if (hit) return hit;
			const spot = (STATION_INDUSTRIES[stationKey] || []).find((i) => i.name.toLowerCase() === name.toLowerCase());
			if (spot) return placeOf$1(stationKey, spot);
		}
		const kinds = SPOT_FOR[car.type] || [];
		return buildings.find((b) => kinds.includes(b.kind)) || null;
	}
	function industryMp(stationKey, car) {
		if (!stationKey || !car) return null;
		const hit = industryFor(stationKey, stationBuildings(stationKey), {
			...car,
			status: "delivered"
		});
		return hit && hit.mp != null ? hit.mp : null;
	}
	function spotCars(stationKey, tracks = [], cars = []) {
		if (cars.length === 0) return [];
		const buildings = stationBuildings(stationKey);
		const yard = tracks.length ? tracks : [mainLine$1];
		const house = yard.find((t) => t.kind === "siding") || yard[0];
		const byTrack = /* @__PURE__ */ new Map();
		cars.forEach((car) => {
			const spec = TOPDOWN[car.type];
			const len = spec ? spec.ft : 40;
			const industry = industryFor(stationKey, buildings, car);
			let track = house;
			let target = null;
			if (industry) {
				const sameSide = yard.filter((t) => t.side === industry.side);
				const pool = sameSide.length ? sameSide : yard;
				track = pool.find((t) => spans$1(t, industry.x)) || yard.find((t) => spans$1(t, industry.x)) || pool.reduce((a, b) => gapTo(a, industry.x) <= gapTo(b, industry.x) ? a : b);
				target = industry.x;
			}
			if (target == null) {
				const [lo, hi] = clearRange(track);
				target = (lo + hi) / 2;
			}
			if (!byTrack.has(track)) byTrack.set(track, []);
			byTrack.get(track).push({
				car,
				len,
				target
			});
		});
		const placed = [];
		byTrack.forEach((items, track) => {
			const [lo, hi] = clearRange(track);
			const railLo = lo + END_CLEAR_FT;
			const railHi = hi - END_CLEAR_FT;
			const pts = sidingPoints(track);
			const groups = /* @__PURE__ */ new Map();
			items.forEach((i) => {
				const key = Math.round(i.target);
				if (!groups.has(key)) groups.set(key, []);
				groups.get(key).push(i);
			});
			const cuts = [...groups.values()].map((list) => {
				const total = list.reduce((s, i) => s + i.len, 0) + GAP_FT$2 * (list.length - 1);
				return {
					list,
					total,
					start: list[0].target - total / 2
				};
			}).sort((a, b) => a.start - b.start);
			let floor = railLo;
			cuts.forEach((c) => {
				c.start = Math.max(c.start, floor);
				floor = c.start + c.total + GAP_FT$2;
			});
			let ceil = railHi;
			[...cuts].reverse().forEach((c) => {
				c.start = Math.max(railLo, Math.min(c.start, ceil - c.total));
				ceil = c.start - GAP_FT$2;
			});
			cuts.forEach((c) => {
				let cursor = c.start;
				c.list.forEach((i) => {
					const x = cursor + i.len / 2;
					cursor += i.len + GAP_FT$2;
					const pos = centerAt(pts, x) || {
						y: track.y,
						angle: 0
					};
					placed.push({
						car: i.car,
						x,
						y: pos.y,
						angle: pos.angle,
						len: i.len,
						trackId: track.id,
						pts
					});
				});
			});
		});
		return placed;
	}
	function spottedUnits(stationKey, cars = []) {
		const station = STATIONS[stationKey];
		if (!station || cars.length === 0) return [];
		return spotCars(stationKey, stationTracks(stationKey), cars).map((s) => ({
			id: s.car.id,
			type: s.car.type,
			number: s.car.number,
			road: s.car.road,
			color: s.car.color,
			ink: s.car.ink,
			waybill: s.car.id,
			len: s.len,
			mp: station.mp - s.x / FT_PER_MI,
			track: s.trackId,
			attached: false,
			spotted: true,
			v: 0
		}));
	}
	// src/lib/clearance.js
	var FT$4 = 5280;
	var PARK_FT = 11.5;
	var LOOK_FT = 400;
	var STEP_FT = 3;
	function feetFrom(p, body) {
		let best = Infinity;
		for (let i = 1; i < body.length; i++) {
			const a = body[i - 1];
			const b = body[i];
			const dx = b.x - a.x;
			const dz = b.z - a.z;
			const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
			best = Math.min(best, Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz));
		}
		return best;
	}
	var bodyOf = (u) => [
		-.5,
		0,
		.5
	].map((k) => onTrack(trackKey(u.track), u.mp + k * (u.len || 0) / FT$4));
	function strikeAhead(at, others, look = LOOK_FT) {
		const start = at(0);
		if (!start) return null;
		let best = null;
		others.forEach((u) => {
			const body = bodyOf(u);
			if (Math.hypot(body[1].x - start.x, body[1].z - start.z) > look + (u.len || 0)) return;
			const first = feetFrom(start, body);
			const touch = first < 10 ? first - .2 : 10;
			for (let ft = STEP_FT; ft <= look && (!best || ft < best.feet + STEP_FT); ft += STEP_FT) {
				const p = at(ft);
				if (!p) return;
				if (feetFrom(p, body) >= touch) continue;
				const feet = Math.max(0, ft - STEP_FT);
				if (!best || feet < best.feet) best = {
					feet,
					id: u.id
				};
				return;
			}
		});
		return best;
	}
	function strikeOnRoute(start, dir, extentFt, others, turnouts, look = LOOK_FT) {
		if (!others.length) return null;
		const segs = walkRoute(start, dir, turnouts, extentFt + look);
		const beside = others.filter((u) => distanceToUnit(segs, u) == null);
		if (!beside.length) return null;
		const at = (ft) => {
			const d = extentFt + ft;
			const seg = segs.find((s) => d >= s.startFt - 1e-6 && d <= s.startFt + Math.abs(s.toMp - s.fromMp) * FT$4 + 1e-6);
			return seg ? onTrack(seg.track, seg.fromMp + seg.way * (d - seg.startFt) / FT$4) : null;
		};
		return strikeAhead(at, beside, look);
	}
	function strikeLimits(placed, others, turnouts, spareFt = 0) {
		const out = {};
		const i = placed.findIndex((u) => u.id === "loco");
		const loco = placed[i];
		if (!loco || !others.length) return out;
		const reach = (step) => {
			let ft = loco.len / 2;
			for (let k = i + step; placed[k]?.attached; k += step) ft += 1 + placed[k].len;
			return ft;
		};
		const nose = loco.pol || 1;
		[[nose, reach(-1)], [-nose, reach(1)]].forEach(([dir, extent]) => {
			const hit = strikeOnRoute({
				track: loco.track,
				mp: loco.mp
			}, dir, extent, others, turnouts);
			if (hit) out[dir] = {
				feet: Math.max(0, hit.feet - spareFt),
				rail: false,
				struck: hit.id
			};
		});
		return out;
	}
	var spans = /* @__PURE__ */ new Map();
	function clearSpan(sidingId) {
		if (spans.has(sidingId)) return spans.get(sidingId);
		const t = SIDE_TRACKS.find((s) => s.id === sidingId);
		const [lo, hi] = trackSpan(sidingId);
		const other = t.offOf || null;
		const apart = (mp) => {
			const line = [];
			for (let ft = -40; ft <= 40; ft += 10) line.push(onTrack(other, mp + ft / FT$4));
			return feetFrom(onTrack(sidingId, mp), line);
		};
		const edge = (from, way, want) => {
			let mp = from;
			while (apart(mp) < want && Math.abs(mp - from) < (hi - lo) / 2) mp += way / FT$4;
			return mp;
		};
		const made = {
			park: [edge(lo, 1, PARK_FT), edge(hi, -1, PARK_FT)],
			strike: [edge(lo, 1, 10), edge(hi, -1, 10)]
		};
		spans.set(sidingId, made);
		return made;
	}
	var heldByExtra = (limits) => Object.fromEntries(Object.entries(limits).map(([d, l]) => [d, {
		feet: l.feet,
		rail: false
	}]));
	function struckNote({ car, by }) {
		const name = car.charAt(0).toUpperCase() + car.slice(1);
		return by ? `${name} was left too near the track, and a loose car struck it.` : `${name} was left too near this track. Back away from it, then carry on.`;
	}
	// src/lib/season.js
	var SEASON_NAMES = [
		"summer",
		"autumn",
		"winter"
	];
	var MOONLESS_ODDS = .25;
	var NIGHT_SHIFT_MINUTES = 780;
	var today = {
		winter: false,
		snowing: false,
		autumn: false,
		day: 14,
		night: false,
		moon: 0
	};
	var season = () => today;
	var clockShift = () => today.night ? NIGHT_SHIFT_MINUTES : 0;
	function setSeason(asked, rng = Math.random) {
		const [name, dark] = String(asked).split("-");
		const night = !!dark;
		const winter = name === "winter" || name === "snowing";
		const autumn = name === "autumn";
		today = {
			winter,
			snowing: name === "snowing",
			autumn,
			day: 6 + Math.floor(rng() * (autumn ? 19 : 26)),
			night,
			moon: 0
		};
		if (night) today.moon = dark === "dark" ? 0 : dark === "full" ? 1 : rng() < MOONLESS_ODDS ? 0 : .35 + .65 * rng();
		if (today.snowing) today.moon *= .35;
		return today;
	}
	function drawSeason(rng = Math.random) {
		const name = SEASON_NAMES[Math.floor(rng() * SEASON_NAMES.length)];
		const day = name === "winter" && rng() < .35 ? "snowing" : name;
		return setSeason(rng() < .3333333333333333 ? `${day}-night` : day, rng);
	}
	function dayWords() {
		if (today.night) return `${today.autumn ? `Night of October ${today.day}, 1949` : today.winter ? `Night of January ${today.day}, 1949` : "A summer night"} · ${today.snowing ? "snowing" : today.moon > .8 ? "a full moon" : today.moon > 0 ? "moonlight" : "no moon"}`;
		if (today.autumn) return `October ${today.day}, 1949 · the leaves turned`;
		if (today.winter) return `January ${today.day}, 1949 · ${today.snowing ? "snowing" : "snow on the ground"}`;
		return "";
	}
	function tripDate(rng = Math.random) {
		const day = Math.floor(rng() * 62);
		if (today.winter) return `Jan ${today.day} 1949`;
		if (today.autumn) return `Oct ${today.day} 1949`;
		return `${day < 31 ? "Jul" : "Aug"} ${day < 31 ? day + 1 : day - 30} 1949`;
	}
	// src/data/timetable.js
	var BRANCH_TIMETABLE = {
		subdivision: "Addison Sub-Division",
		number: "Time Table No. 119",
		effective: "Effective June 1, 1946",
		mileageFrom: "Miles from Larrabees Point",
		trains: {
			south: {
				no: "458",
				direction: "Southward",
				featured: false
			},
			north: {
				no: "457",
				direction: "Northward",
				featured: true
			}
		},
		stops: [
			{
				key: "larrabee",
				name: "Larrabees Point",
				miles: 0,
				office: null,
				south: {
					time: 565,
					mark: "L"
				},
				north: {
					time: 570,
					mark: "A"
				}
			},
			{
				key: "houghs",
				name: "Houghs Crossing",
				miles: 3.4,
				office: null,
				south: {
					time: 580,
					mark: "s"
				},
				north: {
					time: 557,
					mark: "s"
				}
			},
			{
				key: "orwell",
				name: "Orwell",
				miles: 5.2,
				office: "W",
				south: {
					time: 590,
					mark: "s"
				},
				north: {
					time: 543,
					mark: "s"
				}
			},
			{
				key: "shoreham",
				name: "Shoreham",
				miles: 7.4,
				office: null,
				south: {
					time: 612,
					mark: "s"
				},
				north: {
					time: 520,
					mark: "s"
				}
			},
			{
				key: "whiting",
				name: "Whiting",
				miles: 10.4,
				office: null,
				south: {
					time: 630,
					mark: "s"
				},
				north: {
					time: 500,
					mark: "s"
				}
			},
			{
				key: "leicester",
				name: "Leicester Jct.",
				miles: 13.4,
				office: "J N",
				south: {
					time: 655,
					mark: "A"
				},
				north: {
					time: 480,
					mark: "L"
				}
			}
		],
		rules: ["Southward trains are superior to northward trains of the same class, unless otherwise specified.", "No. 457 is superior to No. 458."]
	};
	function formatClock(minutes) {
		const total = (Math.floor(minutes + clockShift()) % 1440 + 1440) % 1440;
		const hour24 = Math.floor(total / 60);
		const minute = total % 60;
		return `${hour24 % 12 === 0 ? 12 : hour24 % 12}:${String(minute).padStart(2, "0")} ${hour24 < 12 ? "AM" : "PM"}`;
	}
	// src/data/scoring.js
	var overLimit = (mph, limit) => Math.round(Math.abs(mph)) > limit;
	var WHISTLE_GRACE_MP = 150 / 5280;
	var WHISTLE_SECONDS = 22.7;
	var WHISTLE_LATE_MP = 100 / 5280;
	function runOutFine(hit) {
		if (!hit) return null;
		const mph = Math.abs(hit.mph || 0);
		if (hit.kind === "struck") return null;
		if (hit.kind === "switch") return {
			points: 25,
			label: "Ran into a switch set against the move"
		};
		if (!overLimit(mph, 5)) return null;
		return {
			points: 10,
			label: `Hit the bumper at ${Math.round(mph)} mph`
		};
	}
	function scheduledMinutes(stationKey, direction) {
		const stop = BRANCH_TIMETABLE.stops.find((s) => s.key === stationKey);
		if (!stop) return null;
		const leg = direction === "east" ? stop.south : stop.north;
		return leg ? leg.time : null;
	}
	function legName(direction) {
		return direction === "east" ? "Eastbound" : "Westbound";
	}
	function legEnds(direction) {
		return direction === "east" ? {
			from: "Larrabee's Point",
			to: "Leicester Junction"
		} : {
			from: "Leicester Junction",
			to: "Larrabee's Point"
		};
	}
	// src/lib/setOuts.js
	var onMain = (u) => !u.track || u.track === "main";
	var atEndOfLine = (u) => onMain(u) && u.mp > STATIONS.larrabee.mp;
	var AT_REST_FPS = .3;
	function judgeSetOuts(stationKey, cars, units) {
		if (!stationKey) return [];
		const byId = new Map(units.map((u) => [u.id, u]));
		const left = [];
		const out = [];
		const brought = {
			[INTERCHANGE]: [],
			[END_OF_LINE]: []
		};
		for (const c of cars) {
			if (c.dest !== stationKey || c.unloading) continue;
			const u = byId.get(c.id);
			if (c.destIndustry === "End of the line") {
				if ((c.status === "onboard" || c.status === "standing") && u && atEndOfLine(u)) brought[END_OF_LINE].push(c.id);
				continue;
			}
			if (c.status !== "standing") continue;
			if (!u || u.attached || Math.abs(u.v || 0) > AT_REST_FPS) continue;
			if (c.destIndustry === "Leicester Junction interchange") {
				if (u.track === "lj-t") brought[INTERCHANGE].push(c.id);
				else out.push({
					ids: [c.id],
					correct: false,
					offFt: NaN,
					flying: false,
					delivered: true
				});
				continue;
			}
			const target = c.destMp != null ? c.destMp : industryMp(stationKey, c);
			const half = (u.len || 40) / 2 / 5280;
			left.push({
				c,
				u,
				target,
				lo: u.mp - half,
				hi: u.mp + half
			});
		}
		for (const c of cars) {
			if (!c.unloading || c.origin !== stationKey) continue;
			const u = byId.get(c.id);
			if (!u || u.attached || Math.abs(u.v || 0) > AT_REST_FPS) continue;
			const target = cars.find((b) => !b.unloading && b.dest === stationKey && b.destIndustry === c.originIndustry)?.destMp ?? industryMp(stationKey, {
				...c,
				dest: c.origin,
				destIndustry: c.originIndustry
			});
			const half = (u.len || 40) / 2 / 5280;
			left.push({
				c,
				u,
				target,
				lo: u.mp - half,
				hi: u.mp + half,
				anchor: true
			});
		}
		const GROUP_GAP = 12 / 5280;
		const groups = [];
		[...left].sort((a, b) => a.lo - b.lo).forEach((x) => {
			const g = groups.find((g) => g.target === x.target && (g.track || null) === (x.u.track || null) && x.lo - g.hi <= GROUP_GAP);
			if (g) {
				g.items.push(x);
				g.hi = Math.max(g.hi, x.hi);
			} else groups.push({
				target: x.target,
				track: x.u.track,
				lo: x.lo,
				hi: x.hi,
				items: [x]
			});
		});
		Object.values(brought).forEach((ids) => {
			if (ids.length) out.push({
				ids,
				correct: true,
				offFt: 0,
				flying: false,
				delivered: true
			});
		});
		groups.forEach((g) => {
			const billed = g.items.filter((x) => !x.anchor);
			if (!billed.length) return;
			const anchor = g.items.find((x) => x.anchor);
			const flying = billed.every((x) => x.u.flying);
			const centre = g.items.length > 1 ? (g.lo + g.hi) / 2 : billed[0].u.mp;
			const off = (mp) => g.target == null ? Infinity : Math.abs(mp - g.target) * 5280;
			const offFt = anchor ? Math.min(off(centre), off(anchor.u.mp)) : off(centre);
			out.push({
				ids: billed.map((x) => x.c.id),
				correct: offFt <= 20,
				offFt,
				flying,
				delivered: false
			});
		});
		return out;
	}
	// src/lib/passengerTrains.js
	var FT$3 = 5280;
	var GAP_FT$1 = 1.5;
	var OLIVE = "#818a57";
	var BAGGAGE_CARS = [{
		type: "baggage",
		road: "Rutland",
		number: "152",
		color: "#6e784d"
	}];
	var COACHES = [
		"551",
		"553",
		"556",
		"560",
		"563",
		"567",
		"572"
	].map((number) => ({
		type: "coach",
		road: "Rutland",
		number,
		color: OLIVE
	}));
	var PULLMAN = {
		type: "pullman",
		road: "Pullman",
		number: "VILLA REAL",
		color: "#566650"
	};
	var OBSERVATION = {
		type: "observation",
		road: "Rutland",
		number: "98",
		color: OLIVE
	};
	[...BAGGAGE_CARS, ...COACHES];
	var paxModel = (u) => `pax-${String(u.number).toLowerCase().replace(/\s+/g, "-")}`;
	var engine = (id, flags) => ({
		id,
		type: "loco",
		number: flags ? `91X` : "91",
		road: "Rutland",
		passenger: true
	});
	function makeUpFlyer(rng = Math.random) {
		const n = 4 + Math.floor(rng() * 4);
		return [
			engine("flyer-loco", false),
			BAGGAGE_CARS[0],
			...COACHES.slice(0, n),
			PULLMAN,
			OBSERVATION
		].map((u, i) => i ? {
			...u,
			id: `flyer-${i}`,
			passenger: true
		} : u);
	}
	function makeUpFarmSpecial() {
		return [
			engine("farm-loco", true),
			...COACHES.slice(0, 3),
			OBSERVATION
		].map((u, i) => i ? {
			...u,
			id: `farm-${i}`,
			passenger: true
		} : u);
	}
	var PASSENGER_ODDS = {
		flyer: .4,
		farm: .3
	};
	var asked = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("passenger");
	function askPassenger$1(kind) {
		asked = kind || null;
	}
	function drawPassenger(rng = Math.random) {
		const r = rng();
		if (asked) return asked === "none" ? null : asked;
		return r < PASSENGER_ODDS.flyer ? "flyer" : r < PASSENGER_ODDS.flyer + PASSENGER_ODDS.farm ? "farm" : null;
	}
	var M = JUNCTION_TRACK_BY_ID["lj-ml"];
	var T = JUNCTION_TRACK_BY_ID["lj-t"];
	function flyerTrack(mp) {
		if (mp < T.mp0 || mp > CROSSOVER_MP[1]) return "lj-ml";
		return mp < CROSSOVER_MP[0] ? "lj-t" : "lj-x";
	}
	var LINE_MPH = 45;
	var SWITCH_MPH = 15;
	var PULL = .9;
	var BRAKE = 1.1;
	var DWELL_S = [90, 130];
	var NEAR_MP$1 = 1.1;
	var STAND_OFF_FT$1 = 100;
	function createFlyer({ leg = "west", rng = Math.random } = {}) {
		const cars = makeUpFlyer(rng);
		const lens = cars.map((u) => unitLen(u.type));
		const lengthFt = lens.reduce((s, l) => s + l + GAP_FT$1, 0);
		const dir = rng() < .5 ? 1 : -1;
		const stopMp = dir > 0 ? CROSSOVER_MP[0] - 30 / FT$3 : LJ_STATION_T_MP - Math.min(430, lengthFt / 2 + 40) / FT$3;
		const dwell = DWELL_S[0] + (DWELL_S[1] - DWELL_S[0]) * rng();
		const state = {
			phase: "due",
			head: dir > 0 ? M.mp0 : M.mp1,
			mph: 0,
			stood: 0,
			nearFt: Infinity,
			notes: [],
			sounds: [],
			held: false
		};
		const name = "Green Mountain Flyer";
		const way = dir > 0 ? "northbound" : "southbound";
		if (leg === "west") {
			if (rng() < .5) Object.assign(state, {
				phase: "standing",
				head: stopMp,
				stood: dwell * .35
			});
			else Object.assign(state, {
				phase: "coming",
				head: (dir > 0 ? M.mp0 : M.mp1) + dir * 700 / FT$3,
				mph: LINE_MPH
			});
		}
		const tail = () => state.head - dir * lengthFt / FT$3;
		const slow = dir > 0 ? [T.mp0 - 60 / FT$3, CROSSOVER_MP[1]] : [CROSSOVER_MP[1] + 30 / FT$3, T.mp0];
		function allowed() {
			const v = SWITCH_MPH * 1.4667;
			const into = (slow[0] - state.head) * dir * FT$3;
			if (into > 0) return Math.min(LINE_MPH * 1.4667, Math.sqrt(v * v + 2 * BRAKE * into));
			return (tail() - slow[1]) * dir > 0 ? LINE_MPH * 1.4667 : v;
		}
		function step(dtSec, { engineMp = 0, others = [], wait = false } = {}) {
			state.notes = [];
			state.sounds = [];
			if (state.phase === "gone") return;
			if (state.phase === "due") {
				if (engineMp > NEAR_MP$1 || wait) return;
				state.phase = "coming";
				state.mph = LINE_MPH;
				state.notes.push(`The ${name} is coming in ${way}. Keep clear of track T.`);
			}
			if (state.phase === "standing") {
				state.stood += dtSec;
				state.mph = 0;
				if (state.stood < dwell) return;
				state.phase = "leaving";
				state.sounds.push("whistle-near");
				state.notes.push(`The ${name} is leaving Leicester Junction.`);
			}
			let room = state.phase === "coming" ? (stopMp - state.head) * dir * FT$3 : Infinity;
			state.held = false;
			others.forEach((u) => {
				if (u.track !== "lj-t") return;
				const ahead = (u.mp - state.head) * dir * FT$3 - (u.len || 40) / 2;
				if (ahead < -20 || u.mp > CROSSOVER_MP[1]) return;
				const r = Math.max(0, ahead - STAND_OFF_FT$1);
				if (r < room) {
					room = r;
					state.held = true;
				}
			});
			const was = state.mph * 1.4667;
			let v = Math.min(was + PULL * dtSec, allowed(), Math.sqrt(2 * BRAKE * Math.max(0, room)));
			if (v < was) v = Math.max(v, was - BRAKE * 3 * dtSec);
			const move = Math.min(v * dtSec, Math.max(0, room));
			const before = state.head;
			state.head += dir * move / FT$3;
			state.mph = v / 1.4667;
			const post = slow[0] - dir * 900 / FT$3;
			if ((before - post) * dir < 0 && (state.head - post) * dir >= 0) state.sounds.push("whistle-near");
			if (state.phase === "coming" && (stopMp - state.head) * dir * FT$3 < 2) {
				state.phase = "standing";
				state.mph = 0;
				state.notes.push(`The ${name} is at the station.`);
			}
			if (dir > 0 ? tail() > M.mp1 : tail() < M.mp0) state.phase = "gone";
		}
		function units() {
			if (state.phase === "gone" || state.phase === "due") return [];
			const out = [];
			let back = 0;
			cars.forEach((u, i) => {
				const centre = back + lens[i] / 2;
				back += lens[i] + GAP_FT$1;
				const mp = state.head - dir * centre / FT$3;
				if (mp < M.mp0 || mp > M.mp1) return;
				const place = (ft) => {
					const m = mp + dir * ft / FT$3;
					return {
						mp: m,
						track: flyerTrack(m)
					};
				};
				out.push({
					...u,
					mp,
					track: flyerTrack(mp),
					pol: dir,
					len: lens[i],
					attached: false,
					freight: true,
					place
				});
			});
			return out;
		}
		return {
			name,
			dir,
			state,
			step,
			units,
			get clear() {
				if (state.phase === "gone") return true;
				if (state.phase !== "leaving") return false;
				return dir > 0 ? tail() > CROSSOVER_MP[1] : tail() < T.mp0;
			},
			get busy() {
				return state.phase !== "gone";
			}
		};
	}
	var foulsT = (units, switchMp) => units.some((u) => u.track === "lj-t" && u.mp - (u.len || 40) / 2 / FT$3 < switchMp - 15 / FT$3);
	// src/data/cars.js
	var IMG = "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/";
	var PUBLIC = "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/";
	var LOCO = {
		label: "Mogul",
		number: "145",
		photo: PUBLIC + "669bfb1d2_mogul-145.jpeg"
	};
	var CAR_TYPES = {
		milk: {
			label: "Milk Refrigerator",
			photo: IMG + "d0747a9c6_generated_image.png"
		},
		boxcar: {
			label: "Boxcar",
			photo: IMG + "da205da7f_generated_image.png"
		},
		tank: {
			label: "Tank car",
			photo: IMG + "e0b24f59a_generated_image.png"
		},
		hopper: {
			label: "Hopper",
			photo: IMG + "da205da7f_generated_image.png"
		},
		gondola: {
			label: "Gondola",
			photo: IMG + "da205da7f_generated_image.png"
		},
		flat: {
			label: "Flatcar",
			photo: IMG + "da205da7f_generated_image.png"
		},
		crane: {
			label: "Wrecking crane",
			photo: IMG + "da205da7f_generated_image.png"
		},
		combine: {
			label: "Combine",
			number: "260",
			photo: PUBLIC + "2ef343744_combine-260.jpeg"
		},
		caboose: {
			label: "Caboose",
			photo: PUBLIC + "0697b9152_caboose-28.png"
		}
	};
	LOCO.number, CAR_TYPES.combine.number;
	// src/lib/waybills.js
	var MONTHS = ["July", "August"];
	function hash(text) {
		let h = 2166136261;
		for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
		return h;
	}
	function billedOn(car) {
		if (season().winter || season().autumn) {
			const date = season().day - 1 - hash(car.number) % 5;
			return season().winter ? {
				long: `January ${date}`,
				short: `1/${date}`
			} : {
				long: `October ${date}`,
				short: `10/${date}`
			};
		}
		const day = hash(car.number) % 62;
		const month = day < 31 ? 0 : 1;
		const date = day < 31 ? day + 1 : day - 30;
		return {
			long: `${MONTHS[month]} ${date}`,
			short: `${month + 7}/${date}`
		};
	}
	var stateOf = (key) => key === "ticonderoga" ? "N.Y." : "Vt.";
	var nameOf$1 = (key) => STATIONS[key]?.name || key || "";
	function ladingFor(car) {
		if (car.lading) return car.lading;
		const at = (car.destIndustry || car.originIndustry || "").toLowerCase();
		switch (car.type) {
			case "milk": return "Milk";
			case "tank": return at.includes("fuel") ? "Fuel oil" : "Milk";
			case "hopper": return "Coal";
			case "gondola": return at.includes("fuel") || at.includes("coal") ? "Coal" : "Scrap";
			case "flat": return "Lumber";
			default:
				if (at.includes("feed")) return "Feed";
				if (at.includes("creamery")) return "Butter";
				return "Mdse.";
		}
	}
	function workMp(car) {
		if (car.status === "waiting") return car.originMp ?? STATIONS[car.origin]?.mp ?? 0;
		if (car.status === "standing") return STATIONS[car.location]?.mp ?? car.destMp ?? 0;
		return car.destMp ?? STATIONS[car.dest]?.mp ?? 0;
	}
	function workNote(car) {
		if (car.status === "waiting") return `Pick up · ${nameOf$1(car.origin)}, ${car.originIndustry || "station"}`;
		if (car.status === "standing") return `Cut out at ${nameOf$1(car.location)} · lift again`;
		if (car.status === "delivered") return null;
		if (car.destIndustry === "End of the line") return `Take through to the end of the line, ${nameOf$1(car.dest)}`;
		return `Set out · ${nameOf$1(car.dest)}, ${car.destIndustry || "station"}`;
	}
	function billOrder(cars, direction = "west") {
		const sign = direction === "east" ? -1 : 1;
		const rank = (c) => c.status === "waiting" ? 1 : 0;
		return [...cars].sort((a, b) => {
			const da = a.status === "delivered";
			if (da !== (b.status === "delivered")) return da ? 1 : -1;
			const d = (workMp(a) - workMp(b)) * sign;
			if (Math.abs(d) > 1e-6) return d;
			return rank(a) - rank(b);
		});
	}
	var legCars = (cars, direction) => cars.filter((c) => !c.unloading && (!c.direction || c.direction === direction));
	function stationWork(cars, atStation) {
		if (!atStation) return {
			pulls: [],
			spots: []
		};
		const spots = cars.filter((c) => (c.status === "onboard" || c.status === "standing") && c.dest === atStation);
		return {
			pulls: cars.filter((c) => c.status === "waiting" && c.location === atStation),
			spots
		};
	}
	var carName = (c) => `${c.label || CAR_TYPES[c.type]?.label || "Car"} ${c.id}`;
	// src/lib/yard.js
	var LJ_STATION_SPOT_FT = 60;
	var END_REACH_FT = 60;
	var placeOf = (c) => `${c.dest}|${c.destIndustry}`;
	var industryName = (name) => name === "Leicester Junction interchange" ? "the team track (T) at Leicester Junction" : name === "End of the line" ? "the end of the line" : name || null;
	var MOVING_MPH = .3;
	var CLEAR_OF_STRUCK_FT = 15;
	function createYard({ events = () => {} } = {}) {
		let cars = [];
		let caboose = null;
		let trainOrder = [];
		let standing = {};
		let broken = /* @__PURE__ */ new Set();
		const freshCut = /* @__PURE__ */ new Set();
		const struck = /* @__PURE__ */ new Set();
		const judged = /* @__PURE__ */ new Set();
		const left = /* @__PURE__ */ new Set();
		let approach = {
			v: 0,
			t: -1e9
		};
		let now = 0;
		let lastStation = null;
		let direction = "west";
		let passenger = null;
		let flyer = null;
		let farmKind = null;
		let placed = [];
		let equipment = [];
		let limits = {};
		let stationKey = null;
		let rev = 0;
		function reset(dir = "west") {
			direction = dir === "east" ? "east" : "west";
			cars = initCars(direction);
			caboose = pickCaboose();
			passenger = drawPassenger();
			flyer = passenger === "flyer" ? createFlyer({ leg: direction }) : null;
			farmKind = passenger !== "farm" ? null : Math.random() < .5 && !(direction === "west" && hasLpWork(cars)) ? "pass" : "meet";
			trainOrder = [
				"loco",
				...cars.filter((c) => c.status === "onboard").map((c) => c.id),
				"combine",
				"caboose"
			];
			standing = {};
			broken = /* @__PURE__ */ new Set();
			freshCut.clear();
			struck.clear();
			judged.clear();
			left.clear();
			approach = {
				v: 0,
				t: -1e9
			};
			lastStation = null;
			placed = [];
			equipment = [];
			limits = {};
			stationKey = null;
			rev += 1;
		}
		function units() {
			const all = [
				{
					id: "loco",
					type: "loco"
				},
				...cars.filter((c) => c.status === "onboard" || c.status === "standing" || c.status === "delivered" && (standing[c.id] != null || trainOrder.includes(c.id))).map((c) => ({
					id: c.id,
					type: c.type,
					label: c.label,
					number: c.number,
					color: c.color,
					ink: c.ink,
					road: c.road,
					waybill: c.id
				})),
				{
					id: "combine",
					type: "combine"
				},
				{
					id: "caboose",
					type: "caboose",
					number: caboose.number,
					color: caboose.color,
					ink: caboose.ink
				}
			];
			const byId = new Map(all.map((u) => [u.id, u]));
			const train = trainOrder.map((id) => byId.get(id)).filter(Boolean);
			const on = new Set(train.map((u) => u.id));
			return [...train, ...all.filter((u) => !on.has(u.id))];
		}
		const typeOf = (id) => id === "combine" || id === "caboose" ? id : cars.find((c) => c.id === id)?.type;
		function unitName(id) {
			if (id === "combine") return "the combine";
			if (id === "caboose") return "the caboose";
			const c = cars.find((x) => x.id === id);
			return c ? carName(c) : "a car";
		}
		const coupledIds = () => trainOrder.filter((id) => id !== "loco" && standing[id] == null);
		function consistFt() {
			return unitLen("loco") / 2 + coupledIds().reduce((sum, id) => sum + unitLen(typeOf(id)) + 1, 0);
		}
		function drawbars() {
			const list = [];
			for (let i = 0; i < placed.length - 1; i += 1) {
				const a = placed[i];
				const b = placed[i + 1];
				if (!a.attached || !b.attached) continue;
				list.push({
					key: pairKey(a.id, b.id),
					pair: [a.id, b.id]
				});
			}
			return list;
		}
		function lay(sim, turnouts) {
			placed = placeUnits(units(), {
				path: sim.path,
				head: {
					track: sim.track,
					mp: sim.mp,
					pol: sim.pol
				},
				dir: sim.pol || 1,
				slack: sim.slack,
				turnouts,
				standing
			});
			const consistMp = placed.filter((u) => u.attached).reduce((sum, u) => sum + u.len, 0) / 5280;
			const near = stationInDetailRange(branchMpOf(sim.track, sim.mp), consistMp);
			stationKey = near ? near.key : null;
			const waiting = spottedUnits(stationKey, cars.filter((c) => c.status === "waiting" && c.location === stationKey));
			const before = equipment.length;
			equipment = [...placed, ...waiting];
			if (equipment.length !== before) rev += 1;
		}
		function coupleUp(id, dir, end, pol) {
			const string = standingPiece(equipment, id, broken);
			if (!string.length) return;
			const unitIds = string.map((u) => u.id);
			const closing = string.some((u) => standing[u.id] != null || u.spotted);
			unitIds.forEach((uid) => delete standing[uid]);
			broken = new Set([...broken].filter((key) => !unitIds.some((uid) => key.split("|").includes(uid))));
			const made = stringOrder(string, dir);
			const aheadOfEngine = end ? end === "front" : dir === (pol || 1);
			const rest = trainOrder.filter((x) => !made.includes(x));
			trainOrder = aheadOfEngine ? [...made].reverse().concat(rest) : [...rest, ...made];
			const picked = new Set(string.map((u) => u.waybill).filter(Boolean));
			const pickups = cars.filter((c) => picked.has(c.id) && c.status === "waiting" && !c.unloading && (!c.direction || c.direction === direction)).map((c) => ({
				id: c.id,
				car: carName(c),
				industry: c.originIndustry || null,
				late: left.has(c.location)
			}));
			cars = cars.map((c) => picked.has(c.id) ? {
				...c,
				status: "onboard",
				location: null
			} : c);
			rev += 1;
			events({
				kind: "couple",
				id,
				closing,
				cars: string.length,
				waybills: [...picked],
				pickups,
				type: string[0].type,
				speed: now - approach.t < 3 ? approach.v : 0
			});
		}
		function coastLimits(turnouts) {
			const out = {};
			equipment.forEach((u) => {
				if (u.attached || !u.v) return;
				const way = Math.sign(u.v) * (u.pol || 1);
				if (!way) return;
				const reach = u.len / 2 + 2e3;
				const segs = walkRoute({
					track: u.track,
					mp: u.mp
				}, way, turnouts, reach);
				let stop = null;
				const walked = segs.reduce((sum, seg) => Math.max(sum, seg.startFt + Math.abs(seg.toMp - seg.fromMp) * 5280), 0);
				if (walked < reach - 1) stop = {
					feet: Math.max(0, walked - u.len / 2),
					dir: way,
					rail: segs.stoppedBy || "end"
				};
				equipment.forEach((o) => {
					if (o.id === u.id) return;
					if (o.v && Math.abs(o.v - u.v) < .05 && (o.pol || 1) === (u.pol || 1)) return;
					const d = distanceToUnit(segs, o);
					if (d == null) return;
					const gap = Math.max(0, d - u.len / 2);
					if (stop == null || gap < stop.feet) stop = {
						feet: gap,
						dir: way
					};
				});
				const beside = equipment.filter((o) => o.id !== u.id && !o.attached && !o.v);
				const hit = strikeOnRoute({
					track: u.track,
					mp: u.mp
				}, way, u.len / 2, beside, turnouts);
				if (hit && (stop == null || hit.feet < stop.feet)) stop = {
					feet: hit.feet,
					dir: way,
					rail: "struck",
					struck: hit.id
				};
				if (stop) out[u.id] = stop;
			});
			return out;
		}
		function joinStruck() {
			const joins = {};
			const struck = [];
			Object.entries(standing).forEach(([id, cut]) => {
				const carried = cut.bumped || 0;
				if (Math.abs(carried) < .02) return;
				struck.push(id);
				const me = equipment.find((u) => u.id === id);
				if (!me) return;
				const way = Math.sign(carried) * (cut.pol || 1);
				const nose = me.mp + way * me.len / 2 / 5280;
				const hit = equipment.find((o) => {
					if (o.id === id || o.attached || !standing[o.id]) return false;
					if (trackKey(o.track) !== trackKey(cut.track)) return false;
					return Math.abs((o.mp - way * o.len / 2 / 5280 - nose) * way) <= COUPLE_FT / 5280;
				});
				if (!hit) return;
				[me, ...standingPiece(equipment, hit.id, broken)].forEach((u) => {
					const pol = u.pol || cut.pol || 1;
					const v = carried * (cut.pol || 1) * pol;
					if (!joins[u.id] || Math.abs(v) > Math.abs(joins[u.id].v)) joins[u.id] = {
						v,
						pol
					};
				});
			});
			struck.forEach((id) => {
				if (standing[id]) standing[id] = {
					...standing[id],
					bumped: null
				};
			});
			Object.entries(joins).forEach(([id, j]) => {
				if (standing[id]) standing[id] = {
					...standing[id],
					v: j.v,
					pol: j.pol
				};
			});
			if (struck.length) rev += 1;
			if (Object.keys(joins).length) events({ kind: "impact" });
		}
		function pastFarLimit(key) {
			const span = YARD_LIMIT_SPANS.find((y) => y.station === key);
			if (!span) return stationKey !== key;
			const legDir = direction === "east" ? -1 : 1;
			const far = legDir > 0 ? span.hi : span.lo;
			const tails = placed.filter((u) => u.id === "combine" || u.id === "caboose");
			const ends = tails.length ? tails : placed.filter((u) => u.attached);
			return ends.length > 0 && ends.every((u) => (u.mp - legDir * (u.len || 0) / 2 / 5280 - far) * legDir > 0);
		}
		function lookOver(key) {
			const found = judgeSetOuts(key, cars, placed);
			const done = new Set(found.flatMap((j) => j.ids));
			found.forEach((j) => {
				const fresh = j.ids.filter((id) => !judged.has(id)).map((id) => cars.find((c) => c.id === id));
				if (!fresh.length) return;
				fresh.forEach((c) => judged.add(c.id));
				events({
					kind: "setOut",
					ids: fresh.map((c) => c.id),
					correct: j.correct,
					what: {
						cars: fresh.map((c) => ({
							name: carName(c),
							number: c.number
						})),
						place: placeOf(fresh[0]),
						industry: industryName(fresh[0].destIndustry),
						offFt: j.offFt,
						flying: j.flying,
						delivered: j.delivered
					}
				});
			});
			if (done.size) {
				cars = cars.map((c) => done.has(c.id) ? {
					...c,
					status: "delivered",
					location: c.dest
				} : c);
				rev += 1;
			}
			return found;
		}
		function unfinished() {
			return cars.filter((c) => (!c.direction || c.direction === direction) && c.status !== "delivered").filter((c) => !c.unloading).map((c) => ({
				id: c.id,
				car: carName(c),
				waiting: c.status === "waiting",
				place: placeOf(c),
				why: c.status === "waiting" ? `never picked up at ${STATIONS[c.location]?.name || c.location}` : c.status === "onboard" ? `still on the train, billed to ${STATIONS[c.dest]?.name || c.dest}` : `left at ${STATIONS[c.location]?.name || "the wrong place"}, billed to ${STATIONS[c.dest]?.name || c.dest}`
			}));
		}
		function leftAttached() {
			const undone = new Set(unfinished().map((u) => u.id));
			return placed.filter((u) => u.attached && ![
				"loco",
				"combine",
				"caboose"
			].includes(u.id) && !undone.has(u.id)).map((u) => [u, cars.find((x) => x.id === u.id)]).filter(([, c]) => c?.destIndustry !== END_OF_LINE).map(([u, c]) => {
				return {
					id: u.id,
					car: c ? carName(c) : u.id
				};
			});
		}
		function westboundDone(sim) {
			if (direction !== "west" || Math.abs(sim.v || 0) > MOVING_MPH) return false;
			const atEnd = (u) => (!u.track || u.track === "main") && u.mp > STATIONS.larrabee.mp;
			const combine = placed.find((u) => u.id === "combine");
			if (!combine || !combine.attached || !atEnd(combine)) return false;
			return placed.filter((u) => ![
				"loco",
				"combine",
				"caboose"
			].includes(u.id) && atEnd(u)).some((u) => u.mp + u.len / 2 / 5280 >= END_OF_LINE_MP - END_REACH_FT / 5280);
		}
		function eastboundDone(sim) {
			if (direction !== "east" || Math.abs(sim.v || 0) > MOVING_MPH) return { done: false };
			const combine = placed.find((u) => u.id === "combine");
			const onT = (u) => u && u.track === "lj-t";
			if (!placed.some((u) => u.attached && onT(u))) return { done: false };
			const missing = cars.filter((c) => c.direction === direction && c.destIndustry === "Leicester Junction interchange" && (c.status === "onboard" || c.status === "standing" && c.location === "leicester")).filter((c) => {
				const u = placed.find((p) => p.id === c.id);
				return !onT(u) || u.attached;
			});
			const others = cars.filter((c) => c.direction === direction && c.dest === "leicester" && c.destIndustry !== "Leicester Junction interchange" && c.status === "onboard");
			const atStation = onT(combine) && Math.abs(combine.mp - -.34325757575757576) * 5280 <= LJ_STATION_SPOT_FT;
			if (missing.length || others.length && !atStation) return {
				done: false,
				why: `Still to spot: ${[missing.length ? `the interchange cars on the team track (${missing.map(carName).join(", ")})` : "", others.length ? others.map((c) => `${carName(c)} at ${c.destIndustry}`).join(", ") : ""].filter(Boolean).join("; ")}. The combine goes to the station last.`
			};
			if (!atStation) return {
				done: false,
				why: "Last move: spot the combine on the team track at Leicester Junction station."
			};
			return { done: true };
		}
		return {
			reset,
			unfinished,
			leftAttached,
			eastboundDone,
			westboundDone,
			get limits() {
				return limits;
			},
			get stationKey() {
				return stationKey;
			},
			get placed() {
				return placed;
			},
			get cars() {
				return cars;
			},
			get caboose() {
				return caboose;
			},
			get flyer() {
				return flyer;
			},
			get farmKind() {
				return farmKind;
			},
			get startOnWye() {
				return direction === "west" && (!!flyer || farmKind === "pass");
			},
			get trainOrder() {
				return trainOrder;
			},
			get direction() {
				return direction;
			},
			get equipment() {
				return equipment;
			},
			get broken() {
				return broken;
			},
			get rev() {
				return rev;
			},
			consistFt,
			coupledCount: () => coupledIds().length,
			drawbars,
			prepare(sim, turnouts) {
				lay(sim, turnouts);
				const contacts = contactsByDirection(placed, equipment, turnouts);
				limits = {};
				contacts.forEach((c) => {
					if (limits[c.dir] && limits[c.dir].feet <= c.gap) return;
					limits[c.dir] = {
						feet: c.gap,
						rail: !!c.rail,
						stop: c.stop
					};
				});
				const beside = strikeLimits(placed, equipment.filter((u) => !u.attached && !u.v), turnouts);
				Object.entries(beside).forEach(([dir, l]) => {
					if (!limits[dir] || l.feet < limits[dir].feet) limits[dir] = l;
				});
				struck.forEach((id) => {
					if (!Object.values(beside).some((l) => l.struck === id && l.feet < CLEAR_OF_STRUCK_FT)) struck.delete(id);
				});
			},
			settle(dt, sim, turnouts) {
				now += dt;
				if (sim.struck) {
					if (!struck.has(sim.struck)) events({
						kind: "struck",
						id: sim.struck,
						car: unitName(sim.struck),
						by: null
					});
					struck.add(sim.struck);
					sim.struck = null;
				}
				if (Math.abs(sim.v) > MOVING_MPH) approach = {
					v: Math.abs(sim.v),
					t: now
				};
				const stops = coastLimits(turnouts);
				Object.entries(standing).forEach(([id, cut]) => {
					if (!cut.v) return;
					const u = {
						mp: cut.mp,
						track: cut.track,
						pol: cut.pol || 1,
						v: cut.v
					};
					stepCoast(u, dt, turnouts, stops[id] || null);
					standing[id] = {
						...cut,
						mp: u.mp,
						track: u.track,
						pol: u.pol,
						v: u.v,
						bumped: u.bumped || null
					};
					if (u.bang?.kind === "struck") events({
						kind: "struck",
						id: stops[id].struck,
						car: unitName(stops[id].struck),
						by: id
					});
					else if (u.bang) events({
						kind: "runout",
						id,
						hit: u.bang
					});
					rev += 1;
				});
				lay(sim, turnouts);
				joinStruck();
				const contacts = contactsByDirection(placed, equipment, turnouts);
				contacts.forEach((c) => {
					if (c.unitId && freshCut.has(c.unitId) && c.gap > 3.5) freshCut.delete(c.unitId);
				});
				const hit = contacts.find((c) => !c.rail && c.gap <= 1.5 && !freshCut.has(c.unitId));
				if (hit) {
					coupleUp(hit.unitId, hit.dir, hit.end, sim.pol);
					lay(sim, turnouts);
				}
				if (stationKey && stationKey !== lastStation) {
					if (lastStation) lookOver(lastStation);
					lastStation = stationKey;
				}
				if (lastStation && !(direction === "east" && lastStation === "leicester") && pastFarLimit(lastStation)) {
					lookOver(lastStation);
					left.add(lastStation);
					lastStation = null;
				}
				return stationKey;
			},
			lookOver,
			uncouple(aId, bId, sim, turnouts) {
				const ia = trainOrder.indexOf(aId);
				const ib = trainOrder.indexOf(bId);
				if (ia < 0 || ib < 0 || Math.abs(ia - ib) !== 1) return false;
				const lo = Math.min(ia, ib);
				const hi = Math.max(ia, ib);
				const locoIdx = trainOrder.indexOf("loco");
				if (locoIdx < 0) return false;
				const piece = (locoIdx >= hi ? trainOrder.slice(0, lo + 1) : trainOrder.slice(hi)).filter((id) => id !== "loco" && standing[id] == null);
				if (!piece.length) return false;
				const underWay = Math.abs(sim.v) > MOVING_MPH;
				const cut = {};
				piece.forEach((id) => {
					const where = placed.find((p) => p.id === id);
					if (!where) return;
					const at = cutAway(where, underWay ? 0 : 8, turnouts);
					cut[id] = {
						mp: at.mp,
						track: at.track,
						...underWay ? {
							v: sim.v,
							pol: (sim.pol || 1) * (where.flip || 1),
							flying: true
						} : {}
					};
				});
				const ids = Object.keys(cut);
				if (!ids.length) return false;
				ids.forEach((id) => freshCut.add(id));
				const at = stationKey || nearestStation(cut[ids[0]].mp).key;
				const spotIds = stationKey ? piece.filter((id) => cars.some((c) => c.id === id && c.dest === stationKey && !c.unloading)) : [];
				Object.assign(standing, cut);
				trainOrder = trainOrder.filter((id) => !cut[id]);
				const towed = trainOrder.includes("combine") || trainOrder.includes("caboose");
				const putBy = !towed && piece.some((id) => id === "combine" || id === "caboose");
				const spots = putBy ? 0 : spotIds.length;
				const spotTracks = putBy ? [] : spotIds.map((id) => cut[id]?.track).filter(Boolean);
				const billed = new Set(piece.filter((id) => cars.some((c) => c.id === id)));
				if (billed.size) cars = cars.map((x) => billed.has(x.id) ? {
					...x,
					status: "standing",
					location: at
				} : x);
				lay(sim, turnouts);
				rev += 1;
				events({
					kind: "cut",
					underWay,
					at,
					station: !!stationKey,
					stationKey,
					spots,
					spotTracks,
					towed,
					where: stationKey ? STATIONS[stationKey].name : `MP ${cut[ids[0]].mp.toFixed(2)}`
				});
				return true;
			},
			openStanding(aId, bId) {
				const a = placed.find((u) => u.id === aId);
				const b = placed.find((u) => u.id === bId);
				if (!a || !b || a.attached || b.attached) return false;
				broken = new Set(broken).add(pairKey(aId, bId));
				const loco = placed.find((u) => u.id === "loco");
				const far = (u) => loco ? Math.abs(u.mp - loco.mp) : u.mp;
				const rear = far(a) > far(b) ? a : b;
				const front = rear === a ? b : a;
				const piece = standingPiece(placed, rear.id, broken);
				const away = Math.sign(rear.mp - front.mp) || 1;
				const shift = Math.abs(a.v || 0) > MOVING_MPH ? 0 : away * 8 / 5280;
				piece.forEach((u) => {
					if (standing[u.id]) standing[u.id] = {
						...standing[u.id],
						mp: standing[u.id].mp + shift
					};
				});
				rev += 1;
				return true;
			},
			everything() {
				const around = new Set(equipment.map((u) => u.id));
				const yards = Object.keys(STATIONS).flatMap((key) => spottedUnits(key, cars.filter((c) => c.status === "waiting" && c.location === key && !around.has(c.id))));
				return [...equipment, ...yards];
			}
		};
	}
	// src/lib/switchClatter.js
	var TRUCK_IN_FT = 6;
	var AXLE_FT = 5.5;
	var POINTS = {};
	LINKS.filter((l) => l.kind === "switch").forEach((l) => {
		[l.a, l.b].forEach((end) => {
			const list = POINTS[end.track] ||= [];
			if (!list.some((mp) => Math.abs(mp - end.mp) < 1e-6)) list.push(end.mp);
		});
	});
	/**
	* A watcher for one train. Call it every step with the placed units and the
	* speed in mph; it returns the clacks heard this step, each as `{ gap, gain }`:
	* the seconds between the truck's two axles and how loud, the engine loudest.
	*/
	function createClatter() {
		let last = /* @__PURE__ */ new Map();
		return function clatter(placed, mph) {
			const heard = [];
			const ftS = Math.abs(mph) * 1.4667;
			const now = /* @__PURE__ */ new Map();
			let order = 0;
			(placed || []).forEach((u) => {
				if (!u.attached || u.mp == null || !u.len) return;
				const key = trackKey(u.track);
				const points = POINTS[key];
				const half = Math.max(0, u.len / 2 - TRUCK_IN_FT) / 5280;
				[-1, 1].forEach((side, j) => {
					const id = `${u.id}:${j}`;
					const mp = u.mp + side * half;
					const was = last.get(id);
					now.set(id, {
						mp,
						key
					});
					if (!was || ftS < .7) return;
					if ((was.key !== key || points && points.some((p) => p > Math.min(was.mp, mp) && p <= Math.max(was.mp, mp))) && Math.abs(mp - was.mp) < .05) heard.push({
						gap: Math.min(.5, Math.max(.04, AXLE_FT / ftS)),
						gain: 1 / (1 + order * .06)
					});
				});
				order += 1;
			});
			last = now;
			return heard;
		};
	}
	var OLD_GOOD_SCORE = 250;
	var LADDER = [
		[30, "Conductor"],
		[18, "Engineer"],
		[10, "Fireman"],
		[4, "Brakeman"]
	];
	function tripCredits({ score = 0, percent = null, perfect = false } = {}) {
		return 1 + ((percent != null ? percent >= 75 : score >= OLD_GOOD_SCORE) ? 1 : 0) + (perfect ? 5 : 0);
	}
	function rankForTrips(trips = []) {
		const credits = trips.reduce((sum, t) => sum + tripCredits(t), 0);
		const perfects = trips.filter((t) => t.perfect).length;
		const step = LADDER.find(([at, name]) => credits >= at && (name !== "Conductor" || perfects > 0));
		return step ? step[1] : "Section Hand";
	}
	// src/lib/scoreKeeper.js
	var nameOf = (key) => STATIONS[key]?.name || key || "";
	function trainEnds(placed = []) {
		const train = placed.filter((u) => u.attached);
		if (!train.length) return null;
		const mp = (u) => branchMpOf(u.track, u.mp);
		const half = (u) => mp(u) === u.mp ? u.len / 2 / 5280 : 0;
		return [Math.min(...train.map((u) => mp(u) - half(u))), Math.max(...train.map((u) => mp(u) + half(u)))];
	}
	function createScoreKeeper({ onEvent, now = () => Date.now() } = {}) {
		let score;
		let closed = false;
		let offered;
		let lost;
		let tried;
		let placed;
		let brokenOrders;
		let whistled;
		let missedWhistle;
		let visit;
		let inYard;
		let line;
		let bridge = null;
		let arrived;
		let firstStand;
		let excused;
		let heldMinutes = 0;
		let whistle;
		let lastLead = null;
		let fresh;
		let lastKey = null;
		let lastActive = false;
		let prevMp = null;
		let seq = 0;
		let at = {
			mp: 0,
			clockMinutes: 0
		};
		let legDirection = "west";
		const originOf = (dir) => dir === "east" ? "larrabee" : "leicester";
		const destinationOf = (dir) => dir === "east" ? "leicester" : "larrabee";
		const stationLast = (dir) => dir === "east";
		function reset() {
			score = 100;
			offered = 0;
			lost = false;
			tried = /* @__PURE__ */ new Set();
			placed = {};
			brokenOrders = /* @__PURE__ */ new Set();
			whistled = false;
			missedWhistle = false;
			visit = null;
			inYard = null;
			bridge = null;
			line = {
				open: false,
				over: false,
				fromMp: 0
			};
			arrived = /* @__PURE__ */ new Set();
			firstStand = {};
			excused = /* @__PURE__ */ new Set();
			heldMinutes = 0;
			whistle = {
				blows: [],
				judged: /* @__PURE__ */ new Map(),
				armed: {},
				live: {}
			};
			lastLead = null;
			fresh = true;
			closed = false;
		}
		reset();
		function add(points, label, kind = "other", worth = Math.max(0, points), cars = 1) {
			seq += 1;
			score += points;
			offered += worth;
			if (points < 0) lost = true;
			const e = {
				id: seq,
				points,
				label,
				kind,
				mp: at.mp,
				clockMinutes: at.clockMinutes,
				total: score,
				offered,
				...cars > 1 ? { cars } : {}
			};
			if (onEvent) onEvent(e);
			return e;
		}
		function placeWorth(place, n) {
			const p = placed[place] || (placed[place] = {
				cars: 0,
				offered: 0
			});
			p.cars += n;
			const worth = Math.max(0, (p.cars > 1 ? 25 : 10) - p.offered);
			p.offered += worth;
			return worth;
		}
		function judge(key, good, { worth, loss, yes, no, kind }) {
			const first = !tried.has(key);
			tried.add(key);
			if (!good) add(-loss, no, kind, first ? worth : 0);
			else if (first && worth) add(worth, yes, kind);
		}
		function note(mp, clockMinutes) {
			at = {
				mp,
				clockMinutes
			};
		}
		function settleLine(mp, toKey) {
			const seg = line;
			const run = seg.fromKey && toKey ? `, ${nameOf(seg.fromKey)} to ${nameOf(toKey)}` : "";
			if (!seg.open) return;
			line = {
				open: false,
				over: false,
				fromMp: 0
			};
			if (Math.abs(mp - seg.fromMp) < .25) return;
			const lim = seg.limit || 25;
			const behind = lim < 25 ? " behind the work extra" : "";
			const between = seg.fromKey !== toKey;
			judge(`line:${[seg.fromKey, toKey].sort().join("|")}`, !seg.over && !seg.shoveOver, {
				worth: between ? 5 : 0,
				loss: 10,
				yes: seg.shoved ? `Held 20 mph shoving${run}` : `Held ${lim} mph on the line${behind}${run}`,
				no: (seg.over ? `Over ${lim} mph on the line${behind}${run}` : `Over 20 mph shoving${run}`) + worstOf(seg),
				kind: "line"
			});
		}
		function arrive(stationKey, clockMinutes) {
			if (!stationKey || arrived.has(stationKey)) return;
			arrived.add(stationKey);
			const sched = scheduledMinutes(stationKey, legDirection);
			if (sched == null) return;
			if ((excused.has(stationKey) || stationLast(legDirection) && stationKey === destinationOf(legDirection)) && firstStand[stationKey] != null) clockMinutes = Math.min(clockMinutes, firstStand[stationKey]);
			const effective = clockMinutes < sched ? sched : Math.max(sched, clockMinutes - heldMinutes);
			const allowed = heldMinutes && clockMinutes - sched > 5 ? ` (${heldMinutes} min held for orders allowed)` : "";
			const late = Math.round(effective - sched);
			if (effective - sched <= 5) add(5, `Arrived on time at ${nameOf(stationKey)}${allowed}`, "arrive");
			else add(-10, `Late at ${nameOf(stationKey)}, ${late} min${allowed}`, "arrive", 5);
		}
		function leftYard(key, mp) {
			const span = YARD_LIMIT_SPANS.find((y) => y.station === key);
			if (span && (legDirection === "east" ? mp > span.hi : mp < span.lo)) return;
			if (!key || arrived.has(key) || key === originOf(legDirection) || key === destinationOf(legDirection) || scheduledMinutes(key, legDirection) == null) return;
			arrived.add(key);
			add(-25, `No stop at ${nameOf(key)}: the combine did not stand at the depot`, "arrive", 10);
		}
		function worst(seg, v, mp) {
			if (!seg.worst || v > seg.worst.v) seg.worst = {
				v,
				mp
			};
		}
		function tooFast(seg, v, mp) {
			seg.over = true;
			worst(seg, v, mp);
		}
		const worstOf = (seg) => seg.worst ? ` (${Math.round(seg.worst.v)} mph at MP ${seg.worst.mp.toFixed(2)})` : "";
		function settleYard() {
			if (visit && now() - visit.t > 2e3) judge(`yard:${visit.key}`, !visit.over, {
				worth: 5,
				loss: 10,
				yes: `Held 15 mph in ${nameOf(visit.key)} yard limits`,
				no: `Over 15 mph in ${nameOf(visit.key)} yard limits${worstOf(visit)}`,
				kind: "yard"
			});
		}
		function yards(key, mp, mph) {
			const prev = visit;
			if (prev && (!key || key !== prev.key)) {
				settleYard();
				visit = null;
			}
			if (key && (!prev || key !== prev.key)) {
				settleLine(mp, key);
				visit = {
					key,
					over: false,
					t: now()
				};
			}
			if (!key && !visit && !line.open) line = {
				open: true,
				over: false,
				fromMp: mp,
				fromKey: prev?.key || null
			};
		}
		function crossings(prev, mp, engineMp) {
			if (Math.abs(mp - prev) > .25) return;
			const dir = Math.sign(mp - prev);
			const w = whistle;
			w.judged.forEach((at, key) => {
				const d = Number(key.split(":")[0]);
				if ((engineMp - at) * d <= -.004734848484848485) w.judged.delete(key);
			});
			const passed = (p) => dir > 0 ? prev < p && mp >= p : prev > p && mp <= p;
			ROAD_CROSSINGS.forEach((crossing) => {
				const post = whistlePostFor(crossing, dir);
				if (!post || post.crossing !== crossing) return;
				if (passed(post.mp - dir * .028409090909090908)) {
					w.armed[`${dir}:${post.mp}`] = w.blows.length;
					w.live[`${dir}:${post.mp}`] = true;
				}
			});
			ROAD_CROSSINGS.forEach((crossing) => {
				if (!passed(crossing) || w.judged.has(`${dir}:${crossing}`)) return;
				w.judged.set(`${dir}:${crossing}`, engineMp);
				const post = whistlePostFor(crossing, dir);
				if (!post) return;
				const key = `${dir}:${post.mp}`;
				const last = crossing === post.crossings[post.crossings.length - 1];
				if (inYardLimits$1(crossing) && !w.live[key]) return;
				if (last) w.live[key] = false;
				const since = w.armed[`${dir}:${post.mp}`] || 0;
				if (crossing === post.crossings[post.crossings.length - 1]) w.armed[`${dir}:${post.mp}`] = w.blows.length;
				const from = post.mp - dir * WHISTLE_GRACE_MP;
				const until = post.mp + dir * WHISTLE_LATE_MP;
				const blown = w.blows.slice(since).some((b) => (b.mp - from) * dir >= 0 && (until - b.mp) * dir >= 0 && typeof b.end === "number" && (crossing - b.end) * dir >= 0);
				const place = `crossing (MP ${crossing.toFixed(2)})`;
				if (blown) whistled = true;
				if (!blown && !missedWhistle) offered += 50;
				if (!blown) missedWhistle = true;
				judge(`crossing:${crossing}`, blown, {
					worth: 5,
					loss: 10,
					yes: `Whistled for ${place}`,
					no: `No whistle for ${place}`,
					kind: "whistle"
				});
			});
		}
		function coveredBridge(mp, mph) {
			const on = onCoveredBridge(mp);
			if (on && !bridge) bridge = { over: false };
			if (on && overLimit(mph, 10)) tooFast(bridge, Math.abs(mph), mp);
			if (!on && bridge) {
				judge("bridge", !bridge.over, {
					worth: 10,
					loss: 25,
					yes: "Held 10 mph on the covered bridge",
					no: `Over 10 mph on the covered bridge${worstOf(bridge)}`,
					kind: "bridge"
				});
				bridge = null;
			}
		}
		let lastEnds = null;
		let lastDir = 1;
		const leadOf = (mp, dir) => lastEnds ? dir > 0 ? lastEnds[1] : lastEnds[0] : mp;
		function update({ active, mp, mph, clockMinutes, direction = "west", ends = null, lineLimit = 25 }) {
			if (closed) return;
			lastEnds = ends;
			legDirection = direction;
			note(mp, clockMinutes);
			const t = now();
			whistle.blows.forEach((b) => {
				if (b.end === null && t >= b.until) b.end = lastLead ?? b.mp;
			});
			if (prevMp != null && prevMp !== mp) lastDir = Math.sign(mp - prevMp);
			const key = yardAt(leadOf(mp, lastDir));
			const over = ends ? yardOver(ends[0], ends[1], mp) : key;
			if (active) {
				if (inYard && over !== inYard) leftYard(inYard, mp);
				inYard = over;
			}
			if (fresh || key !== lastKey || active !== lastActive) {
				if (active) {
					yards(key, mp, mph);
					fresh = false;
				}
			}
			lastKey = key;
			lastActive = active;
			if (active && over && Math.abs(mph) < .5 && firstStand[over] == null) firstStand[over] = clockMinutes;
			if (active && over && over === destinationOf(direction) && !stationLast(direction) && Math.abs(mph) < .5) arrive(over, clockMinutes);
			if (active) {
				const v = Math.abs(mph);
				if (key && visit && overLimit(v, 15)) tooFast(visit, v, mp);
				if (!key && line.open) line.limit = Math.min(line.limit || 25, lineLimit);
				if (!key && line.open && !onCoveredBridge(mp) && overLimit(v, lineLimit)) tooFast(line, v, mp);
				const lead = lastEnds ? (lastDir > 0 ? lastEnds[1] - mp : mp - lastEnds[0]) * 5280 : 0;
				if (!key && line.open && !onCoveredBridge(mp) && v > 1 && lead > 50) {
					line.shoved = true;
					if (overLimit(v, 20)) {
						worst(line, v, mp);
						line.shoveOver = true;
					}
				}
				coveredBridge(mp, mph);
			}
			const prev = prevMp;
			prevMp = mp;
			if (active && prev != null && prev !== mp) {
				const lead = leadOf(mp, lastDir);
				crossings(lead - (mp - prev), lead, mp);
			}
			lastLead = leadOf(mp, lastDir);
		}
		return {
			update,
			note,
			add,
			reset,
			get score() {
				return score;
			},
			blowWhistle(atMp, rate = 1) {
				const last = whistle.blows[whistle.blows.length - 1];
				if (last && last.end === null) last.end = false;
				const mp = lastEnds ? leadOf(atMp, lastDir) : atMp;
				whistle.blows.push({
					mp,
					until: now() + WHISTLE_SECONDS * 1e3 / (rate || 1),
					end: null
				});
			},
			coupled(speedMph, id = "car") {
				const at = Math.max(1, Math.round(Math.abs(speedMph)));
				judge(`couple:${id}`, !overLimit(speedMph, 5), {
					worth: 5,
					loss: 10,
					yes: `Coupled at ${at} mph`,
					no: `Coupled too hard, ${at} mph`,
					kind: "couple"
				});
			},
			pickedUp(list = []) {
				list.forEach((c) => {
					if (tried.has(`pickup:${c.id}`)) return;
					tried.add(`pickup:${c.id}`);
					if (c.late) {
						offered += 5;
						return;
					}
					add(5, `${c.car} picked up${c.industry ? ` at ${c.industry}` : ""}`, "pickup");
				});
			},
			depot(label) {
				add(5, label, "depot");
			},
			orderBroken(which, loss, label) {
				const first = !brokenOrders.has(which);
				brokenOrders.add(which);
				add(-Math.abs(loss), label, "order", first ? 10 : 0);
			},
			orderKept(which, label) {
				if (brokenOrders.has(which) || tried.has(`order:${which}`)) return;
				tried.add(`order:${which}`);
				add(10, label, "order");
			},
			finish({ undone = [], attached = [] } = {}) {
				settleYard();
				visit = null;
				closed = true;
				if (stationLast(legDirection)) arrive(destinationOf(legDirection), at.clockMinutes);
				undone.forEach((u) => add(-20, `${u.car} ${u.why}`, "undone", placeWorth(u.place || u.car, 1) + (u.waiting ? 5 : 0)));
				attached.forEach((u) => add(-10, `${u.car} still coupled to the train at the end of the trip`, "undone"));
				if (whistled && !missedWhistle) add(50, "Whistled for every crossing on the trip", "bonus");
				return {
					score,
					percent: percentOf(score, offered),
					perfect: !lost
				};
			},
			fine(points, label, kind = "rule") {
				add(-Math.abs(points), label, kind);
			},
			spotted(correct, what = {}) {
				const cars = what.cars || [];
				const n = Math.max(1, cars.length);
				const who = n > 1 ? `Cut of ${n} (${cars.map((c) => c.number).join(", ")})` : cars[0]?.name || "Car";
				const where = what.industry ? ` ${what.delivered && correct ? "to" : "at"} ${what.industry}` : "";
				const off = !what.delivered && Number.isFinite(what.offFt) ? `, ${Math.round(what.offFt)} ft off` : "";
				const how = what.flying ? " (flying switch)" : "";
				const worth = placeWorth(what.place || what.industry, n);
				if (!correct) {
					add(-(n > 1 ? 25 : 10), `${who} misspotted${where}${off}${how}`, "spot", worth, n);
					return;
				}
				add(what.flying ? 30 : n > 1 ? 25 : 10, `${who} ${what.delivered ? "delivered" : "spotted"}${where}${off}${how}`, "spot", worth, n);
			},
			creditHeld(minutes) {
				if (minutes > 0) heldMinutes += minutes;
			},
			get heldMinutes() {
				return heldMinutes;
			},
			arrive,
			hasArrived(key) {
				return arrived.has(key);
			},
			excuse(key) {
				if (key) excused.add(key);
			}
		};
	}
	function percentOf(score, offered) {
		if (!(offered > 0)) return null;
		return Math.max(0, Math.min(100, Math.round(100 * (score - 100) / offered)));
	}
	function scoreSummary(history = []) {
		const count = (kind, good) => history.filter((e) => e.kind === kind && (good ? e.points > 0 : e.points < 0)).length;
		const part = (kind, yes, no) => {
			const y = count(kind, true);
			const n = count(kind, false);
			return y + n ? `${y} ${yes}${n ? `, ${n} ${no}` : ""}` : null;
		};
		const carsSpotted = (good) => history.filter((e) => e.kind === "spot" && (good ? e.points > 0 : e.points < 0)).reduce((sum, e) => sum + (e.cars || 1), 0);
		const right = carsSpotted(true);
		const wrong = carsSpotted(false);
		const last = history[history.length - 1];
		const percent = last ? percentOf(last.total, last.offered) : null;
		return [
			["Of the points possible", percent == null ? null : `${percent}%`],
			["Cars spotted or delivered", right + wrong ? `${right} right${wrong ? `, ${wrong} wrong` : ""}` : null],
			["Cars picked up", count("pickup", true) ? String(count("pickup", true)) : null],
			["Arrivals", part("arrive", "on time", "late")],
			["Train orders", part("order", "carried out", "broken")],
			["Crossings", part("whistle", "whistled", "missed")],
			["Couplings", part("couple", "gentle", "too hard")],
			["Yard limits", part("yard", "held", "over")],
			["Line speed", part("line", "held", "over")],
			["Covered bridge", part("bridge", "held", "over")],
			["Cars left undone", count("undone", false) ? String(count("undone", false)) : null],
			["Switching fines", count("rule", false) ? String(count("rule", false)) : null]
		].filter(([, v]) => v);
	}
	// src/lib/stationMaps.js
	var MAP_W = 1e3;
	var MAIN_Y = 200;
	var LEVEL = 62;
	var PAD = 70;
	var RUN = 46;
	var WINDOW_MP = .25;
	var M_OFF = 28;
	var MAP_INK = "#2e251e";
	var MAP_BLUE = "#1a3d5c";
	var MAP_RED = "#8a1c1c";
	var MAP_GREEN = "#1e4d2b";
	var MAP_GREY = "#8a8178";
	var SPUR_NAMES = {
		"leicester-lead": "the coal shed lead",
		"orwell-spur": "the Orwell Feed spur",
		"houghs-stub": "the coal shed and creamery spur"
	};
	var STATION_KEYS = [
		"leicester",
		"whiting",
		"shoreham",
		"orwell",
		"houghs",
		"larrabee"
	];
	var CODES = {
		leicester: "LJ",
		whiting: "WH",
		shoreham: "SH",
		orwell: "OR",
		houghs: "HC",
		larrabee: "LP"
	};
	var NOTES = {
		leicester: [
			"Leicester Junction station stands beside the team track (T), 0.1 mile south of the wye's south switch. Westbound No. 457 is made up there, its caboose at the station; eastbound No. 458 ends there, the combine at the station and every car for the Rutland on T.",
			"The Rutland main runs a mile past the wye each way, straight across the flats. T runs a mile north of the wye; to the south it passes the station and the road crossing and rejoins the main just short of the Rutland's bridge over the brook. A switch just south of the wye also joins T to the main: passenger trains leave the station by it. Rutland freights pass on the main without warning: keep off it.",
			"The siding south of the main line has a switch at each end. The lead to the coal shed leaves the siding at MP 0.11 and runs east to its end.",
			"The lead's points face west, so a train moving east (an eastbound train coming home) meets them facing: the car for the coal shed must be ahead of the engine. Run around it on the siding, or turn the train on the wye.",
			"A westbound train starting here meets the lead trailing: pull west clear of the switch and back the car in.",
			"The wye turns the whole train, engine and cars together, so cars that were behind the engine end up ahead of it. The trip no longer needs the train turned at the end."
		],
		whiting: ["One siding south of the main line, with a switch at each end. Crosby Feed, the creamery and the freight house all stand on it.", "A siding can always be worked trailing from one end or the other, so there is no facing-point problem here in either direction."],
		shoreham: ["One siding south of the main line, with a switch at each end, serving the creamery and the freight house.", "No facing-point problem in either direction. The covered bridge (10 mph) is east of the station."],
		orwell: [
			"The siding north of the main line (creamery and freight house) has a switch at each end and is easy either way.",
			"The spur south of the main line (Orwell Feed) leaves the main at MP 8.00 and runs west. Its points face east, so westbound trains meet it facing: the car for Orwell Feed must be ahead of the engine. Run around it on the siding, or bring it from Leicester Junction ahead of the engine.",
			"A car a westbound train picks up from the spur comes out ahead of the engine. Eastbound trains meet the spur trailing: pull past the switch and back in."
		],
		houghs: [
			"One stub track south of the main line, from the switch at MP 10.07 west to its end, serving the coal shed and the creamery. There is no siding, so there is no way to run around a car here.",
			"The points face east, so westbound trains meet them facing: a car for Hough's Crossing must arrive ahead of the engine, and a car picked up here leaves ahead of it. Shove it on to Larrabee's Point, where the siding lets you run around it.",
			"Eastbound trains meet the stub trailing: pull past the switch and back in."
		],
		larrabee: ["The siding south of the main line has a switch at each end, serving Lake Champlain Fuels and the Lakeshore creamery. This is the place to run around a car shoved up from Hough's Crossing or Orwell.", "The short spur angling north holds the turntable. The main line ends at the pier, MP 13.49, where the train is turned for the trip home."]
	};
	var MAP_INTRO = ["A switch is a facing point when the train comes to the points first, and a trailing point when it comes from the frog end. At a facing-point spur the engine would have to head in first and would be trapped at the end of the track, so the car for it has to be ahead of the engine.", "Plan for this at Orwell, Hough's Crossing and Leicester Junction. It may mean running from one station to the next shoving a car ahead of the engine. That is allowed: hold 20 mph or less on the line while shoving (15 mph in yard limits as always). The whistle is judged at the leading car."];
	function windowFor(key) {
		const mps = [STATIONS[key].mp];
		tracksAt(key).forEach((t) => mps.push(...t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps));
		(STATION_INDUSTRIES[key] || []).forEach((i) => mps.push(i.mp));
		if (key === "leicester") mps.push(WYE_N_BRANCH_MP, -430 / 5280);
		const lo = Math.min(...mps);
		const hi = Math.max(...mps);
		const pad = Math.max(.025, (hi - lo) * .12);
		return {
			lo: lo - pad,
			hi: hi + pad
		};
	}
	function tracksAt(key) {
		const st = STATIONS[key];
		return SIDE_TRACKS.filter((t) => {
			return (t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps).some((mp) => Math.abs(mp - st.mp) <= WINDOW_MP);
		});
	}
	function facingFor(track) {
		if (track.kind !== "spur") return null;
		return track.endMp > track.switchMp ? "west" : "east";
	}
	function buildMap(key, stock = null) {
		const st = STATIONS[key];
		const { lo, hi } = windowFor(key);
		const x = (mp) => PAD + (hi - mp) / (hi - lo) * 860;
		const shapes = [];
		const line = (pts, o = {}) => shapes.push({
			type: "line",
			pts,
			color: MAP_INK,
			width: 5,
			...o
		});
		const text = (tx, ty, str, o = {}) => shapes.push({
			type: "text",
			x: tx,
			y: ty,
			text: str,
			size: 17,
			anchor: "middle",
			color: MAP_INK,
			...o
		});
		const box = (bx, by, w, h, o = {}) => shapes.push({
			type: "rect",
			x: bx,
			y: by,
			w,
			h,
			fill: "#d9cdb4",
			stroke: MAP_INK,
			...o
		});
		const dot = (cx, cy, r, o = {}) => shapes.push({
			type: "circle",
			x: cx,
			y: cy,
			r,
			fill: MAP_INK,
			stroke: null,
			...o
		});
		const bumper = (bx, by) => line([[bx, by - 11], [bx, by + 11]], { width: 6 });
		ROAD_CROSSINGS.filter((c) => c > lo && c < hi).forEach((c) => {
			shapes.push({
				type: "rect",
				x: x(c) - 9,
				y: 66,
				w: 18,
				h: 334,
				fill: "#cfc6b8",
				stroke: null
			});
			text(x(c), 60, "Road", {
				size: 14,
				color: MAP_GREY
			});
		});
		const eastEnd = key === "leicester" ? x(BRANCH_EAST_MP) : 980;
		const westEnd = key === "larrabee" ? x(13.49) : 20;
		line([[westEnd, MAIN_Y], [eastEnd, MAIN_Y]]);
		if (key === "larrabee") {
			bumper(westEnd, MAIN_Y);
			text(westEnd + 6, 178, "Pier · end of track", {
				size: 14,
				anchor: "start"
			});
		}
		const levels = {
			north: 0,
			south: 0
		};
		const drawn = {};
		const facings = [];
		tracksAt(key).forEach((t) => {
			const out = t.side === "north" ? -1 : 1;
			const parent = t.offOf ? drawn[t.offOf] : null;
			const level = parent ? parent.level + 1 : levels[t.side] = levels[t.side] + 1;
			const y = MAIN_Y + out * LEVEL * level;
			if (t.kind === "siding") {
				const xe = x(Math.min(...t.switchMps));
				const xw = x(Math.max(...t.switchMps));
				const run = Math.min(RUN, (xe - xw) / 4);
				line([
					[xe, MAIN_Y],
					[xe - run, y],
					[xw + run, y],
					[xw, MAIN_Y]
				]);
				drawn[t.id] = {
					level,
					y,
					xe,
					xw,
					run
				};
				[xe, xw].forEach((sx) => dot(sx, MAIN_Y, 7));
				text(xw + (xe - xw) * .62, y - out * 12 + 5, "Siding", {
					size: 15,
					italic: true,
					color: MAP_GREY
				});
				return;
			}
			const fromY = parent ? parent.y : MAIN_Y;
			let sx = x(t.switchMp);
			if (parent) sx = Math.min(Math.max(sx, parent.xw + parent.run + 4), parent.xe - parent.run - 4);
			const ex = x(t.endMp);
			const toward = Math.sign(ex - sx);
			if (t.angleDeg) {
				const ey = MAIN_Y + out * LEVEL * 1.25;
				line([[sx, MAIN_Y], [ex - toward * 10, ey]]);
				shapes.push({
					type: "circle",
					x: ex - toward * 10,
					y: ey + out * 22,
					r: 22,
					fill: "#d9cdb4",
					stroke: MAP_INK
				});
				text(ex - toward * 10 + 34 * (toward < 0 ? -1 : 1), ey + out * 22 + 6, "Turntable", {
					size: 15,
					anchor: toward < 0 ? "end" : "start"
				});
				dot(sx, MAIN_Y, 7);
				drawn[t.id] = {
					level,
					y: ey
				};
				return;
			}
			line([
				[sx, fromY],
				[sx + toward * RUN, y],
				[ex, y]
			]);
			bumper(ex, y);
			dot(sx, fromY, 7);
			drawn[t.id] = {
				level,
				y
			};
			text((sx + toward * RUN + ex) / 2, y - out * 12 + 5, t.id.endsWith("lead") ? "Lead" : "Spur", {
				size: 15,
				italic: true,
				color: MAP_GREY
			});
			const facing = facingFor(t);
			facings.push({
				track: t.id,
				facing
			});
			shapes.push({
				type: "circle",
				x: sx,
				y: fromY,
				r: 15,
				fill: null,
				stroke: MAP_RED,
				width: 4
			});
			text(sx + toward * 22, fromY - out * 22 + (out > 0 ? 0 : 10), `MP ${t.switchMp.toFixed(2)}`, {
				size: 13,
				color: MAP_RED,
				anchor: toward < 0 ? "end" : "start"
			});
			const arrow = facing === "west" ? "←" : "→";
			text(30, 30 + (facings.length - 1) * 22, `Facing point: ${SPUR_NAMES[t.id] || "the spur"} (red ring), for ${facing}bound trains ${arrow}`, {
				size: 17,
				bold: true,
				color: MAP_RED,
				anchor: "start"
			});
		});
		if (key === "leicester") {
			const tx = x(-430 / 5280);
			const bx = x(BRANCH_EAST_MP);
			line([[tx, 30], [tx, 400]]);
			const curve = (a, b, c, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
				const s = i / n;
				return [(1 - s) * (1 - s) * a[0] + 2 * s * (1 - s) * b[0] + s * s * c[0], (1 - s) * (1 - s) * a[1] + 2 * s * (1 - s) * b[1] + s * s * c[1]];
			});
			line(curve([bx, MAIN_Y], [tx, MAIN_Y], [tx, 270]));
			const nx = x(WYE_N_BRANCH_MP);
			const bez = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
				const s = i / n;
				const k = [
					(1 - s) ** 3,
					3 * (1 - s) ** 2 * s,
					3 * (1 - s) * s * s,
					s ** 3
				];
				return [0, 1].map((j) => k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j]);
			});
			const top = 50;
			line(bez([nx, MAIN_Y], [nx + (tx - nx) * .3, 140], [tx, 140], [tx, top]));
			dot(nx, MAIN_Y, 7);
			dot(tx, 270, 7);
			dot(tx, top, 7);
			text(nx + (tx - nx) * .42, 138, "Wye (turns the train)", {
				size: 15,
				italic: true,
				color: MAP_GREY
			});
			const mx = tx + M_OFF;
			line([[mx, 30], [mx, 400]]);
			line([[tx, 290], [mx, 272]]);
			dot(tx, 290, 6);
			dot(mx, 272, 6);
			text(tx - 12, 170, "Team track (T)", {
				size: 14,
				anchor: "end",
				color: MAP_GREY
			});
			text(mx + 12, 146, "Rutland", {
				size: 14,
				anchor: "start",
				color: MAP_GREY
			});
			text(mx + 12, 170, "main (M)", {
				size: 14,
				anchor: "start",
				color: MAP_GREY
			});
			text(mx + 12, 278, "Switch", {
				size: 14,
				anchor: "start",
				color: MAP_GREY
			});
		}
		const tracks = tracksAt(key);
		const placedLabels = [];
		[...STATION_INDUSTRIES[key] || []].sort((a, b) => b.mp - a.mp).forEach((ind) => {
			const on = tracks.find((t) => {
				const mps = t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps;
				return !t.angleDeg && ind.mp >= Math.min(...mps) - .002 && ind.mp <= Math.max(...mps) + .002 && t.kind === "spur";
			}) || tracks.find((t) => t.kind === "siding" && ind.mp >= Math.min(...t.switchMps) && ind.mp <= Math.max(...t.switchMps));
			if (ind.mp >= 13.48 || ind.name === "Leicester Junction interchange") return;
			const out = (on ? on.side : "north") === "north" ? -1 : 1;
			const ty = on ? drawn[on.id].y : MAIN_Y;
			const ix = x(ind.mp);
			const by = ty + out * 16;
			box(ix - 36, out > 0 ? by : by - 22, 72, 22);
			const name = ind.name.replace("Leicester Junction interchange", "Interchange");
			const row = placedLabels.some((l) => l.out === out && l.row === 0 && Math.abs(l.x - ix) < 170) ? 1 : 0;
			placedLabels.push({
				x: ix,
				out,
				row
			});
			const ny = (out > 0 ? by + 42 : by - 44) + out * row * 38;
			text(ix, ny, name, {
				size: 15,
				bold: true
			});
			text(ix, ny + 18, `MP ${ind.mp.toFixed(2)}`, {
				size: 13,
				color: MAP_GREY
			});
		});
		const dside = (STATION_GROUNDS[key] || []).find((b) => b.kind === "depot")?.side === "south" ? 1 : -1;
		const lj = key === "leicester";
		const dx = lj ? x(-430 / 5280) - 50 : x(st.mp);
		const dy = lj ? 292 : MAIN_Y + dside * 14;
		box(dx - 40, dside > 0 ? dy : dy - 26, 80, 26, {
			fill: MAP_BLUE,
			stroke: MAP_BLUE
		});
		text(dx, dside > 0 ? dy + 19 : dy - 7, "Depot", {
			size: 14,
			bold: true,
			color: "#f4ecd8"
		});
		if (lj) text(dx, dy - 8, "Station, on T", {
			size: 13,
			color: MAP_BLUE
		});
		else text(dx, dside > 0 ? dy + 46 : dy - 34, `Station MP ${st.mp.toFixed(2)}`, {
			size: 13,
			color: MAP_BLUE
		});
		text(30, 426, "← West · to Larrabee's Point", {
			size: 15,
			anchor: "start",
			color: MAP_GREY
		});
		text(970, 426, "to Leicester Junction · East →", {
			size: 15,
			anchor: "end",
			color: MAP_GREY
		});
		if (stock) {
			const pxPerFt = 860 / ((hi - lo) * 5280);
			const tx = x(-430 / 5280);
			const rows = [];
			stock.forEach((u) => {
				const tk = u.track && u.track !== "main" ? u.track : null;
				let cx;
				let cy;
				let vertical = false;
				if (tk && tk.startsWith("lj-")) {
					vertical = true;
					cx = tx;
					if (tk === "lj-t") cy = Math.min(390, Math.max(40, 270 + (T_MP_SOUTH_SWITCH - u.mp) * 900));
					else cy = tk.includes("wye-n") ? 110 : 240;
				} else {
					cx = x(u.mp);
					cy = tk && drawn[tk] ? drawn[tk].y : MAIN_Y;
				}
				const long = Math.min(60, Math.max(14, (u.len || 40) * pxPerFt));
				if (vertical) box(cx - 8, cy - long / 2, 16, long, {
					fill: u.color,
					stroke: MAP_INK
				});
				else box(cx - long / 2, cy - 8, long, 16, {
					fill: u.color,
					stroke: MAP_INK
				});
				if (vertical) {
					text(cx + M_OFF + 10, cy + 5, u.label, {
						size: 14,
						bold: true,
						color: u.color,
						anchor: "start"
					});
					return;
				}
				const up = cy < MAIN_Y ? 1 : -1;
				let row = 0;
				while (rows.some((r) => r.y === cy && r.row === row && Math.abs(r.x - cx) < 54)) row += 1;
				rows.push({
					x: cx,
					y: cy,
					row
				});
				const ly = cy + up * (18 + row * 17) + (up > 0 ? 10 : 0);
				text(cx, ly, u.label, {
					size: 14,
					bold: true,
					color: u.color
				});
			});
		}
		return {
			key,
			code: CODES[key],
			name: st.name,
			mp: st.mp,
			width: MAP_W,
			height: 440,
			shapes,
			facing: facings,
			notes: NOTES[key] || []
		};
	}
	function stationMaps$1() {
		return STATION_KEYS.map((key) => buildMap(key));
	}
	var END_COLORS = {
		done: MAP_GREEN,
		undone: MAP_RED,
		unloading: MAP_GREY,
		train: MAP_BLUE
	};
	var END_LEGEND = "Green: delivered as billed · Red: work not done · Grey: still unloading · Blue: engine, combine and caboose";
	function tripEndStock(units = [], cars = []) {
		const byId = new Map(cars.map((c) => [c.id, c]));
		const TRAIN = {
			loco: "Engine",
			combine: "Combine",
			caboose: "Caboose"
		};
		const at = (u) => {
			if (typeof u.track === "string" && u.track.startsWith("lj-")) return "leicester";
			return STATION_KEYS.find((key) => {
				const w = windowFor(key);
				return u.mp >= w.lo && u.mp <= w.hi;
			});
		};
		const byStation = /* @__PURE__ */ new Map();
		const billedAt = /* @__PURE__ */ new Set();
		units.forEach((u) => {
			const car = byId.get(u.id);
			const train = TRAIN[u.id];
			if (!car && !train) return;
			const key = at(u);
			if (!key) return;
			const color = train ? END_COLORS.train : car.unloading ? END_COLORS.unloading : car.status === "delivered" ? END_COLORS.done : END_COLORS.undone;
			const label = train || String(car.number ?? car.id);
			if (car && !car.unloading) billedAt.add(key);
			if (train) billedAt.add(key);
			byStation.set(key, [...byStation.get(key) || [], {
				label,
				color,
				track: u.track || null,
				mp: Math.round(u.mp * 1e5) / 1e5,
				len: Math.round(u.len || 40)
			}]);
		});
		return STATION_KEYS.filter((key) => billedAt.has(key)).map((key) => ({
			key,
			stock: byStation.get(key)
		}));
	}
	function tripEndMap(entry) {
		return STATION_KEYS.includes(entry?.key) ? buildMap(entry.key, entry.stock || []) : null;
	}
	// src/lib/combineFirst.js
	var originOf$1 = (leg) => leg === "east" ? "larrabee" : "leicester";
	var combineLast = (key, leg) => leg === "east" && key === "leicester";
	function facingSpurs(leg) {
		return SIDE_TRACKS.filter((t) => facingFor(t) === leg).map((t) => t.id);
	}
	function facingPointWork(cut, leg) {
		const facing = facingSpurs(leg);
		const tracks = cut.spotTracks || [];
		return tracks.length > 0 && tracks.every((t) => facing.includes(t));
	}
	function beforeArrival(cut, { leg, arrived, meetPending }) {
		if (!cut || !cut.stationKey || !(cut.spots > 0)) return false;
		if (cut.stationKey === originOf$1(leg) || combineLast(cut.stationKey, leg)) return false;
		if (arrived(cut.stationKey)) return false;
		if (meetPending && meetPending(cut.stationKey)) return false;
		return !facingPointWork(cut, leg);
	}
	// src/lib/engineSound.js
	var EXTRA_WHISTLE_URL = "/sounds/extra-whistle.wav";
	var EXTRA_CHUFF_URL = "/sounds/extra-chuff.wav";
	// src/data/trainOrders.js
	function deliveredOrder({ plan, no, date, madeAt, pickedAt, pickedAtName, crew = "" }) {
		return {
			id: `work-order-${no}`,
			no,
			date,
			form: "work",
			stationKey: plan.stationKey,
			lines: plan.order.lines,
			regular: plan.order.regular,
			direction: plan.order.direction,
			madeAt,
			effective: pickedAt,
			checkedAt: pickedAt,
			deliveredAt: pickedAtName,
			crew
		};
	}
	// src/lib/spotMarks.js
	var within = (u, mp, track) => u && (track === void 0 || (u.track || null) === track) && Math.abs(u.mp - mp) * 5280 <= 20;
	function depotSpot(key) {
		if (key === "leicester") return {
			mp: LJ_STATION_T_MP,
			track: "lj-t"
		};
		const depot = stationBuildings(key).find((b) => b.kind === "depot");
		return {
			mp: depot ? clearOfRoads(STATIONS[key].mp, 0, depot.w / 2) : STATIONS[key].mp,
			track: null
		};
	}
	function passengerCar(placed) {
		return placed.find((u) => u.id === "combine" && u.attached) || placed.find((u) => u.id === "caboose" && u.attached) || null;
	}
	var originOf = (dir) => dir === "east" ? "larrabee" : "leicester";
	function passengerSpots(placed, dir, done, mph) {
		if (Math.abs(mph) > .15) return [];
		const car = passengerCar(placed);
		if (!car) return [];
		return Object.entries(STATIONS).filter(([key]) => {
			const at = depotSpot(key);
			return key !== originOf(dir) && !done.has(key) && within(car, at.mp, at.track);
		}).map(([key, st]) => ({
			key,
			name: st.name,
			label: car.id === "combine" ? "Combine" : "Caboose"
		}));
	}
	// src/data/workTrain.js
	var WORK_ENGINE = {
		number: "74",
		label: "Ten-Wheeler"
	};
	var WORK_CRANE = {
		number: "X-100",
		body: "490900",
		road: "Rutland",
		type: "crane",
		color: "#3f5a45"
	};
	var WORK_CABOOSE = {
		number: "X116",
		road: "Rutland",
		type: "caboose",
		color: "#a8a9a9"
	};
	var WORK_CARS = [
		{
			number: "881",
			road: "Rutland",
			type: "gondola",
			color: "#4e634d"
		},
		{
			number: "884",
			road: "Rutland",
			type: "gondola",
			color: "#4a5e49"
		},
		{
			number: "887",
			road: "Rutland",
			type: "gondola",
			color: "#52654f"
		},
		{
			number: "892",
			road: "Rutland",
			type: "gondola",
			color: "#485b47"
		},
		{
			number: "2766",
			road: "Rutland",
			type: "flat",
			color: "#4e4a42"
		},
		{
			number: "2771",
			road: "Rutland",
			type: "flat",
			color: "#4a4740"
		},
		{
			number: "2778",
			road: "Rutland",
			type: "flat",
			color: "#514c44"
		},
		{
			number: "2785",
			road: "Rutland",
			type: "flat",
			color: "#4b4840"
		}
	];
	// src/lib/workExtra.js
	var FT$2 = 5280;
	var WAIVE_20_CHANCE = .35;
	var MEET_STATIONS = [
		"whiting",
		"shoreham",
		"orwell"
	];
	var SIDINGS = Object.fromEntries(SIDE_TRACKS.filter((t) => t.kind === "siding").map((t) => [t.spotStation, t]));
	var OFF_BRANCH_MP = -.6;
	var WYE_S = JUNCTION_TRACK_BY_ID["lj-wye-s"];
	var TEAM = JUNCTION_TRACK_BY_ID["lj-t"];
	function junctionPlace(mp, viaT = false) {
		if (mp >= -.056818181818181816) return {
			mp,
			track: null
		};
		if (mp >= WYE_S.mp0) return {
			mp,
			track: "lj-wye-s"
		};
		const on = T_MP_SOUTH_SWITCH - (WYE_S.mp0 - mp);
		return {
			mp: on,
			track: viaT && on >= TEAM.mp0 ? "lj-t" : "lj-ml"
		};
	}
	var asBranch = (mp) => WYE_S.mp0 - (T_MP_SOUTH_SWITCH - mp);
	var LJ_STATION_AS_BRANCH = WYE_S.mp0 - 528 / FT$2;
	var LP = SIDINGS.larrabee;
	var TURN_MINUTES = 8;
	var STAND_OFF_FT = 150;
	var FOUL_STAND_OFF_FT = 40;
	var DECEL = 1.2;
	var ACCEL = .6;
	var sidingFt = (key) => {
		const [a, b] = clearSpan(SIDINGS[key].id).strike;
		return (b - a) * FT$2;
	};
	var FIT_FT = 30;
	var LIMITS = (() => {
		const by = {};
		YARD_LIMITS.forEach((l) => {
			(by[l.station] = by[l.station] || []).push(l.mp);
		});
		return Object.values(by).map((mps) => [Math.min(...mps), mps.length > 1 ? Math.max(...mps) : LAKE_END_MP]);
	})();
	function inYardLimits(mp) {
		return LIMITS.some(([lo, hi]) => mp >= lo && mp <= hi);
	}
	var BLOCK_STATIONS = Object.entries(STATIONS).filter(([, s]) => s.mp >= TRACK_MIN_MP - .01 && s.mp <= 13.5).map(([key, s]) => {
		const span = YARD_LIMIT_SPANS.find((y) => y.station === key);
		return {
			key,
			name: s.name,
			mp: s.mp,
			lo: span ? span.lo : s.mp - .1,
			hi: span ? span.hi : s.mp + .1
		};
	});
	function blockLimit(head, dir, rearAhead) {
		const ahead = BLOCK_STATIONS.filter((b) => (b.mp - head) * dir > -.01).sort((a, b) => (a.mp - b.mp) * dir);
		const clearOf = (b) => dir > 0 ? rearAhead > b.hi : rearAhead < b.lo;
		let last = null;
		for (const b of ahead) {
			if (!clearOf(b)) return {
				mp: last ? last.mp : head,
				station: last,
				waitingFor: b
			};
			last = b;
		}
		return null;
	}
	var FARM_YARD_MPH = 14;
	var FARM_LINE_MPH = 25;
	var speedAt = (mp, farm = false) => inYardLimits(mp) || farm && mp < 0 ? farm ? FARM_YARD_MPH : 7 : onCoveredBridge(mp) ? 10 : farm ? FARM_LINE_MPH : 20;
	var FARM_STOP_PAST_FT = 200;
	var FARM_CALLS = [
		"whiting",
		"shoreham",
		"orwell",
		"houghs"
	];
	var callsFor = (dir, keys) => [...keys, "leicester"].map((key) => ({
		key,
		mp: (key === "leicester" ? LJ_STATION_AS_BRANCH : STATIONS[key].mp) + dir * FARM_STOP_PAST_FT / FT$2
	})).sort((a, b) => (a.mp - b.mp) * dir);
	var standMinutes = (calls, from, to, dir) => calls.filter((c) => (c.mp - from) * dir > 0 && (to - c.mp) * dir > 0).length * 2;
	function travelMinutes(from, to, farm = false) {
		const d = Math.sign(to - from);
		let t = 0;
		for (let mp = from; (to - mp) * d > 1e-9; mp += d * .01) {
			const step = Math.min(.01, Math.abs(to - mp));
			t += step / speedAt(mp, farm) * 60;
		}
		return t;
	}
	function backFrom(to, dir, minutes, limit, farm = false) {
		let mp = to;
		let t = 0;
		while (t < minutes && (mp - limit) * dir > 0) {
			mp -= dir * .01;
			t += .01 / speedAt(mp, farm) * 60;
		}
		return mp;
	}
	function shuffle(list, rng) {
		const out = list.slice();
		for (let i = out.length - 1; i > 0; i--) {
			const j = Math.floor(rng() * (i + 1));
			[out[i], out[j]] = [out[j], out[i]];
		}
		return out;
	}
	var listed = (names) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
	var ceilFive = (m) => Math.ceil(m / 5) * 5;
	function makeUpWorkTrain(rng = Math.random) {
		const middle = shuffle(WORK_CARS, rng).slice(0, 1 + Math.floor(rng() * 8));
		const room = Math.min(...[...MEET_STATIONS, "larrabee"].map(sidingFt)) - FIT_FT;
		const ends = trainFt([
			{ type: "loco" },
			{ type: "crane" },
			{ type: "caboose" }
		]);
		while (middle.length > 1 && ends + trainFt(middle) > room) middle.pop();
		return [
			{
				id: "work-74",
				type: "loco",
				number: WORK_ENGINE.number,
				road: "Rutland",
				work: true
			},
			...middle.map((c) => ({
				id: `work-${c.number}`,
				type: c.type,
				number: c.number,
				road: c.road,
				color: c.color,
				work: true
			})),
			{
				id: "work-crane",
				type: "crane",
				number: WORK_CRANE.number,
				road: WORK_CRANE.road,
				color: WORK_CRANE.color,
				work: true
			},
			{
				id: "work-caboose",
				type: "caboose",
				number: WORK_CABOOSE.number,
				road: WORK_CABOOSE.road,
				color: WORK_CABOOSE.color,
				work: true
			}
		];
	}
	function clearRoom(cars = [], strict = true) {
		const shut = /* @__PURE__ */ new Set();
		MEET_STATIONS.forEach((key) => {
			if (spottedUnits(key, cars.filter((c) => c.status === "waiting" && c.location === key || strict && c.status === "onboard" && c.dest === key).map((c) => c.status === "onboard" ? {
				...c,
				status: "delivered"
			} : c)).some((u) => u.track === SIDINGS[key].id)) shut.add(key);
		});
		return (key) => shut.has(key) ? 0 : sidingFt(key);
	}
	function planForCars(args, cars) {
		const lpWork = hasLpWork(cars || []);
		const legDir = args.leg === "east" ? -1 : 1;
		const before = (at, key) => (STATIONS[at]?.mp - STATIONS[key].mp) * legDir < -.01;
		const lengthAt = (key) => (cars || []).reduce((ft, c) => {
			if (c.unloading) return ft;
			const one = unitLen(c.type) + 1;
			if (c.status === "onboard") return before(c.dest, key) ? ft - one : ft;
			return c.status === "waiting" && before(c.location, key) && !before(c.dest, key) ? ft + one : ft;
		}, args.regularFt);
		const a = {
			...args,
			lpWork,
			lengthAt
		};
		return planWorkExtra({
			...a,
			clearFt: clearRoom(cars, true)
		}) || planWorkExtra({
			...a,
			clearFt: clearRoom(cars, false)
		}) || planWorkExtra({
			...a,
			clearFt: sidingFt
		});
	}
	var trainFt = (units) => units.reduce((sum, u) => sum + unitLen(u.type) + 1, 0);
	var REGULAR$1 = {
		west: {
			no: "457",
			word: "North"
		},
		east: {
			no: "458",
			word: "South"
		}
	};
	var wordFor = (dir) => dir > 0 ? "North" : "South";
	function planWorkExtra({ leg, now, regularMp, regularFt, clearFt = sidingFt, lengthAt = () => regularFt, rng = Math.random, lpWork = false, farm = null }) {
		const legDir = leg === "east" ? -1 : 1;
		const units = farm ? makeUpFarmSpecial() : makeUpWorkTrain(rng);
		const callKeys = farm ? shuffle(FARM_CALLS, rng).slice(0, 1 + Math.floor(rng() * 3)) : [];
		const extraFt = trainFt(units);
		const lpRoom = clearFt("larrabee") >= extraFt + FIT_FT;
		const options = [];
		MEET_STATIONS.forEach((key) => {
			const st = STATIONS[key];
			if ((st.mp - regularMp) * legDir < .25) return;
			const room = clearFt(key);
			const tracks = [];
			if (lengthAt(key) + FIT_FT > room) return;
			tracks.push("siding");
			if (extraFt + FIT_FT <= room) tracks.push("main");
			if (!tracks.length) return;
			const due = Math.max(scheduledMinutes(key, leg) ?? now, now + travelMinutes(regularMp, st.mp));
			{
				const dir = -legDir;
				const target = due + 4 + Math.floor(rng() * 9);
				const fromLP = dir < 0;
				const originMp = fromLP ? clearSpan(LP.id).park[0] + 5 / FT$2 : OFF_BRANCH_MP;
				if (lpRoom) {
					const calls = farm ? callsFor(dir, callKeys.filter((k) => k !== key)) : [];
					const depart = target - (travelMinutes(originMp, st.mp, !!farm) + standMinutes(calls, originMp, st.mp, dir));
					const start = depart >= now ? {
						mp: originMp,
						minutes: depart,
						standing: fromLP
					} : {
						mp: backFrom(st.mp, dir, target - now, originMp, !!farm),
						minutes: now,
						standing: false
					};
					tracks.forEach((track) => options.push({
						kind: "meet",
						key,
						dir,
						target,
						start,
						track
					}));
				}
			}
			{
				const dir = legDir;
				const target = due + 6 + Math.floor(rng() * 10);
				const fromLP = dir < 0;
				const originMp = fromLP ? clearSpan(LP.id).park[0] + 5 / FT$2 : OFF_BRANCH_MP;
				const calls = farm ? callsFor(dir, callKeys.filter((k) => k !== key)) : [];
				const depart = target - travelMinutes(originMp, st.mp, !!farm) - standMinutes(calls, originMp, st.mp, dir);
				if (depart >= now + 3 && lpRoom && !(dir > 0 && lpWork)) tracks.forEach((track) => options.push({
					kind: "pass",
					key,
					dir,
					target,
					start: {
						mp: originMp,
						minutes: depart,
						standing: fromLP
					},
					track
				}));
			}
		});
		if (!options.length) return null;
		const wanted = farm ? options.filter((o) => o.kind === farm) : options;
		const pool = wanted.length ? wanted : options;
		const pick = pool[Math.floor(rng() * pool.length)];
		const st = STATIONS[pick.key];
		const until = { passed: true };
		const reg = REGULAR$1[leg] || REGULAR$1.west;
		const extraName = farm ? `Farm Special Extra 91 ${wordFor(pick.dir)}` : `Work Extra ${WORK_ENGINE.number} ${wordFor(pick.dir)}`;
		const calls = farm ? callsFor(pick.dir, callKeys.filter((k) => k !== pick.key)).filter((c) => (c.mp - pick.start.mp) * pick.dir > 0) : [];
		const callsLine = calls.length ? [`${extraName} will stop at ${listed(calls.map((c) => STATIONS[c.key].name))}.`] : [];
		const expect = formatClock(Math.round(pick.target));
		const waive20 = pick.kind === "pass" && rng() < WAIVE_20_CHANCE;
		const lines = [
			`No. ${reg.no} hold ${pick.track === "siding" ? "on siding" : "on main track"} at ${st.name}`,
			`until ${extraName} is clear.`,
			...waive20 ? [`No. ${reg.no} need not hold 20 MPH behind ${extraName}.`] : [],
			...callsLine,
			...[`Dispatcher: expect it about ${expect}.`]
		];
		return {
			leg,
			farm: !!farm,
			calls,
			callsLine,
			waive20,
			kind: pick.kind,
			stationKey: pick.key,
			stationName: st.name,
			regularTrack: pick.track,
			extraTrack: pick.track === "siding" ? "main" : "siding",
			dir: pick.dir,
			target: pick.target,
			start: pick.start,
			until,
			units,
			extraFt,
			extraName,
			order: {
				form: "work",
				stationKey: pick.key,
				stationName: st.name,
				lines,
				extraName,
				timeLabel: void 0,
				expect,
				regular: reg.no,
				direction: reg.word,
				hungAt: hookStations(regularMp, legDir, pick.key)
			}
		};
	}
	function replanWorkExtra(old, { now, regularMp, regularFt, extraHead, extraWaiting, clearFt = sidingFt, annuls = null }) {
		const leg = old.leg;
		const legDir = leg === "east" ? -1 : 1;
		const dir = old.dir;
		const candidates = MEET_STATIONS.filter((key) => {
			const st = STATIONS[key];
			if ((st.mp - regularMp) * legDir < .25) return false;
			if (extraHead != null && (st.mp - extraHead) * dir < .1) return false;
			return true;
		}).sort((a, b) => Math.abs(STATIONS[a].mp - regularMp) - Math.abs(STATIONS[b].mp - regularMp));
		for (const key of candidates) {
			const st = STATIONS[key];
			const room = clearFt(key);
			const track = regularFt + FIT_FT <= room ? "siding" : null;
			if (!track) continue;
			const eta = now + travelMinutes(regularMp, st.mp);
			const extraEta = extraHead == null ? old.target : now + travelMinutes(extraHead, st.mp);
			const target = Math.max(eta, extraEta) + 4;
			const reg = REGULAR$1[leg] || REGULAR$1.west;
			const byTime = old.until.minutes != null;
			const until = byTime ? { minutes: ceilFive(target + 8) } : { passed: true };
			const expect = formatClock(Math.round(target));
			const lines = [
				...annuls != null ? [`Order No. ${annuls} is annulled.`] : [],
				`No. ${reg.no} hold ${track === "siding" ? "on siding" : "on main track"} at ${st.name}`,
				byTime ? `until ${formatClock(until.minutes)}.` : `until ${old.extraName} is clear.`,
				...old.waive20 ? [`No. ${reg.no} need not hold 20 MPH behind ${old.extraName}.`] : [],
				...old.callsLine || [],
				...byTime ? [] : [`Dispatcher: expect it about ${expect}.`]
			];
			return {
				...old,
				stationKey: key,
				stationName: st.name,
				regularTrack: track,
				extraTrack: track === "siding" ? "main" : "siding",
				target,
				until,
				start: extraWaiting ? old.start : {
					mp: extraHead ?? old.start.mp,
					minutes: now,
					standing: false
				},
				order: {
					...old.order,
					stationKey: key,
					stationName: st.name,
					lines,
					timeLabel: byTime ? formatClock(until.minutes) : void 0,
					expect,
					hungAt: hookStations(regularMp, legDir, key)
				}
			};
		}
		return null;
	}
	function meetTrouble(plan, { now, regularMp, regularFt, picked, held, clearFt = sidingFt }) {
		if (held) return null;
		const legDir = plan.leg === "east" ? -1 : 1;
		const siding = SIDINGS[plan.stationKey];
		const exitMp = legDir > 0 ? siding.switchMps[1] : siding.switchMps[0];
		if (!picked && (regularMp - exitMp) * legDir > 0) return "passed";
		const room = clearFt(plan.stationKey);
		if (regularFt > sidingFt(plan.stationKey) || plan.regularTrack === "siding" && regularFt > room) return "length";
		if (now + travelMinutes(regularMp, STATIONS[plan.stationKey].mp) > (plan.until.minutes != null ? plan.until.minutes : plan.target + 15)) return "late";
		return null;
	}
	function hookStations(regularMp, legDir, upTo) {
		const end = STATIONS[upTo].mp;
		return Object.entries(STATIONS).filter(([, s]) => (s.mp - regularMp) * legDir > .03 && (end - s.mp) * legDir >= -1e-6).sort((a, b) => (a[1].mp - b[1].mp) * legDir).map(([key]) => key);
	}
	function pickedUpAt(hungAt, prevMp, mp) {
		if (!hungAt || prevMp == null) return null;
		return hungAt.find((key) => {
			const s = STATIONS[key].mp;
			return Math.abs(mp - s) < 150 / FT$2 || (prevMp - s) * (mp - s) < 0;
		}) || null;
	}
	function inClearOnOrder(plan, units, mph) {
		const siding = SIDINGS[plan.stationKey];
		const [lo, hi] = clearSpan(siding.id).strike;
		const train = units.filter((u) => u.attached !== false);
		if (!train.length || Math.abs(mph) >= 1) return false;
		const track = plan.regularTrack === "siding" ? siding.id : null;
		return train.every((u) => (u.track || null) === track && u.mp - u.len / 2 / FT$2 >= lo && u.mp + u.len / 2 / FT$2 <= hi);
	}
	function clearanceHelp(plan, units, mph) {
		if (Math.abs(mph) >= 1 || inClearOnOrder(plan, units, mph)) return null;
		const siding = SIDINGS[plan.stationKey];
		const [lo, hi] = clearSpan(siding.id).strike;
		const train = units.filter((u) => u.attached !== false);
		const track = plan.regularTrack === "siding" ? siding.id : null;
		if (!train.length || !train.every((u) => (u.track || null) === track && u.mp > siding.switchMps[0] && u.mp < siding.switchMps[1])) return null;
		const past = Math.max(...train.map((u) => u.mp + u.len / 2 / FT$2)) - hi;
		const short = lo - Math.min(...train.map((u) => u.mp - u.len / 2 / FT$2));
		if (past > 0 && short > 0) return null;
		const feet = Math.ceil(Math.max(past, short) * FT$2 / 5) * 5;
		return `Not in the clear for ${plan.extraName}: too near the switch. Move ${feet} ft ${past > 0 ? "east" : "west"}.`;
	}
	function createWorkExtra(plan) {
		let dir = plan.dir;
		const st = STATIONS[plan.stationKey];
		const siding = SIDINGS[plan.stationKey];
		const [lo, hi] = siding.switchMps;
		const near = plan.dir > 0 ? lo : hi;
		const far = plan.dir > 0 ? hi : lo;
		const viaSiding = plan.extraTrack === "siding";
		const [parkLo, parkHi] = clearSpan(siding.id).park;
		const holdAt = viaSiding ? (plan.dir > 0 ? parkHi : parkLo) - plan.dir * 5 / FT$2 : near - plan.dir * 200 / FT$2;
		const endsAtLP = plan.dir > 0;
		const offBranch = OFF_BRANCH_MP - (plan.extraFt + 200) / FT$2;
		let stopAt = endsAtLP ? clearSpan(LP.id).park[1] - 5 / FT$2 : offBranch;
		const lpSpan = YARD_LIMIT_SPANS.find((y) => y.station === "larrabee");
		const lens = plan.units.map((u) => unitLen(u.type));
		let calls = plan.farm ? plan.calls.filter((c) => c.key !== plan.stationKey) : [];
		let calledAt = null;
		const inSight = (regular) => {
			const all = [...regular.units, ...regular.others || []];
			return plan.farm ? all.map((u) => u.track === "lj-t" ? {
				...u,
				mp: asBranch(u.mp),
				track: "lj"
			} : u.track === "lj-wye-s" ? {
				...u,
				track: "lj"
			} : u) : all;
		};
		const state = {
			head: plan.start.mp,
			mph: 0,
			met: false,
			phase: "waiting",
			notes: [],
			sounds: [],
			nearFt: Infinity,
			mayEnter: false
		};
		function trackAt(mp) {
			if (plan.farm && mp < -.056818181818181816) return "lj";
			if (viaSiding && mp >= lo && mp <= hi) return siding.id;
			if (mp >= LP.switchMps[0] && mp <= LP.switchMps[1] && (endsAtLP || plan.start.standing)) return LP.id;
			return null;
		}
		const nameNow = () => dir === plan.dir ? plan.extraName : plan.extraName.replace(/ North$/, " South");
		function regularInClear(regular) {
			return inClearOnOrder(plan, regular.units, regular.mph);
		}
		const yardSpan = YARD_LIMIT_SPANS.find((y) => y.station === plan.stationKey);
		const yardEdge = yardSpan ? plan.dir > 0 ? yardSpan.lo : yardSpan.hi : null;
		function regularAtStation(regular) {
			const engine = regular.units.find((u) => u.id === "loco");
			return !!(engine && yardSpan && engine.mp > yardSpan.lo && engine.mp < yardSpan.hi);
		}
		function routeClear(regular) {
			if (!yardSpan) return false;
			return ![...regular.units, ...regular.others || []].some((u) => (u.mp - state.head) * dir > 0 && u.mp > yardSpan.lo - .05 && u.mp < yardSpan.hi + .05 && (u.track || null) === trackAt(u.mp));
		}
		function regularGoneBy(regular) {
			const engine = regular.units.find((u) => u.id === "loco") || regular.units[0];
			if (!engine) return true;
			if (plan.kind === "meet") return (engine.mp - state.head) * dir < 0;
			return (engine.mp - far) * dir > .05;
		}
		function regularRearAhead(regular) {
			if (plan.kind !== "pass" || state.phase === "returning") return null;
			const train = regular.units.filter((u) => u.attached !== false);
			if (!train.length) return null;
			const rear = Math.min(...train.map((u) => (u.mp - dir * u.len / 2 / FT$2) * dir)) * dir;
			if ((rear - state.head) * dir <= 0) return null;
			if (regularInClear(regular) || regularAtStation(regular) && routeClear(regular)) return null;
			return rear;
		}
		function roomFt(regular) {
			let room = (stopAt - state.head) * dir * FT$2;
			if (!state.met) room = Math.min(room, (holdAt - state.head) * dir * FT$2);
			if (!state.met && !state.mayEnter && yardEdge != null) room = Math.min(room, (yardEdge - state.head) * dir * FT$2 - STAND_OFF_FT);
			state.block = null;
			const rear = regularRearAhead(regular);
			if (rear != null) {
				const b = blockLimit(state.head, dir, rear);
				if (b) {
					state.block = b;
					room = Math.min(room, (b.mp - state.head) * dir * FT$2);
				}
			}
			const call = calls.find((c) => (c.mp - state.head) * dir > -10 / FT$2);
			if (call) room = Math.min(room, (call.mp - state.head) * dir * FT$2);
			inSight(regular).forEach((u) => {
				const ahead = (u.mp - state.head) * dir * FT$2;
				if (ahead <= 0 || (u.track || null) !== trackAt(u.mp)) return;
				room = Math.min(room, ahead - lens[0] / 2 - u.len / 2 - STAND_OFF_FT);
			});
			const near = [...regular.units, ...regular.others || []].filter((u) => {
				const ahead = (u.mp - state.head) * dir * FT$2;
				return u.mp > .01 && ahead > -60 && ahead < 500 && (u.track || null) !== trackAt(u.mp);
			});
			state.fouledBy = null;
			if (near.length && state.head > .01) {
				const at = (ft) => {
					const mp = state.head + dir * ft / FT$2;
					return mp > .01 && mp < 13.5 ? onTrack(trackAt(mp), mp) : null;
				};
				const hit = strikeAhead(at, near);
				if (hit && hit.feet - FOUL_STAND_OFF_FT < room) {
					room = hit.feet - FOUL_STAND_OFF_FT;
					state.fouledBy = hit.id;
				}
			}
			return room;
		}
		function headMeets(regular) {
			const us = (regular.units || []).filter((u) => u.mp != null);
			if (!us.length) return false;
			const lo = Math.min(...us.map((u) => u.mp - (u.len || 40) / 2 / FT$2));
			const hi = Math.max(...us.map((u) => u.mp + (u.len || 40) / 2 / FT$2));
			const slack = 20 / FT$2;
			return state.head >= lo - slack && state.head <= hi + slack;
		}
		function distanceFrom(regular) {
			const engine = regular.units.find((u) => u.id === "loco");
			if (!engine || !units().length) return Infinity;
			const tail = state.head - dir * plan.extraFt / FT$2;
			const lo = Math.min(state.head, tail);
			const hi = Math.max(state.head, tail);
			if (engine.mp >= lo && engine.mp <= hi) return 0;
			return Math.min(Math.abs(engine.mp - lo), Math.abs(engine.mp - hi)) * FT$2;
		}
		function readyToReturn(clockMinutes, regular) {
			if (!endsAtLP || !lpSpan || clockMinutes - state.tiedAt < TURN_MINUTES) return false;
			const engine = regular.units.find((u) => u.id === "loco");
			if (!engine || engine.mp <= lpSpan.lo) return false;
			const east = state.head - plan.extraFt / FT$2;
			return ![...regular.units, ...regular.others || []].some((u) => u.mp < east && u.mp > lpSpan.lo - .05 && (u.track || null) === trackAt(u.mp));
		}
		function turnAround() {
			state.head -= plan.extraFt / FT$2;
			dir = -1;
			stopAt = offBranch;
			state.phase = "returning";
			state.met = true;
			state.cleared = true;
			state.standing = false;
			state.block = null;
			state.whistledFar = state.whistledBy = false;
			calls = plan.farm ? callsFor(-1, plan.calls.map((c) => c.key).filter((k) => k !== "leicester")) : [];
			calledAt = null;
			state.notes.push(`${plan.extraName.replace(/ North$/, "")} has turned at Larrabee's Point and is leaving for Leicester Junction.`);
		}
		function step(seconds, clockMinutes, regular) {
			state.notes = [];
			state.sounds = [];
			if (state.phase === "done") {
				state.nearFt = Infinity;
				if (state.tiedAt == null) state.tiedAt = clockMinutes;
				if (!readyToReturn(clockMinutes, regular)) return state;
				turnAround();
			}
			if (state.phase === "gone") {
				state.nearFt = Infinity;
				return state;
			}
			if (state.phase === "waiting") {
				if (clockMinutes < plan.start.minutes) return state;
				if (plan.dir > 0 && regular.mainTaken) return state;
				state.phase = "running";
			}
			if (!state.met && (regularInClear(regular) || regularGoneBy(regular))) state.met = true;
			const room = roomFt(regular);
			const limit = speedAt(state.head, plan.farm);
			const fps = state.mph * 1.4667;
			const canStop = Math.sqrt(Math.max(0, 2 * DECEL * Math.max(0, room)));
			let next = Math.min(fps + ACCEL * seconds, limit * 1.4667, canStop);
			if (fps > next) next = Math.max(next, fps - DECEL * 2 * seconds);
			const move = Math.max(0, Math.min(next * seconds, Math.max(0, room)));
			state.mph = next / 1.4667;
			const was = state.head;
			state.head += dir * move / FT$2;
			const word = nameNow();
			const edge = st.mp - dir * .15;
			if (state.phase === "running" && state.mayEnter && (was - edge) * dir < 0 && (state.head - edge) * dir >= 0) state.notes.push(`${word} is coming up to ${st.name}.`);
			const standing = move < .01 && room < 5;
			const at = calls.find((c) => Math.abs(c.mp - state.head) * FT$2 < 6);
			state.calling = null;
			if (standing && at) {
				state.calling = at.key;
				if (calledAt == null) {
					calledAt = clockMinutes;
					state.notes.push(`${word} is standing at ${STATIONS[at.key].name}.`);
				} else if (clockMinutes - calledAt >= 2 && !(at.key === "leicester" && dir < 0 && regular.mainTaken)) {
					calls = calls.filter((c) => c !== at);
					calledAt = null;
					state.notes.push(`${word} is leaving ${STATIONS[at.key].name}.`);
				}
			}
			if (standing && !state.calling && !state.standing && state.phase === "running" && (state.mayEnter || state.met)) {
				if (state.block?.station) state.notes.push(`${word} is holding at ${state.block.station.name} until No. ${plan.order.regular} is clear of ${state.block.waitingFor.name}.`);
				else if (state.block) state.notes.push(`${word} is holding until No. ${plan.order.regular} is clear of ${state.block.waitingFor.name}.`);
				else if (!state.met && Math.abs(state.head - holdAt) * FT$2 < 30) state.notes.push(`${word} is waiting at ${st.name} for No. ${plan.order.regular}.`);
				else if (state.fouledBy) state.notes.push(`${word} is standing: your equipment is too near the track it is on. Move it farther from the switch.`);
				else if ((stopAt - state.head) * dir * FT$2 > 30) state.notes.push(`${word} is standing, waiting for the main to clear.`);
			}
			state.standing = standing;
			state.atMeet = standing && !state.met && !state.block && Math.abs(state.head - holdAt) * FT$2 < 30;
			state.arrived = standing && !state.met && state.phase === "running" && state.mayEnter && (!state.block && !!yardSpan && state.head > yardSpan.lo - .1 && state.head < yardSpan.hi + .1 || state.block?.waitingFor?.key === plan.stationKey && regularAtStation(regular));
			const tail = state.head - dir * plan.extraFt / FT$2;
			if (!state.cleared && (tail - (far + dir * .02)) * dir > 0) {
				state.cleared = true;
				state.notes.push(`${word} has passed ${st.name}.`);
			}
			if (Math.abs(stopAt - state.head) * FT$2 < 2) {
				state.phase = dir > 0 ? "done" : "gone";
				state.mph = 0;
				if (state.phase === "done") state.tiedAt = clockMinutes;
			}
			const near = distanceFrom(regular);
			if ((state.phase === "running" || state.phase === "returning") && state.mph > 2 && !state.whistledBy && headMeets(regular)) {
				state.whistledBy = true;
				state.sounds.push("whistle-near");
			}
			state.nearFt = near;
			return state;
		}
		function status(clockMinutes) {
			const name = nameNow();
			if (state.phase === "gone" || state.phase === "done" || state.phase === "returning") return null;
			if (state.cleared) return `${name} has passed ${st.name}.`;
			if (state.phase === "waiting") {
				const from = dir < 0 ? "Larrabee's Point" : "Leicester Junction";
				const leaves = Math.max(plan.start.minutes, clockMinutes);
				return `${name} leaves ${from} at ${formatClock(Math.round(leaves))} · due at ${st.name} about ${formatClock(Math.round(plan.target))}`;
			}
			if (state.calling) return `${name} is standing at ${STATIONS[state.calling].name}`;
			if (state.standing && state.block) return `${name} is holding${state.block.station ? ` at ${state.block.station.name}` : ""} until No. ${plan.order.regular} is clear of ${state.block.waitingFor.name}`;
			if (state.standing && !state.met && Math.abs(state.head - holdAt) * FT$2 < 30) {
				const track = plan.regularTrack === "siding" ? "siding" : "main track";
				return `${name} is waiting at ${st.name} for No. ${plan.order.regular} to stand clear on the ${track}`;
			}
			const where = `MP ${state.head.toFixed(1)} · ${Math.round(state.mph)} mph`;
			if ((st.mp - state.head) * dir > .01) return `${name} · ${where} · about ${Math.max(1, Math.round(travelMinutes(state.head, st.mp, plan.farm)))} min to ${st.name}`;
			return `${name} · ${where} · going by ${st.name}`;
		}
		function units() {
			if (state.phase === "gone") return [];
			if (state.phase === "waiting" && !plan.start.standing) return [];
			const out = [];
			let back = 0;
			plan.units.forEach((u, i) => {
				const centre = back + lens[i] / 2;
				back += lens[i] + 1;
				const mp = state.head - dir * centre / FT$2;
				if (mp < -.595) return;
				const on = mp < -.056818181818181816 ? junctionPlace(mp, plan.farm) : {
					mp,
					track: trackAt(mp)
				};
				const place = (ft) => {
					const m = mp + dir * ft / FT$2;
					return m < -.056818181818181816 ? junctionPlace(m, plan.farm) : {
						mp: m,
						track: trackAt(m)
					};
				};
				out.push({
					...u,
					mp: on.mp,
					track: on.track,
					pol: dir,
					len: lens[i],
					place
				});
			});
			return out;
		}
		function hurry(realSeconds, scale, regular) {
			if (state.phase === "gone" || state.phase === "done" || state.cleared) return false;
			const fps = 22.0005;
			const standsFor = standMinutes(calls, state.head, st.mp, dir) * 60;
			const reach = Math.max(.25, Math.max(0, realSeconds * scale - standsFor) * fps / FT$2);
			let to = st.mp - dir * reach;
			if (!state.mayEnter && yardEdge != null && (to - (yardEdge - dir * STAND_OFF_FT / FT$2)) * dir > 0) to = yardEdge - dir * STAND_OFF_FT / FT$2;
			if ((to - state.head) * dir <= .02) return false;
			const engine = regular?.units?.find((u) => u.id === "loco");
			if (engine && Math.abs(engine.mp - to) < .2) return false;
			if (engine && (engine.mp - state.head) * dir > 0 && (engine.mp - to) * dir < 0) return false;
			state.head = to;
			if (state.phase === "waiting") state.phase = "running";
			state.mph = Math.min(speedAt(to), 20);
			calls = calls.filter((c) => (c.mp - to) * dir > 0);
			calledAt = null;
			return true;
		}
		const tailMp = () => state.head - dir * plan.extraFt / FT$2;
		function wantsMain(clockMinutes) {
			if (state.phase === "gone" || state.phase === "done") return false;
			if (state.phase === "waiting") return plan.dir > 0 && clockMinutes > plan.start.minutes - 4;
			return dir > 0 ? tailMp() < 0 : state.head < .5;
		}
		function clearOfT() {
			if (state.phase === "gone") return true;
			if (state.phase === "waiting") return false;
			return dir > 0 ? tailMp() > WYE_S.mp0 : tailMp() < LJ_STATION_AS_BRANCH - 300 / FT$2;
		}
		return {
			plan,
			state,
			step,
			units,
			status,
			hurry,
			wantsMain,
			clearOfT
		};
	}
	var OUT_OF_PLACE_GRACE_MIN = .5;
	function createOrderWatch(plan) {
		const legDir = plan.leg === "east" ? -1 : 1;
		const siding = SIDINGS[plan.stationKey];
		const [lo, hi] = siding.switchMps;
		const exitMp = legDir > 0 ? hi : lo;
		const watch = {
			held: false,
			released: false,
			breaches: 0,
			heldAt: null,
			credit: null,
			fouled: false
		};
		const span = YARD_LIMIT_SPANS.find((y) => y.station === plan.stationKey);
		const limitMp = span ? legDir > 0 ? span.hi : span.lo : exitMp;
		const crew = (units) => [
			"loco",
			"combine",
			"caboose"
		].map((id) => units.find((u) => u.id === id)).filter(Boolean);
		const allBeyond = (units) => {
			const c = crew(units);
			return c.length > 0 && c.every((u) => (u.mp - limitMp) * legDir > 0);
		};
		let wasBeyond = false;
		let outSince = null;
		function standingAt(all, mph) {
			const engine = all.find((u) => u.id === "loco");
			return !!(engine && span && Math.abs(mph) < 1 && engine.mp > span.lo && engine.mp < span.hi);
		}
		function step({ regular, all = regular.units, clock, extra }) {
			if (watch.done) return false;
			if (standingAt(all, regular.mph)) {
				if (!watch.held) watch.heldAt = clock;
				watch.held = true;
			}
			if (!watch.released) {
				if (plan.until.minutes != null) watch.released = watch.held && clock >= plan.until.minutes;
				else watch.released = !!extra?.state.cleared;
				if (watch.released) watch.credit = Math.max(0, Math.round(clock - (watch.heldAt ?? clock)));
			}
			const beyond = allBeyond(all);
			const crossed = beyond && !wasBeyond;
			wasBeyond = beyond;
			if (watch.released) {
				if (beyond) watch.done = true;
				return false;
			}
			if (crossed) {
				watch.breaches += 1;
				return "breach";
			}
			const out = !!extra?.state.arrived && standingAt(all, regular.mph) && !inClearOnOrder(plan, regular.units, regular.mph);
			if (!out) outSince = null;
			else if (outSince == null) outSince = clock;
			if (!watch.fouled && out && clock - outSince >= OUT_OF_PLACE_GRACE_MIN) {
				watch.fouled = true;
				return "foul";
			}
			return false;
		}
		function placeFor() {
			const [a, b] = clearSpan(siding.id).strike;
			return {
				mp: (legDir > 0 ? b : a) - legDir * (10 + unitLen("loco") / 2) / FT$2,
				track: plan.regularTrack === "siding" ? siding.id : null,
				dir: legDir,
				from: legDir > 0 ? lo : hi
			};
		}
		return {
			watch,
			step,
			placeFor,
			exitMp
		};
	}
	function limitsForExtra(train, extraUnits) {
		const out = {};
		const attached = train.filter((u) => u.attached !== false);
		if (!attached.length || !extraUnits.length) return out;
		[1, -1].forEach((dir) => {
			const end = attached.reduce((a, b) => (b.mp + dir * b.len / 2 / FT$2) * dir > (a.mp + dir * a.len / 2 / FT$2) * dir ? b : a);
			const edge = end.mp + dir * end.len / 2 / FT$2;
			extraUnits.forEach((e) => {
				if ((e.track || null) !== (end.track || null)) return;
				const gap = (e.mp - dir * e.len / 2 / FT$2 - edge) * dir * FT$2 - 25;
				if ((e.mp - edge) * dir <= 0) return;
				if (!out[dir] || gap < out[dir].feet) out[dir] = {
					feet: Math.max(0, gap),
					rail: false
				};
			});
		});
		return out;
	}
	var REGULAR = {
		west: "457",
		east: "458"
	};
	var legStops$1 = (leg) => {
		const stops = BRANCH_TIMETABLE.stops.map((s) => s.key);
		return leg === "east" ? stops : [...stops].reverse();
	};
	var pick$1 = (list, rng) => list[Math.floor(rng() * list.length)];
	var mpText = (mp) => `MP ${mp.toFixed(1)}`;
	function reasonFor({ here, next, mp, bridge }, rng) {
		const reasons = [
			`account section gang renewing ties between ${here} and ${next}.`,
			`account cattle reported on the track near ${mpText(mp)}.`,
			`account tree down across the line near ${mpText(mp)}; section foreman clearing it.`,
			`account track walker looking over the fill near ${mpText(mp)} after last night's rain.`,
			`account roadmaster's motor car on the line between ${here} and ${next}.`,
			`account hay wagon stalled on a farm crossing near ${mpText(mp)}.`,
			`account agent at ${here} reports a passenger on the way for the combine.`,
			`account mail for ${here} coming late by truck; wait for the sacks.`,
			`account rail gang unloading rail near ${mpText(mp)}.`
		];
		if (bridge) reasons.push("account bridge gang inspecting the Shoreham covered bridge.");
		return pick$1(reasons, rng);
	}
	function planHoldOrder({ leg, regularMp, avoid = null, rng = Math.random }) {
		if (rng() >= .5) return null;
		const legDir = leg === "east" ? -1 : 1;
		const stops = legStops$1(leg);
		const options = stops.slice(1, -1).filter((k) => k !== avoid && (STATIONS[k].mp - regularMp) * legDir > .5);
		if (!options.length) return null;
		const key = pick$1(options, rng);
		const st = STATIONS[key];
		const nextSt = STATIONS[stops[stops.indexOf(key) + 1]];
		const mp = st.mp + (nextSt.mp - st.mp) * (.3 + rng() * .5);
		const lo = Math.min(st.mp, nextSt.mp);
		const hi = Math.max(st.mp, nextSt.mp);
		const bridge = LEMON_FAIR.bridgeFrom > lo && LEMON_FAIR.bridgeTo < hi;
		const sched = scheduledMinutes(key, leg) ?? 0;
		const until = Math.round(sched + 6 + rng() * 10);
		const reg = REGULAR[leg] || REGULAR.west;
		const lines = [`No. ${reg} hold at ${st.name} until ${formatClock(until)}`, reasonFor({
			here: st.name,
			next: nextSt.name,
			mp,
			bridge
		}, rng)];
		return {
			leg,
			stationKey: key,
			stationName: st.name,
			until,
			lines,
			regular: reg,
			direction: legDir > 0 ? "North" : "South"
		};
	}
	function createHoldWatch(hold) {
		const legDir = hold.leg === "east" ? -1 : 1;
		const span = YARD_LIMIT_SPANS.find((y) => y.station === hold.stationKey);
		const st = STATIONS[hold.stationKey];
		const lo = span ? span.lo : st.mp - .1;
		const hi = span ? span.hi : st.mp + .1;
		const farMp = legDir > 0 ? hi : lo;
		const state = {
			real: 0,
			heldAt: null,
			released: false,
			wasBeyond: false
		};
		const crew = (units) => [
			"loco",
			"combine",
			"caboose"
		].map((id) => units.find((u) => u.id === id)).filter(Boolean);
		const allBeyond = (units) => {
			const c = crew(units);
			return c.length > 0 && c.every((u) => (u.mp - farMp) * legDir > 0);
		};
		const place = () => ({
			mp: farMp - legDir * .03,
			track: null,
			dir: legDir,
			from: farMp - legDir * .03
		});
		function tick(real) {
			if (!state.released) state.real += real;
		}
		function step({ clock, all, mph }) {
			if (state.released) return null;
			const engine = all.find((u) => u.id === "loco");
			if (state.heldAt == null && engine && Math.abs(mph) < 1 && engine.mp > lo && engine.mp < hi) state.heldAt = clock;
			const timeUp = clock >= hold.until;
			const capped = state.real >= 360;
			if (timeUp || capped) {
				state.released = true;
				const sched = scheduledMinutes(hold.stationKey, hold.leg);
				const from = Math.max(state.heldAt ?? clock, sched ?? -Infinity);
				return {
					kind: "released",
					minutes: state.heldAt == null ? 0 : Math.max(0, Math.round(clock - from)),
					early: !timeUp
				};
			}
			const beyond = allBeyond(all);
			const crossed = beyond && !state.wasBeyond;
			state.wasBeyond = beyond;
			if (crossed) return {
				kind: "breach",
				place: place()
			};
			return null;
		}
		return {
			state,
			tick,
			step,
			place
		};
	}
	// src/lib/dispatcher.js
	var MAX_HOLD_REAL_S = 360;
	var legStops = (leg) => {
		const stops = BRANCH_TIMETABLE.stops.map((s) => s.key);
		return leg === "east" ? stops : [...stops].reverse();
	};
	function createDispatcher({ leg, now, regularMp, regularFt, cars, rng = Math.random, flyer = null, farm = null }) {
		const first = planForCars({
			leg,
			now,
			regularMp,
			regularFt,
			rng,
			farm
		}, cars);
		const orders = [];
		let plan = first;
		let extra = first ? createWorkExtra(first) : null;
		let watch = first ? createOrderWatch(first) : null;
		let current = null;
		let credited = false;
		let reissues = 0;
		let helped = false;
		function put(order) {
			order.no = orders.length + 1;
			orders.push(order);
			return order;
		}
		if (first) current = put({
			kind: "meet",
			plan: first,
			lines: first.order.lines,
			stationKey: first.stationKey,
			regular: first.order.regular,
			direction: first.order.direction,
			hungAt: first.order.hungAt,
			madeAt: formatClock(now),
			picked: false
		});
		const holdPlan = planHoldOrder({
			leg,
			regularMp,
			avoid: first?.stationKey,
			rng
		});
		const holdOrder = holdPlan ? put({
			kind: "hold",
			hold: holdPlan,
			lines: holdPlan.lines,
			stationKey: holdPlan.stationKey,
			regular: holdPlan.regular,
			direction: holdPlan.direction,
			hungAt: [holdPlan.stationKey],
			madeAt: formatClock(now),
			picked: false
		}) : null;
		let holdWatch = null;
		const teeFor = flyer ? `the ${flyer.name}` : first?.farm && first.kind === "pass" ? first.extraName : null;
		const reg = leg === "east" ? "458" : "457";
		const teeOrder = teeFor ? put({
			kind: "clear",
			lines: leg === "east" ? [`No. ${reg} hold on the wye at Leicester Junction, clear of track T,`, `until ${teeFor} has left the station.`] : [`${teeFor.charAt(0).toUpperCase()}${teeFor.slice(1)} has track T at Leicester Junction.`, `No. ${reg} keep off track T until it is clear of the station.`],
			stationKey: "leicester",
			regular: reg,
			direction: leg === "east" ? "South" : "North",
			hungAt: leg === "east" ? ["whiting"] : ["leicester"],
			madeAt: formatClock(now),
			picked: false
		}) : null;
		const tee = {
			heldAt: null,
			done: !teeOrder,
			on: false
		};
		const teeClear = () => flyer ? flyer.clear : !extra || extra.clearOfT();
		const wyePlace = (ft, dir) => {
			const mp = JUNCTION_TRACK_BY_ID["lj-wye-s"].mp0 + ft / 5280;
			return {
				mp,
				track: mp < -.056818181818181816 ? "lj-wye-s" : null,
				dir,
				from: BRANCH_EAST_MP
			};
		};
		function watchTee({ clock, all, mph, regularFt: ft }) {
			if (tee.done) return null;
			if (teeClear()) {
				tee.done = true;
				if (!teeOrder.picked) {
					teeOrder.hungAt = [];
					return null;
				}
				if (leg !== "east") return null;
				const sched = scheduledMinutes("leicester", leg);
				const from = Math.max(tee.heldAt ?? clock, sched ?? -Infinity);
				return {
					kind: "holdDone",
					minutes: tee.heldAt == null ? 0 : Math.max(0, Math.round(clock - from)),
					early: false,
					order: teeOrder,
					annul: null
				};
			}
			if (!teeOrder.picked) return null;
			const engine = all.find((u) => u.id === "loco");
			if (tee.heldAt == null && engine && Math.abs(mph) < 1 && (engine.mp < .35 || String(engine.track || "").startsWith("lj-"))) tee.heldAt = clock;
			const on = foulsT(all, T_MP_SOUTH_SWITCH);
			const fresh = on && !tee.on;
			tee.on = on;
			if (!fresh) return null;
			const i = all.findIndex((u) => u.id === "loco");
			const ahead = all.slice(0, Math.max(0, i)).filter((u) => u.attached).reduce((s, u) => s + u.len + 1, 0);
			return {
				kind: "breach",
				which: "clear",
				place: leg === "east" ? wyePlace(75 + ahead, -1) : wyePlace(25 + ft - 60, 1),
				stationName: STATIONS.leicester.name,
				regular: reg,
				label: `On track T ahead of ${teeFor}, against train order`
			};
		}
		function retarget(next, clock) {
			const old = extra;
			plan = next;
			extra = createWorkExtra(next);
			Object.assign(extra.state, {
				head: old.state.head,
				mph: old.state.mph,
				phase: old.state.phase,
				whistledFar: old.state.whistledFar,
				whistledBy: old.state.whistledBy,
				nearFt: old.state.nearFt
			});
			watch = createOrderWatch(next);
			if (current && !current.picked) current.hungAt = [];
			current = put({
				kind: "meet",
				plan: next,
				lines: next.order.lines,
				stationKey: next.stationKey,
				regular: next.order.regular,
				direction: next.order.direction,
				hungAt: next.order.hungAt,
				madeAt: formatClock(clock),
				picked: false
			});
			return current;
		}
		let heldReal = 0;
		function etaReal(scale) {
			if (!extra?.state || !plan) return 0;
			const st = STATIONS[plan.stationKey];
			if (extra.state.phase === "waiting") return Infinity;
			return travelMinutes(extra.state.head, st.mp) * 60 / Math.max(1e-6, scale);
		}
		function runLate(credit, clock) {
			const stops = legStops(leg);
			const from = stops.indexOf(plan.stationKey);
			const rest = stops.slice(from + 1);
			if (!rest.length) return null;
			const reg = plan.order.regular;
			return put({
				kind: "late",
				lines: [`No. ${reg} run ${credit} minute${credit === 1 ? "" : "s"} late ${STATIONS[plan.stationKey].name} to ${STATIONS[rest[rest.length - 1]].name}.`, ...rest.map((k) => `${STATIONS[k].name} ${formatClock(scheduledMinutes(k, leg) + credit)}`)],
				stationKey: plan.stationKey,
				regular: reg,
				direction: plan.order.direction,
				hungAt: [],
				madeAt: formatClock(clock),
				picked: true,
				pickedAt: formatClock(clock),
				pickedAtName: STATIONS[plan.stationKey].name
			});
		}
		return {
			get plan() {
				return plan;
			},
			get extra() {
				return extra;
			},
			get watch() {
				return watch;
			},
			get orders() {
				return orders;
			},
			get holding() {
				if (holdWatch && holdWatch.state.heldAt != null && !holdWatch.state.released) return holdPlan.stationKey;
				if (current?.picked && watch?.watch.held && !watch.watch.released) return plan.stationKey;
				if (leg === "east" && !tee.done && teeOrder.picked && tee.heldAt != null) return "leicester";
				return null;
			},
			get stopAt() {
				if (holdWatch && !holdWatch.state.released) return holdPlan.stationKey;
				if (current?.picked && watch && !watch.watch.released) return plan.stationKey;
				if (leg === "east" && !tee.done && teeOrder.picked) return "leicester";
				return null;
			},
			get hooks() {
				return orders.filter((o) => !o.picked).flatMap((o) => o.hungAt);
			},
			get lineLimit() {
				const st = extra?.state;
				return plan?.kind === "pass" && st?.cleared && ![
					"done",
					"gone",
					"returning"
				].includes(st.phase) && !plan.waive20 ? 20 : 25;
			},
			meetPending(key) {
				return !!(current && current.picked && plan && plan.stationKey === key && watch && !watch.watch.released);
			},
			run(seconds, clock, regular, real = seconds) {
				if (holdWatch) holdWatch.tick(real);
				if (!extra) return {
					notes: [],
					sounds: []
				};
				extra.state.mayEnter = !!current?.picked;
				if (watch?.watch?.held && !watch.watch.released) {
					heldReal += real;
					const scale = real > 0 ? seconds / real : 1;
					const left = MAX_HOLD_REAL_S - heldReal - 60;
					if (extra.hurry && left < etaReal(scale)) extra.hurry(Math.max(0, left), scale, regular);
				} else if (!watch?.watch?.held) heldReal = 0;
				extra.step(seconds, clock, regular);
				const help = current?.picked && !watch?.watch.released ? clearanceHelp(plan, regular.units, regular.mph) : null;
				if (Math.abs(regular.mph) >= 1) helped = false;
				if (!help || helped) return {
					notes: extra.state.notes,
					sounds: extra.state.sounds
				};
				helped = true;
				return {
					notes: [...extra.state.notes, help],
					sounds: extra.state.sounds
				};
			},
			observe({ prevMp, mp, clock, train, all, mph, regularFt, cars: nowCars }) {
				const out = [];
				if (prevMp == null) return out;
				orders.forEach((o) => {
					if (o.picked || !o.hungAt.length) return;
					const at = o === teeOrder && leg !== "east" ? "leicester" : pickedUpAt(o.hungAt, prevMp, mp);
					if (!at) return;
					o.picked = true;
					o.pickedAt = formatClock(clock);
					o.pickedAtName = STATIONS[at].name;
					o.hungAt = [];
					out.push({
						kind: "pickup",
						order: o,
						at
					});
					if (o === holdOrder) holdWatch = createHoldWatch(holdPlan);
				});
				if (holdWatch && !holdWatch.state.released) {
					const e = holdWatch.step({
						clock,
						all: all || train,
						mph
					});
					if (e?.kind === "breach") out.push({
						kind: "breach",
						which: "hold",
						place: e.place,
						stationName: holdPlan.stationName,
						regular: holdPlan.regular
					});
					else if (e?.kind === "released") {
						const annul = e.early ? put({
							kind: "annul",
							lines: [`Order No. ${holdOrder.no} is annulled.`, `No. ${holdPlan.regular} proceed from ${holdPlan.stationName}.`],
							stationKey: holdPlan.stationKey,
							regular: holdPlan.regular,
							direction: holdPlan.direction,
							hungAt: [],
							madeAt: formatClock(clock),
							picked: true,
							pickedAt: formatClock(clock),
							pickedAtName: holdPlan.stationName
						}) : null;
						out.push({
							kind: "holdDone",
							minutes: e.minutes,
							early: e.early,
							order: holdOrder,
							annul
						});
					}
				}
				const kept = watchTee({
					clock,
					all: all || train,
					mph,
					regularFt
				});
				if (kept) out.push(kept);
				if (!extra) return out;
				if (!watch.watch.released) {
					const trouble = meetTrouble(plan, {
						now: clock,
						regularMp: mp,
						regularFt,
						picked: current.picked,
						held: watch.watch.held,
						clearFt: clearRoom(nowCars || [], false)
					});
					if (trouble && reissues < 4) {
						const waiting = extra.state.phase === "waiting";
						const next = replanWorkExtra(plan, {
							now: clock,
							regularMp: mp,
							regularFt,
							extraHead: waiting && plan.start.standing === false ? null : extra.state.head,
							extraWaiting: waiting,
							clearFt: clearRoom(nowCars || [], false),
							annuls: current.picked ? current.no : null
						});
						reissues += 1;
						if (next) out.push({
							kind: "issued",
							order: retarget(next, clock),
							why: trouble
						});
					}
				}
				const broke = current.picked && watch.step({
					regular: {
						units: train,
						mph
					},
					all: all || train,
					clock,
					extra
				});
				if (broke === "breach") out.push({
					kind: "breach",
					which: "meet",
					place: watch.placeFor(),
					stationName: plan.stationName,
					regular: plan.order.regular
				});
				else if (broke === "foul") out.push({
					kind: "foul",
					which: "meet",
					place: watch.placeFor(),
					stationName: plan.stationName,
					extra: plan.extraName,
					regular: plan.order.regular
				});
				if (watch.watch.credit != null && !credited) {
					credited = true;
					const w = watch.watch;
					const sched = scheduledMinutes(plan.stationKey, leg);
					const from = Math.max(w.heldAt ?? clock, sched ?? -Infinity);
					const credit = Math.max(0, Math.round(clock - from));
					const order = credit > 0 ? runLate(credit, clock) : null;
					out.push({
						kind: "held",
						minutes: credit,
						order,
						stationName: plan.stationName,
						extra: plan.extraName
					});
				}
				return out;
			}
		};
	}
	// src/lib/dispatcherBox.js
	var FT$1 = 5280;
	var YARD_AHEAD_MP = 60 / FT$1;
	var BRIDGE_AHEAD_MP = .05;
	function nearLimit$1(mph, limit, was = false) {
		const v = Math.abs(mph);
		return Math.round(v) >= limit - 1 || was && v > limit - 2;
	}
	function switchNear(feet, mph) {
		const v = Math.abs(mph);
		return feet != null && v > .3 && feet <= Math.max(100, v * FT$1 * 30 / 3600);
	}
	function limitHere({ mp, lead, dir, lineLimit = 25 }) {
		const bridge = ((dir > 0 ? LEMON_FAIR.bridgeFrom : LEMON_FAIR.bridgeTo) - lead) * dir;
		if (onCoveredBridge(mp) || onCoveredBridge(lead) || bridge > 0 && bridge <= BRIDGE_AHEAD_MP) return {
			limit: 10,
			reason: "Covered bridge"
		};
		const yard = yardAt(lead) || yardAt(lead + dir * YARD_AHEAD_MP);
		if (yard) return {
			limit: 15,
			reason: `${STATIONS[yard].name} yard limits`
		};
		if (Math.abs(lead - mp) * FT$1 > 50 && 20 <= lineLimit) return {
			limit: 20,
			reason: "Shoving cars"
		};
		if (lineLimit < 25) return {
			limit: lineLimit,
			reason: "Following the extra"
		};
		return {
			limit: 25,
			reason: "Line clear"
		};
	}
	function whistleDue({ lead, dir, blownAt = null, blownDir = 0 }) {
		return WHISTLE_POSTS.find((p) => {
			if (p.dir !== dir) return false;
			const past = (lead - p.mp) * dir;
			if (past < -.056818181818181816 || past > .01893939393939394) return false;
			const from = blownAt == null || blownDir !== dir ? null : (blownAt - p.mp) * dir;
			return !(from != null && from >= -.028409090909090908 && from <= .01893939393939394);
		}) || null;
	}
	function nextStation({ leg, mp, arrived, held = 0 }) {
		const dir = leg === "east" ? -1 : 1;
		const next = BRANCH_TIMETABLE.stops.filter((s) => STATIONS[s.key] && scheduledMinutes(s.key, leg) != null).sort((a, b) => (STATIONS[a.key].mp - STATIONS[b.key].mp) * dir).slice(1).find((s) => !arrived(s.key) && (STATIONS[s.key].mp - mp) * dir > -.1) || null;
		if (!next) return {
			next: "",
			due: ""
		};
		return {
			next: STATIONS[next.key].name,
			due: formatClock(scheduledMinutes(next.key, leg) + held)
		};
	}
	function boxState$1({ mp, mph, ends, dir, leg, lineLimit, holding, stopAt, blownAt, blownDir, againstFt = null, wasNear = false, arrived, held, clock, score, order, paused, done }) {
		const lead = ends ? dir > 0 ? ends[1] : ends[0] : mp;
		const { limit, reason } = limitHere({
			mp,
			lead,
			dir,
			lineLimit
		});
		const stop = !holding && stopAt && yardAt(mp) === stopAt ? stopAt : null;
		const red = holding || (stop && yardAt(lead) !== stop ? stop : null);
		const post = !done && !red && Math.abs(mph) > .3 ? whistleDue({
			lead,
			dir,
			blownAt,
			blownDir
		}) : null;
		const against = !done && switchNear(againstFt, mph);
		const near = !done && nearLimit$1(mph, limit, wasNear);
		return {
			v: 1,
			signal: done ? "off" : red || against || near ? "red" : post ? "yellow" : limit < 25 ? "yellow" : "green",
			flash: !paused && (against || near || !!post),
			whistle: !!post,
			near,
			reason: done ? "Trip complete" : against ? "Switch set against you" : red ? `Hold at ${STATIONS[red].name}` : post ? "Whistle for the crossing" : near ? overLimit(mph, limit) ? "Over the limit" : "Close to the limit" : stop ? `Order: stop at ${STATIONS[stop].name}` : reason,
			limit,
			mph: Math.round(Math.abs(mph)),
			over: overLimit(mph, limit),
			clock: formatClock(clock),
			...nextStation({
				leg,
				mp,
				arrived,
				held
			}),
			train: leg === "east" ? "458" : "457",
			score,
			order: order ? {
				no: order.no,
				lines: order.lines
			} : null,
			paused: !!paused,
			done: !!done
		};
	}
	// src/data/rulebook.js
	var RULE_STATIONS = [
		["LJ", "Leicester Junction"],
		["WH", "Whiting"],
		["SH", "Shoreham"],
		["OR", "Orwell"],
		["HC", "Hough's Crossing"],
		["LP", "Larrabee's Point"]
	];
	var RULE_DEFINITIONS = [
		["MP", "Milepost. They are posted throughout the game, from 0.0 on the branch at the wye at LJ to 13.49 at the end of the line at Lake Champlain. LJ station, on T, is at about MP -0.34."],
		["STD", "Station Detail Graphic."],
		["Arrival", "Combine car (or caboose if there is no combine car) stops within +/- 20' of a station MP."],
		["Arrival on time", "The combine (or caboose) comes to a stand at the station no more than 5 minutes after the timetable time. Arriving early is on time: the train may stand there until its time. A train that leaves a station without the combine ever standing there loses 25 points. At LP the train has arrived when it first stands within the yard limits. At LJ it arrives when the combine stands at the station, the last move of the trip, and is timed from its first stand in the yard limits, so the combine and caboose may be left standing while the coal shed and interchange cars are worked, without penalty."],
		["Spot", "Uncouple from a freight car on a siding or spur."],
		["Departure", "A train has left a station once its combine and caboose are both past the station's far yard limit in the direction of travel. Set-outs are judged then."],
		["Correctly Spot", "Uncouple from a freight car +/- 20' of an industry MP on a siding or spur. Several cars for the same industry left together count as one cut, correctly spotted when the middle of the cut is +/- 20' of the industry MP."],
		["Flying switch", "A car cut loose while moving, which rolls in on its own after the switch is thrown behind the engine. It is correctly spotted if it comes to rest +/- 20' of its industry MP."],
		["Cut", "Two or more cars left together for one industry, or delivered at one end of the branch."],
		["Deliver", "Bring cars to an end of the branch: onto the team track (T) at LJ, or to the end of the line past the station at LP. All the cars delivered at one end count as one cut, and they need not stand at a mark."],
		["Shoving", "Running with cars ahead of the engine."],
		["In yard limits", "A train is held to the yard's speed from the moment its leading end (the engine, or the foremost car when shoving) reaches the first yard limit board until it reaches the board at the far end. The yard limit boards stand 0.1 mile beyond the outermost track at each end, on the right of trains coming in. The 25 board for trains leaving the yard stands there, on their right, and the points for holding 15 mph are paid there. (Leaving Shoreham westbound a 10 board comes first, for the covered bridge.)"],
		["Train order", "A Form 19 from the dispatcher, picked up off a station's hook as the engine passes the station, on any track. It cannot be read until it is picked up, and it takes precedence over the waybills."],
		["Hold order", "A train order holding the train at a station until a stated time, for the line's own reasons. It is hung at that station, and it can hold the train no more than six real minutes from the time it is read."],
		["Run-late order", "After a meet, the order giving the train's new times: the timetable plus the minutes held for the work extra. Arrivals are scored against it."]
	];
	var RULE_ADDED = [
		[25, "A cut of two or more cars correctly spotted at its industry, or delivered on T at LJ or at the end of the line at LP, per Waybill instructions, however many cars are in it."],
		[10, "A single car correctly spotted or delivered."],
		[30, "A car or a cut correctly spotted at its industry by a flying switch, in place of the 10 or 25."],
		[5, "Each waybilled car picked up from the industry where it is waiting, before the train has left that station's yard limits."],
		[10, "A meet order or a hold order carried out without once being broken."],
		[5, "Arrival on time at any station."],
		[5, "The combine (or caboose) stopped within +/- 20' of a station MP."],
		[5, "Sound the whistle between the W sign on the right of the track, 900 ft out, and the road or farm crossing it guards: begun no more than 100 ft past the W sign, the whole signal (long, long, short, long) finished before the train reaches the road; a pull of the cord cuts the last signal short and starts afresh (every pass over a crossing needs its own whistle, forward or backing up; the points are paid once for each crossing on a trip, but a pass without a whistle costs points every time; a pass counts again once the train has backed clear of the road). No W sign stands inside yard limits: a crossing inside a yard is guarded by the crew, unless its W sign would naturally stand outside the yard, where it then stands. The whistle is judged only for a train that has come past a W sign outside yard limits, and only on that pass; switching back and forth over a crossing inside a yard needs no whistle, and blowing there is the crew's choice."],
		[50, "At the end of a trip on which no crossing was missed."],
		[5, "Enter and maintain speed of 15 mph or less between a station's Yard Limit signs (a 15 MPH AHEAD sign gives warning). Paid as the train reaches the far sign, once for each yard on a trip."],
		[5, "Couple to a car or string of cars at 5 mph or less. Paid once for each car on a trip."],
		[5, "Maintain speed of 25 mph or less on the line between yard limits (20 mph or less when shoving cars ahead of the engine, or once an Extra has passed the train, unless a train order says the train need not hold 20 mph behind it). Paid once for each run between stations."],
		[10, "Cross the Shoreham covered bridge at 10 mph or less. Paid once on a trip."]
	];
	var RULE_SUBTRACTED = [
		[10, "Late Arrival at any station."],
		[25, "Leaving a station without the combine (or caboose) ever having stood at it."],
		[10, "Failure to begin the whistle between 50 yards short of the W sign and 100 ft past it, or to finish the whole signal before the road."],
		[10, "Exceed 15 mph upon entering or while operating inside yard limits."],
		[10, "A single car incorrectly spotted per Waybill instructions."],
		[25, "A cut of two or more cars incorrectly spotted, however many cars are in it."],
		[10, "Each time a car or string of cars is coupled at more than 5 mph."],
		[25, "Each time the engine, the end of the train, or a loose cut runs into a switch set against the move."],
		[25, "Each time the train, or a loose cut, strikes a car left standing too near the track it is on. The train stops there and must back away from the car before carrying on. A car on a siding or spur is clear of the next track about 110 ft in from the switch."],
		[10, "Each time the engine, the end of the train, or a loose cut hits the bumper at the end of a track faster than 5 mph."],
		[10, "Failure to maintain speed of 25 mph or less on the line between yard limits (20 mph when shoving, or behind an Extra that has passed)."],
		[25, "Exceed 10 mph on the Shoreham covered bridge."],
		[20, "Not being where a train order puts the train: leaving the station before the order releases it, or, when the Extra comes up to the meet, standing at the station anywhere but wholly on the track the order names and clear of its switches (about 110 ft in from each). The train is then moved to where the order says it must stand."],
		[25, "Spotting a car with the combine or caboose still on the engine's train (leave them on the main first), unless the car is spotted by a flying switch."],
		[25, "Spotting a car at a station before the combine (or caboose) has made the arrival at its depot. The combine is spotted first; the exceptions are clearing the line for the Extra, and cars arriving ahead of the engine for a facing-point spur, which may be spotted first with the combine and caboose left short of the station (the arrival is then timed from the train's first stand in the yard limits). The rule does not apply at LJ at the end of an Eastbound trip, where the combine comes last."],
		[25, "Spotting a car at a meeting station before the meet is complete (the order is fulfilled first), unless the car is spotted by a flying switch."],
		[20, "At the end of the trip, each car not picked up, not delivered, or left anywhere but its destination."],
		[10, "At the end of the trip, each freight car still coupled to the train (only the engine, combine and caboose should finish, with any empties billed to the end of the line at LP), where not already counted above."]
	];
	var RULE_SCORING = [
		"A player must complete a trip from LJ to LP or LP to LJ to record a Logbook score.",
		"Every point event will trigger a brief graphic of the points awarded.",
		"Speeds are judged in whole miles an hour, as the speed is shown: with 15 showing, the train is holding 15. A speeding fine names the highest speed and where it was reached.",
		"A Westbound trip is complete when the engine, combine and caboose go to the end of the line at MP 13.49 at LP, with any empties billed there. Every other car should be spotted first. With cars ahead of the engine, it ends as they come to a stand at the end of the track.",
		"An empty may be billed from one station to another along the way, such as a boxcar unloaded at Whiting and wanted at Orwell. On a Westbound trip some are billed to the end of the line: pick them up and take them through on the train.",
		"An Eastbound trip is complete when the cars for the LJ interchange have been spotted on the team track (T) and the combine stands on T at Leicester Junction station, 0.1 mile south of the wye. The station is at the far end of the yard, so the combine is placed there last: leave the combine and caboose standing west of the station, with or without other cars, while the engine sets out at the coal shed and on T. The arrival is timed from the train's first stand in the yard limits. A Westbound trip begins with the caboose at the station on T.",
		"Every new game starts afresh, with a new draw of cars to be handled. Westbound and Eastbound games alternate, each with its own score.",
		"A car already standing at an industry that is not waybilled to move this game is no work of yours and stays put. Cars billed to that industry join it and make one cut with it, and they are correctly spotted when the middle of the whole cut stands within 20' of the industry MP (or when the standing car is still within 20' of it). Such a car may be found (decided at random at the start of the game) at the LJ coal shed, OR Feed, and the HC creamery and coal shed, which have room to unload just one car.",
		"Trip completion will trigger the crew logbook window to open and pause the game until the window is closed.",
		"A run can be given up at any time with Abandon this run, at the foot of the Documents list. Nothing is recorded, and a fresh run in the same direction is made up.",
		"Rutland freights pass on the main line (M) at LJ at 25 to 50 mph, the longer the slower: on most trips one goes by as a Westbound train leaves, one as an Eastbound train arrives, and another every 8 to 15 minutes while the crew works there. The branch's trains never go on M.",
		"On some trips the Green Mountain Flyer calls at LJ, and on others a Farm Special comes up from Rutland and runs out over the branch, going home to Rutland at the end of its day. Either comes off M onto T by the switches at the two ends of the station. The train must stay clear of T while a passenger train is coming to the station or standing there. A Westbound trip that finds one there starts already on the south leg of the wye. An Eastbound train picks up an order at Whiting to hold on the wye until the passenger train is clear of LJ.",
		"The Farm Special is met, or let by, under train orders just as the Extra is, and may stop at any of the stations on the line, which its order names. It keeps to 15 mph in yard limits and 25 mph on the line.",
		"About one trip in three is run at night, in any season, from a full moon to none at all. Everything happens 13 hours later by the clock (No. 457 leaves LJ at 9:00 PM), and the rules and points are the same as by day.",
		"Running with cars shoved ahead of the engine, as the facing-point spurs at Orwell, Hough's Crossing and LJ may need (see the Station maps), is allowed, at 20 mph or less on the line.",
		"A meet order names the station and the track, and holds the train until the Extra is clear. Orders are picked up and opened automatically as the engine passes a station where one is in effect. Once the meet order has been read, the Extra may enter its own track at the meeting station and wait there for the train; until then it stays outside the station's yard limits. The Extra never holds the train more than six real minutes; it keeps to 7 mph in yard limits and 10 mph on the SH covered bridge.",
		"On a westbound trip with cars to set out or pick up at Larrabee's Point (not counting empties taken through to the end of the line), the Extra never ties up there, where it would stand in the train's way: it comes east from Larrabee's Point to meet the train, or meets it twice, going out and coming back.",
		"At the end of a trip the scorecard shows a map of each station where cars were left, every car drawn where it came to rest with its number: green if set out as billed, red if its work was not done, grey if it is still being unloaded, blue for the engine, combine and caboose.",
		"Now and then the dispatcher also holds the train at a station with a hold order (a section gang at work, cattle on the track, a late passenger). It is picked up at that station, and holds the train until the time it names, or six real minutes from its reading, whichever comes first. Leaving before then costs 20 points and the train is set back at the station. The time held is allowed on later arrivals. A hold called off before its time is annulled by a new train order, handed up at the station and kept in the order book: every change to an order comes as an order of its own.",
		"A trip finished without a single point lost is a Perfect Game, and is shown as one at the end.",
		"The scorecard also gives the score as a percentage of the points possible: everything the trip had to give a faultless crew, counted from the cars it was drawn, the crossings, stations and orders it met. The 100 points a run opens with are left out of it. The extra for a flying switch is over and above, so it can make up for points lost elsewhere, but no trip counts for more than 100%.",
		"Promotion on the crew roster goes by service credits: 1 for each trip finished, 1 more for 75% or better of the points possible, and 5 more for a Perfect Game. A section hand becomes Brakeman at 4 credits, Fireman at 10, Engineer at 18, and Conductor at 30, a conductor having run at least one Perfect Game.",
		"If a car of the train stands on a switch, the next switch beyond it, following the rails as that switch is lined, is the one the crew works: standing on a siding switch lined for the siding, that is the next switch inside the siding. A switch more than 1,000 ft off is out of reach and cannot be worked from the cab.",
		"Train orders are fluid. If the train cannot keep a meet as ordered (it has passed the meeting station without the order, cannot reach it in time, or is too long for the track named), a new order annulling the old one is hung at the next station ahead.",
		"After a meet, the time held past the timetable goes into a run-late order: every later arrival is scored against the timetable plus that time.",
		"Players begin a run with a score of 100 and points are subsequently added or subtracted as follows:"
	];
	// src/data/media.js
	var WHISTLE_SOUND = "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/49b9a71d5_whistle.wav";
	var COUPLING_SOUND = "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/e94f40b68_coupling.mp3";
	var STATION_MOVING_SOUND = "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/7f7660607_NewRecording19-1.wav";
	// src/lib/trainStart.js
	var TURN_MP = END_OF_LINE_MP;
	function madeUpAt(leg, consistFt, turnouts, onWye = false) {
		if (leg === "east") {
			const pol = -1;
			const mp = TURN_MP + pol * consistFt / 5280;
			return {
				mp,
				track: null,
				pol,
				path: [{
					track: null,
					from: mp - pol * .35,
					to: mp
				}]
			};
		}
		if (onWye) {
			const from = JUNCTION_TRACK_BY_ID["lj-wye-s"].mp0 + 25 / 5280;
			const s = {
				mp: from,
				v: 0,
				track: "lj-wye-s",
				pol: 1,
				path: [{
					track: "lj-wye-s",
					from: from - .004,
					to: from
				}]
			};
			moveAlongRail(s, consistFt / 5280, turnouts);
			return {
				mp: s.mp,
				track: s.track,
				pol: 1,
				path: s.path
			};
		}
		const s = {
			mp: LJ_STATION_T_MP,
			v: 0,
			track: "lj-t",
			pol: 1,
			path: [{
				track: "lj-t",
				from: LJ_STATION_T_MP - .05,
				to: LJ_STATION_T_MP
			}]
		};
		moveAlongRail(s, consistFt / 5280, turnouts);
		return {
			mp: s.mp,
			track: s.track,
			pol: 1,
			path: s.path
		};
	}
	// src/lib/rutlandFreights.js
	var FT = 5280;
	var GAP_FT = 1.5;
	var FREIGHT_ENGINES = ["83", "91"];
	var FREIGHT_CABOOSE = {
		number: "36",
		road: "Rutland",
		color: "#7c3024"
	};
	var APART_MINUTES = [8, 15];
	var CARS = [14, 56];
	var PASSING_CARS = [16, 34];
	var MPH = [25, 50];
	var FREIGHT_CARS = [
		{
			type: "boxcar",
			road: "Rutland",
			number: "32145",
			color: "#8a3b26",
			w: 3
		},
		{
			type: "boxcar",
			road: "Rutland",
			number: "32611",
			color: "#84391f",
			w: 3
		},
		{
			type: "boxcar",
			road: "Boston & Maine",
			number: "74012",
			color: "#6e2d20",
			w: 2.5
		},
		{
			type: "boxcar",
			road: "Boston & Maine",
			number: "75530",
			color: "#723022",
			w: 2
		},
		{
			type: "boxcar",
			road: "New York Central",
			number: "174209",
			color: "#5c2a1f",
			w: 2.5
		},
		{
			type: "boxcar",
			road: "New York Central",
			number: "160877",
			color: "#622c20",
			w: 2
		},
		{
			type: "boxcar",
			road: "Delaware & Hudson",
			number: "21880",
			color: "#7a3424",
			w: 1.2
		},
		{
			type: "boxcar",
			road: "Central Vermont",
			number: "41562",
			color: "#7d3a25",
			w: 1.2
		},
		{
			type: "boxcar",
			road: "Canadian Pacific",
			number: "223906",
			color: "#8c2f1f",
			w: 1
		},
		{
			type: "boxcar",
			road: "Pennsylvania",
			number: "47120",
			color: "#6a2a1e",
			w: 1
		},
		{
			type: "boxcar",
			road: "Erie",
			number: "85211",
			color: "#5e3022",
			w: .7
		},
		{
			type: "boxcar",
			road: "Lackawanna",
			number: "46390",
			color: "#6b3525",
			w: .7
		},
		{
			type: "boxcar",
			road: "Nickel Plate Road",
			number: "18744",
			color: "#7b2f22",
			w: .6
		},
		{
			type: "tank",
			road: "Rutland",
			number: "1520",
			color: "#1f2022",
			w: .8
		},
		{
			type: "tank",
			road: "New York Central",
			number: "19560",
			color: "#202122",
			w: .8
		},
		{
			type: "hopper",
			road: "Rutland",
			number: "8822",
			color: "#232425",
			w: 1.2
		},
		{
			type: "hopper",
			road: "Boston & Maine",
			number: "6210",
			color: "#2a2b2c",
			w: 1
		},
		{
			type: "hopper",
			road: "New York Central",
			number: "873544",
			color: "#252627",
			w: 1
		},
		{
			type: "hopper",
			road: "Delaware & Hudson",
			number: "9330",
			color: "#4a2a1e",
			w: .8
		},
		{
			type: "gondola",
			road: "Rutland",
			number: "9103",
			color: "#4d2b1f",
			w: .8
		},
		{
			type: "gondola",
			road: "Boston & Maine",
			number: "9516",
			color: "#2a2b2c",
			w: .7
		},
		{
			type: "gondola",
			road: "New York Central",
			number: "702334",
			color: "#3b2a22",
			w: .7
		},
		{
			type: "flat",
			road: "Rutland",
			number: "3014",
			color: "#3d3028",
			w: .5
		},
		{
			type: "flat",
			road: "New York Central",
			number: "499120",
			color: "#3a2e27",
			w: .5
		},
		{
			type: "milk",
			road: "Rutland",
			number: "590",
			color: "#e8e2cf",
			w: .8
		},
		{
			type: "milk",
			road: "Rutland",
			number: "595",
			color: "#e8e2cf",
			w: .6
		}
	];
	var pick = (list, r) => {
		const total = list.reduce((s, x) => s + x.w, 0);
		let t = r() * total;
		for (const x of list) {
			t -= x.w;
			if (t <= 0) return x;
		}
		return list[list.length - 1];
	};
	var between = ([a, b], r) => a + (b - a) * r();
	function freightMph(cars) {
		const f = Math.max(0, Math.min(1, (cars - CARS[0]) / (CARS[1] - CARS[0])));
		return Math.round(MPH[1] - (MPH[1] - MPH[0]) * f);
	}
	function makeFreight(r, serial, size = CARS, engines = FREIGHT_ENGINES) {
		const n = Math.round(between(size, r));
		const engine = engines[Math.floor(r() * engines.length)];
		const units = [{
			id: `rf${serial}-loco`,
			type: "loco",
			number: engine,
			road: "Rutland"
		}];
		for (let i = 0; i < n; i++) {
			const car = pick(FREIGHT_CARS, r);
			units.push({
				id: `rf${serial}-${i}`,
				type: car.type,
				number: car.number,
				road: car.road,
				color: car.color
			});
		}
		units.push({
			id: `rf${serial}-cab`,
			type: "caboose",
			...FREIGHT_CABOOSE
		});
		const lens = units.map((u) => unitLen(u.type));
		return {
			units,
			lens,
			lengthFt: lens.reduce((s, l) => s + l + GAP_FT, 0),
			dir: r() < .5 ? 1 : -1,
			mph: freightMph(n),
			cars: n,
			engine
		};
	}
	function createRutlandFreights({ rng = Math.random, startMinutes = 0, leg = "west", no91 = false } = {}) {
		const M = JUNCTION_TRACK_BY_ID["lj-ml"];
		let serial = 0;
		let next = leg === "east" || rng() < .8 ? startMinutes : startMinutes + between(APART_MINUTES, rng);
		let train = null;
		let head = 0;
		function step(dtSec, clock, engineMp = 0, wait = false) {
			if (!train && !wait && clock >= next && engineMp < .6) {
				serial += 1;
				train = makeFreight(rng, serial, serial === 1 ? PASSING_CARS : CARS, no91 ? ["83"] : FREIGHT_ENGINES);
				head = train.dir > 0 ? M.mp0 : M.mp1;
			}
			if (!train) return;
			head += train.dir * train.mph * 1.46667 * dtSec / FT;
			const tail = head - train.dir * train.lengthFt / FT;
			if (train.dir > 0 && tail > M.mp1 || train.dir < 0 && tail < M.mp0) {
				train = null;
				next = clock + between(APART_MINUTES, rng);
			}
		}
		function units() {
			if (!train) return [];
			const out = [];
			let back = 0;
			train.units.forEach((u, i) => {
				const centre = back + train.lens[i] / 2;
				back += train.lens[i] + GAP_FT;
				const mp = head - train.dir * centre / FT;
				if (mp < M.mp0 || mp > M.mp1) return;
				out.push({
					...u,
					mp,
					track: "lj-ml",
					pol: train.dir,
					len: train.lens[i],
					attached: false,
					freight: true
				});
			});
			return out;
		}
		return {
			step,
			units,
			get running() {
				return train ? {
					engine: train.engine,
					cars: train.cars,
					mph: train.mph,
					dir: train.dir,
					head
				} : null;
			}
		};
	}
	// tvos/core/entry.js
	var sim;
	var turnouts;
	var drawn = [];
	var happened = [];
	var picked = null;
	var paidDepots = /* @__PURE__ */ new Set();
	var fresh = [];
	var history = [];
	var keeper = createScoreKeeper({ onEvent: (e) => {
		fresh.push(e);
		history.push(e);
	} });
	var cutBang = false;
	function ranOut(hit) {
		if (trip) return;
		const fine = runOutFine(hit);
		if (fine) keeper.add(-fine.points, fine.label);
	}
	var yard = createYard({ events: (e) => {
		if (e.kind === "runout") {
			ranOut(e.hit);
			cutBang = true;
		}
		if (e.kind === "struck") {
			keeper.fine(25, `Struck ${e.car}, standing too near the track`);
			notes.push(`Collision: −25. ${struckNote(e)}`);
			cutBang = true;
			if (!e.by) setBack = true;
		}
		if (e.kind === "couple" && e.closing) keeper.coupled(e.speed, e.id);
		if (e.kind === "couple") keeper.pickedUp(e.pickups);
		if (e.kind === "setOut") keeper.spotted(e.correct, e.what);
		if (e.kind === "cut" && e.spots > 0 && !e.underWay) {
			const where = STATIONS[e.stationKey]?.name || "";
			if (e.towed) keeper.fine(25, `Spotted at ${where} with the combine or caboose on the train`);
			if (work && work.meetPending(e.stationKey)) keeper.fine(25, `Spotted at ${where} before the meet: the order comes first`);
		}
		if (e.kind === "cut" && e.spots > 0) {
			const where = STATIONS[e.stationKey]?.name || "";
			if (beforeArrival(e, {
				leg,
				arrived: (k) => keeper.hasArrived(k),
				meetPending: (k) => !!work && work.meetPending(k)
			})) keeper.fine(25, `Switched at ${where} before the combine arrived at the depot`);
			else if (!keeper.hasArrived(e.stationKey) && facingPointWork(e, leg)) keeper.excuse(e.stationKey);
		}
		happened.push(e);
	} });
	var leg = "west";
	var trip = null;
	var lastMp = null;
	var travel = 1;
	var blown = null;
	var nearLimit = false;
	var work = null;
	var book = [];
	var orderDate = "";
	var askedSeasons = [];
	var notes = [];
	var endHint = "";
	var openOrders = false;
	var extraSounds = [];
	var setBack = false;
	var testRng = null;
	var rate = 1;
	var rateYard = null;
	var clock = 480;
	var departed = false;
	var lastCard = null;
	var jumped = /* @__PURE__ */ new Set();
	var atSt = null;
	var RETURN_MINUTES = BRANCH_TIMETABLE.stops.find((s) => s.key === "larrabee").south.time;
	function init(startMp, startLeg = "west") {
		if (askedSeasons.length) setSeason(askedSeasons.length > 1 ? askedSeasons.shift() : askedSeasons[0]);
		else drawSeason();
		turnouts = initTurnouts();
		leg = startLeg === "east" ? "east" : "west";
		makeUp(startMp);
		keeper.reset();
		fresh = [];
		history = [];
		trip = null;
		lastMp = null;
		travel = leg === "east" ? -1 : 1;
		blown = null;
		nearLimit = false;
		clock = leg === "east" ? RETURN_MINUTES : 480;
		freights = createRutlandFreights({
			rng: testRng || Math.random,
			startMinutes: clock,
			leg,
			no91: !!yard.flyer || !!yard.farmKind
		});
		departed = false;
		jumped.clear();
		rate = 1;
		rateYard = null;
		planWork();
	}
	function planWork() {
		book = [];
		orderDate = tripDate(testRng || Math.random);
		setBack = false;
		work = createDispatcher({
			leg,
			now: clock,
			regularMp: branchMpOf(sim.track, sim.mp),
			regularFt: yard.consistFt() + unitLen("loco"),
			cars: yard.cars,
			rng: testRng || Math.random,
			flyer: yard.flyer,
			farm: yard.farmKind
		});
		if (!work.extra && !work.orders.length) work = null;
	}
	var freights = null;
	function freightUnits() {
		if (!freights) return [];
		return [...yard.flyer ? yard.flyer.units().map((u) => ({
			...u,
			model: u.type === "loco" ? `rf-${u.number}` : paxModel(u)
		})) : [], ...freights.units().map((u) => ({
			...u,
			model: u.type === "loco" ? `rf-${u.number}` : u.type === "caboose" ? `caboose-${u.number}` : `rf-${u.number}`
		}))];
	}
	function workUnits() {
		if (!work?.extra) return [];
		return work.extra.units().map((u) => ({
			...u,
			model: u.passenger ? u.type === "loco" ? `rf-${u.number}` : paxModel(u) : u.type === "loco" ? "work-74" : u.type === "crane" ? "work-crane" : u.type === "caboose" ? `caboose-${u.number}` : `work-${u.number}`
		}));
	}
	function makeUp(startMp) {
		endHint = "";
		yard.reset(leg);
		if (startMp > 0) {
			const pol = leg === "east" ? -1 : 1;
			sim = {
				mp: startMp,
				v: 0,
				track: null,
				pol,
				path: [{
					track: null,
					from: startMp - pol * .35,
					to: startMp
				}]
			};
		} else {
			const m = madeUpAt(leg, yard.consistFt(), turnouts, yard.startOnWye);
			sim = {
				mp: m.mp,
				v: 0,
				track: m.track,
				pol: m.pol,
				path: m.path
			};
		}
		picked = null;
		paidDepots = /* @__PURE__ */ new Set();
		happened = [];
		yard.prepare(sim, turnouts);
		yard.settle(0, sim, turnouts);
		drawn = yard.everything();
	}
	function poses(list) {
		const out = [];
		for (let i = 0; i < list.length; i += 3) {
			const u = drawn[list[i]];
			if (!u) {
				out.push(0, 0, 0);
				continue;
			}
			const a = railPoint(u, list[i + 1] + list[i + 2], turnouts);
			const b = railPoint(u, list[i + 1] - list[i + 2], turnouts);
			out.push((a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(-(a.z - b.z), a.x - b.x));
		}
		return out;
	}
	function pose() {
		const p = onTrack(sim.track, sim.mp);
		const q = onTrack(sim.track, sim.mp + .002);
		let hx = q.x - p.x;
		let hz = q.z - p.z;
		const len = Math.hypot(hx, hz) || 1;
		hx = hx / len * sim.pol;
		hz = hz / len * sim.pol;
		return {
			x: p.x,
			z: p.z,
			hx,
			hz
		};
	}
	var clatter = createClatter();
	function step(dt, throttle, brake, reverser) {
		if (trip) {
			throttle = 0;
			brake = 100;
		}
		const span = dt * rate;
		yard.prepare(sim, turnouts);
		const lim = yard.limits;
		const extraOn = [...work?.extra ? work.extra.units() : [], ...yard.flyer ? yard.flyer.units() : []];
		[limitsForExtra(yard.placed, extraOn), heldByExtra(strikeLimits(yard.placed, extraOn, turnouts, 25))].forEach((set) => Object.entries(set).forEach(([d, l]) => {
			if (!lim[d] || l.feet < lim[d].feet) lim[d] = l;
		}));
		stepSim(sim, {
			throttle,
			brake,
			reverser,
			cars: yard.coupledCount(),
			turnouts,
			limits: { current: yard.limits }
		}, span);
		if (sim.path.length > 40) sim.path.splice(0, sim.path.length - 40);
		const stationKey = yard.settle(span, sim, turnouts);
		if (stationKey !== rateYard) {
			if (!!stationKey !== !!rateYard) rate = stationKey ? 1 : 3;
			rateYard = stationKey;
		}
		drawn = yard.everything();
		if (picked && !yard.drawbars().some((d) => d.key === picked)) picked = null;
		const st = stationAt(sim.mp, Math.abs(sim.v));
		atSt = stationKey || st;
		const clacks = clatter(yard.placed, sim.v);
		const hit = sim.bang || null;
		const bang = !!hit || cutBang;
		sim.bang = false;
		cutBang = false;
		if (hit) ranOut(hit);
		const moving = Math.abs(sim.v) > .3;
		if (moving) departed = true;
		if (moving && lastCard && !trip) lastCard = null;
		if (departed && !trip) {
			clock += span / 60;
			const flyer = yard.flyer;
			const wants = !!work?.extra?.wantsMain(clock);
			if (freights) freights.step(span, clock, branchMpOf(sim.track, sim.mp), wants || !!flyer?.busy);
			if (flyer) {
				flyer.step(span, {
					engineMp: branchMpOf(sim.track, sim.mp),
					others: yard.placed,
					wait: wants || !!freights?.running
				});
				notes.push(...flyer.state.notes);
				extraSounds.push(...flyer.state.sounds);
			}
			const mainTaken = !!freights?.running || !!(flyer && flyer.state.phase !== "due" && flyer.busy);
			if (work) {
				const train = yard.placed.filter((u) => u.attached);
				const said = work.run(span, clock, {
					units: train,
					mph: sim.v,
					others: yard.everything().filter((u) => !u.attached),
					mainTaken
				}, dt);
				notes.push(...said.notes);
				extraSounds.push(...said.sounds);
			}
		}
		watchOrder(lastMp, branchMpOf(sim.track, sim.mp));
		drawn = [
			...drawn,
			...workUnits(),
			...freightUnits()
		];
		const direction = leg;
		if (departed && st && !jumped.has(st)) {
			const sched = scheduledMinutes(st, direction);
			if (sched != null && clock < sched) {
				jumped.add(st);
				clock = sched;
			}
		}
		keeper.update({
			active: true,
			mp: branchMpOf(sim.track, sim.mp),
			mph: sim.v,
			stationKey,
			atStation: st,
			clockMinutes: clock,
			direction,
			ends: trainEnds(yard.placed),
			lineLimit: work ? work.lineLimit : 25
		});
		if (!trip) for (const s of passengerSpots(yard.placed, yard.direction, paidDepots, sim.v)) {
			paidDepots.add(s.key);
			keeper.arrive(s.key, clock);
			keeper.depot(`${s.label} spotted at ${s.name}`);
		}
		const prev = lastMp;
		lastMp = branchMpOf(sim.track, sim.mp);
		if (prev != null && lastMp !== prev) travel = Math.sign(lastMp - prev);
		if (!trip && prev != null) {
			if (leg === "west") {
				if (prev < TURN_MP && lastMp >= TURN_MP || yard.westboundDone(sim)) finish();
			} else {
				const end = yard.eastboundDone(sim);
				if (end.done) finish();
				else if (end.why && end.why !== endHint) {
					endHint = end.why;
					notes.push(end.why);
				}
			}
		}
		const events = fresh;
		fresh = [];
		return {
			mp: sim.mp,
			mph: sim.v,
			track: sim.track || "main",
			station: st ? STATIONS[st]?.name || "" : "",
			yard: stationKey ? STATIONS[stationKey]?.name || "" : "",
			moving,
			inYard: inYardLimits$1(branchMpOf(sim.track, sim.mp)),
			bang,
			score: keeper.score,
			clock,
			timeScale: rate,
			clockText: formatClock(clock),
			leg,
			tripDone: !!trip,
			events: events.map((e) => ({
				points: e.points,
				label: e.label
			})),
			happened: happened.splice(0).map((e) => e.kind),
			notes: notes.splice(0),
			openOrders: (() => {
				const o = openOrders;
				openOrders = false;
				return o;
			})(),
			extra: work?.extra && work.orders.some((o) => o.kind === "meet" && o.picked) ? work.extra.status(clock) || "" : "",
			extraNear: work?.extra && Number.isFinite(work.extra.state.nearFt) ? work.extra.state.nearFt : -1,
			extraMph: work?.extra ? work.extra.state.mph : 0,
			extraSounds: extraSounds.splice(0),
			hooks: work ? work.hooks : [],
			setBack: takeSetBack(),
			clacks,
			...pose()
		};
	}
	function takeSetBack() {
		const was = setBack;
		setBack = false;
		return was;
	}
	function putTrainAt(place) {
		const pol = place.dir;
		sim.mp = place.mp;
		sim.v = 0;
		sim.track = place.track;
		sim.pol = pol;
		sim.path = place.track ? [{
			track: null,
			from: place.from - pol * .35,
			to: place.from
		}, {
			track: place.track,
			from: place.from,
			to: place.mp
		}] : [{
			track: null,
			from: place.mp - pol * .35,
			to: place.mp
		}];
		yard.prepare(sim, turnouts);
		yard.settle(0, sim, turnouts);
		lastMp = sim.mp;
		setBack = true;
	}
	function watchOrder(prev, mp) {
		if (!work || prev == null || trip) return;
		const train = yard.placed.filter((u) => u.attached);
		const file = (o) => book.push(deliveredOrder({
			plan: {
				stationKey: o.stationKey,
				order: {
					lines: o.lines,
					regular: o.regular,
					direction: o.direction
				}
			},
			no: o.no,
			date: orderDate,
			madeAt: o.madeAt,
			pickedAt: o.pickedAt,
			pickedAtName: o.pickedAtName
		}));
		work.observe({
			prevMp: prev,
			mp,
			clock,
			train,
			all: yard.placed,
			mph: sim.v,
			regularFt: yard.consistFt() + unitLen("loco"),
			cars: yard.cars
		}).forEach((e) => {
			if (e.kind === "pickup") {
				file(e.order);
				openOrders = true;
				notes.push(`Train order No. ${e.order.no} picked up at ${STATIONS[e.at].name}: ${e.order.lines.join(" ")}`);
			} else if (e.kind === "issued") {
				const at = e.order.hungAt.map((k) => STATIONS[k].name).join(", ");
				notes.push(`New train order No. ${e.order.no} put out${at ? ` at ${at}` : ""}: the meet as first ordered can no longer be kept.`);
			} else if (e.kind === "breach") {
				keeper.orderBroken(e.which, -20, e.label || `Left ${e.stationName} against train order`);
				putTrainAt(e.place);
				notes.push(`Against the order: -20. No. ${e.regular} is set back at ${e.stationName} to hold as the order says.`);
			} else if (e.kind === "foul") {
				keeper.orderBroken(e.which, -20, `Not where the order puts No. ${e.regular} at ${e.stationName} when ${e.extra} arrived`);
				putTrainAt(e.place);
				notes.push(`Against the order: -20. ${e.extra} has arrived at ${e.stationName}. No. ${e.regular} is put where the order says it must stand.`);
			} else if (e.kind === "holdDone") {
				keeper.orderKept(e.order.kind === "clear" ? "clear" : "hold", `Held at ${STATIONS[e.order.stationKey]?.name || ""} as ordered`);
				if (e.minutes > 0) keeper.creditHeld(e.minutes);
				if (e.annul) {
					file(e.annul);
					openOrders = true;
				}
				const at = STATIONS[e.order.stationKey]?.name || "";
				notes.push((e.early ? `Train order No. ${e.annul?.no ?? ""}: order No. ${e.order.no} annulled, proceed from ${at}.` : `Order No. ${e.order.no}: the hold at ${at} is over.`) + (e.minutes > 0 ? ` ${e.minutes} min held is allowed on your later arrivals.` : ""));
			} else if (e.kind === "held") {
				keeper.orderKept("meet", `Met ${e.extra} at ${e.stationName} as ordered`);
				if (e.minutes > 0) keeper.creditHeld(e.minutes);
				if (e.minutes > 0 && e.order) {
					file(e.order);
					notes.push(`Train order No. ${e.order.no}: ${e.order.lines[0]} Your new times are in the order book.`);
				}
			}
		});
	}
	function tripDay() {
		const { winter, snowing, autumn, night, moon } = season();
		return {
			night,
			moon,
			season: snowing ? "snowing" : winter ? "winter" : autumn ? "autumn" : "summer",
			words: dayWords()
		};
	}
	function askPassenger(kind) {
		askPassenger$1(kind);
	}
	function askSeasons(names) {
		askedSeasons = String(names).split(",");
	}
	function setRate(r) {
		rate = r >= 3 ? 3 : 1;
		return rate;
	}
	function testWork(seed) {
		let x = Math.max(1, Number(seed) || 1);
		testRng = () => (x = x * 16807 % 2147483647) / 2147483647;
		planWork();
		departed = true;
		return work?.plan ? `${work.plan.kind} at ${work.plan.stationKey} · ${work.plan.order.lines.join(" ")}` : "no work extra";
	}
	function finish() {
		yard.lookOver(yard.stationKey);
		const { score, percent, perfect } = keeper.finish({
			undone: yard.unfinished(),
			attached: yard.leftAttached()
		});
		const ends = legEnds(leg);
		trip = {
			dir: leg,
			legName: legName(leg),
			from: ends.from,
			to: ends.to,
			score,
			percent,
			rules: 2,
			clock: formatClock(clock)
		};
		trip.perfect = perfect;
		trip.card = scorecard();
		trip.card.ends = tripEndStock(yard.everything(), yard.cars.filter((c) => c.unloading || !c.direction || c.direction === leg));
	}
	function currentLeg() {
		return leg;
	}
	function tripReport() {
		return trip;
	}
	function nextLeg() {
		if (!trip) return leg;
		const card = {
			...trip.card,
			finished: true
		};
		init(0, trip.dir === "west" ? "east" : "west");
		lastCard = card;
		return leg;
	}
	function abandon() {
		init(0, leg);
		return leg;
	}
	function scorecard() {
		if (lastCard && !history.length) return lastCard;
		return {
			leg: legName(leg),
			route: leg === "west" ? "LJ to LP" : "LP to LJ",
			start: 100,
			score: keeper.score,
			summary: scoreSummary(history),
			rows: history.slice().reverse().map((e) => ({
				clock: formatClock(e.clockMinutes),
				mp: e.mp.toFixed(2),
				label: e.label,
				points: e.points,
				total: e.total
			}))
		};
	}
	function endMaps(ends) {
		return {
			legend: END_LEGEND,
			maps: (Array.isArray(ends) ? ends : []).map(tripEndMap).filter(Boolean)
		};
	}
	function timetable() {
		const t = BRANCH_TIMETABLE;
		return {
			title: `${t.subdivision} · ${t.number}`,
			effective: t.effective,
			south: `No. ${t.trains.south.no} ${t.trains.south.direction}`,
			north: `No. ${t.trains.north.no} ${t.trains.north.direction}`,
			stops: t.stops.map((s) => ({
				name: s.name,
				miles: s.miles.toFixed(1),
				south: s.south ? `${formatClock(s.south.time)} ${s.south.mark}` : "",
				north: s.north ? `${formatClock(s.north.time)} ${s.north.mark}` : ""
			})),
			rules: t.rules
		};
	}
	function rulebook() {
		return {
			stations: RULE_STATIONS,
			definitions: RULE_DEFINITIONS,
			scoring: RULE_SCORING,
			added: RULE_ADDED,
			subtracted: RULE_SUBTRACTED
		};
	}
	function stationMaps() {
		return {
			intro: MAP_INTRO,
			maps: stationMaps$1()
		};
	}
	function orderSheet() {
		const o = book[book.length - 1];
		if (!o) return {};
		return {
			...o,
			addressAt: o.deliveredAt,
			trainLabel: `No. ${o.regular}`
		};
	}
	function orderBook() {
		return book;
	}
	function blowWhistle() {
		const ends = trainEnds(yard.placed);
		blown = {
			mp: ends ? travel > 0 ? ends[1] : ends[0] : branchMpOf(sim.track, sim.mp),
			dir: travel
		};
		keeper.blowWhistle(branchMpOf(sim.track, sim.mp), rate);
	}
	function boxState(paused) {
		const o = book[book.length - 1];
		const ahead = yard.limits[Math.sign(sim.v) * (sim.pol || 1)];
		const state = boxState$1({
			mp: branchMpOf(sim.track, sim.mp),
			mph: sim.v,
			ends: trainEnds(yard.placed),
			dir: travel,
			leg,
			lineLimit: work ? work.lineLimit : 25,
			holding: work ? work.holding : null,
			stopAt: work ? work.stopAt : null,
			blownAt: blown?.mp ?? null,
			blownDir: blown?.dir ?? 0,
			againstFt: ahead?.rail && ahead.stop === "switch" ? ahead.feet : null,
			wasNear: nearLimit,
			arrived: (key) => keeper.hasArrived(key),
			held: keeper.heldMinutes || 0,
			clock,
			score: keeper.score,
			order: o ? {
				no: o.no,
				lines: o.lines
			} : null,
			paused,
			done: !!trip
		});
		nearLimit = state.near;
		return state;
	}
	function startScore() {
		return 100;
	}
	function sounds() {
		return {
			whistle: WHISTLE_SOUND,
			coupling: COUPLING_SOUND,
			working: STATION_MOVING_SOUND,
			extraWhistle: EXTRA_WHISTLE_URL,
			extraWorking: EXTRA_CHUFF_URL
		};
	}
	function travelDir(reverser) {
		return (Math.sign(sim.v) || Math.sign(reverser) || 1) * sim.pol;
	}
	function lookFrom(look, reverser) {
		if (look === "front") return {
			track: sim.track,
			mp: sim.mp,
			dir: sim.pol || 1
		};
		if (look === "back") return {
			track: sim.track,
			mp: sim.mp,
			dir: -(sim.pol || 1)
		};
		if (look === "tail") {
			const train = yard.placed.filter((u) => u.attached);
			const loco = train.find((u) => u.id === "loco");
			const tail = train[train.length - 1];
			if (!loco || tail === loco) return {
				track: sim.track,
				mp: sim.mp,
				dir: -(sim.pol || 1)
			};
			const inner = train[train.length - 2];
			let dir = (inner.track || null) === (tail.track || null) ? Math.sign(tail.mp - inner.mp) : 0;
			if (!dir) dir = -(sim.pol || 1);
			return {
				track: tail.track,
				mp: tail.mp + dir * ((tail.len || 40) / 2 / 5280),
				dir
			};
		}
		return {
			track: sim.track,
			mp: sim.mp,
			dir: travelDir(reverser)
		};
	}
	var turnoutFor = (look, reverser) => {
		const at = lookFrom(look, reverser);
		return {
			at,
			t: nextTurnout({
				track: at.track,
				mp: at.mp,
				dir: at.dir
			}, (id) => fouledSwitch(id), turnouts)
		};
	};
	function fouledSwitch(id) {
		return switchFouled(id, yard.placed, sim.track);
	}
	function throwAhead(look, reverser) {
		const { t } = turnoutFor(look, reverser);
		if (!t) return null;
		if (fouledSwitch(t.id)) return {
			id: t.id,
			fouled: true
		};
		turnouts[t.id] = turnouts[t.id] === "siding" ? "main" : "siding";
		return {
			id: t.id,
			lined: turnouts[t.id]
		};
	}
	function lineAhead(look, reverser, hand) {
		const { t } = turnoutFor(look, reverser);
		if (!t) return null;
		if (fouledSwitch(t.id)) return {
			id: t.id,
			fouled: true
		};
		turnouts[t.id] = t.courses[hand] === "siding" ? "siding" : "main";
		return {
			id: t.id,
			lined: turnouts[t.id]
		};
	}
	function switchAhead(look, reverser) {
		const { at, t } = turnoutFor(look, reverser);
		if (!t) return null;
		const stand = standById(t.id);
		if (!stand) return null;
		const dir = at.dir;
		const lined = turnouts[t.id] === "siding" ? "siding" : "main";
		const way = passage(t, lined);
		const c = world(t.mp, 0);
		return {
			cx: c.x,
			cz: c.z,
			bx: -dir * c.tx,
			bz: -dir * c.tz,
			id: t.id,
			name: stand.name,
			ft: Math.abs(t.mp - at.mp) * 5280,
			lined,
			passage: way.kind,
			on: way.on,
			to: way.to,
			other: way.other,
			side: t.courses.left === "siding" ? "left" : "right",
			fouled: fouledSwitch(t.id),
			x: stand.x,
			z: stand.z
		};
	}
	function turnoutStates() {
		return { ...turnouts };
	}
	function mainLine(stepFt = 40) {
		const out = [];
		for (let mp = TRACK_MIN_MP; mp <= TRACK_MAX_MP; mp += stepFt / 5280) {
			const c = centre(mp);
			out.push(c.x, c.z);
		}
		return out;
	}
	function sideLines() {
		return sideTrackLines().map((t) => {
			const out = [];
			t.pts.forEach((p) => {
				const w = world(p.mp, p.lat);
				out.push(w.x, w.z);
			});
			return out;
		});
	}
	function stations() {
		return STATION_ORDER.map((k) => {
			const w = world(STATIONS[k].mp, -30);
			return {
				name: STATIONS[k].name,
				x: w.x,
				z: w.z
			};
		});
	}
	function drawList() {
		return drawn.map((u) => ({
			id: u.id,
			model: u.model ? u.model : u.id === "loco" ? "loco" : u.type === "combine" ? "combine" : u.type === "caboose" ? `caboose-${u.number}` : `car-${u.number}`
		}));
	}
	function label(u) {
		if (u.id === "loco") return "145";
		if (u.type === "combine") return "Combine 260";
		if (u.type === "caboose") return `Caboose ${u.number}`;
		return `${u.label || CAR_TYPES[u.type]?.label || "Car"} ${u.number}`;
	}
	function crew() {
		return {
			units: yard.placed.filter((u) => u.attached).map((u) => ({
				id: u.id,
				label: label(u),
				engine: u.id === "loco"
			})),
			drawbars: yard.drawbars().map((d) => ({
				key: d.key,
				a: d.pair[0],
				b: d.pair[1]
			})),
			picked
		};
	}
	function pickCoupler(step) {
		const bars = yard.drawbars();
		if (!bars.length) {
			picked = null;
			return null;
		}
		const at = bars.findIndex((d) => d.key === picked);
		picked = (at < 0 ? bars[step > 0 ? 0 : bars.length - 1] : bars[(at + step + bars.length) % bars.length]).key;
		return picked;
	}
	function cutPicked() {
		const d = yard.drawbars().find((x) => x.key === picked);
		if (!d) return false;
		const ok = yard.uncouple(d.pair[0], d.pair[1], sim, turnouts);
		if (ok) {
			picked = null;
			drawn = [
				...yard.everything(),
				...workUnits(),
				...freightUnits()
			];
		}
		return ok;
	}
	function pickedAt() {
		const d = yard.drawbars().find((x) => x.key === picked);
		if (!d) return null;
		const a = yard.placed.find((u) => u.id === d.pair[0]);
		const b = yard.placed.find((u) => u.id === d.pair[1]);
		if (!a || !b) return null;
		const sign = Math.sign(b.mp - a.mp) || 1;
		const mp = a.mp + sign * (a.len / 2 + .5) / 5280;
		const p = onTrack(a.track, mp);
		return {
			x: p.x,
			z: p.z
		};
	}
	function along(track, mp) {
		const p = onTrack(track, mp);
		const q = onTrack(track, mp + .001);
		const len = Math.hypot(q.x - p.x, q.z - p.z) || 1;
		return {
			x: p.x,
			z: p.z,
			tx: (q.x - p.x) / len,
			tz: (q.z - p.z) / len
		};
	}
	function pointView() {
		const train = yard.placed.filter((u) => u.attached && u.id !== "loco");
		if (!train.length) return null;
		const e = pose();
		const nose = 25;
		let best = null;
		train.forEach((u) => {
			const half = (u.len || 40) / 2 / FT$5;
			[u.mp + half, u.mp - half].forEach((m) => {
				const w = along(u.track, m);
				const d = (w.x - e.x) * e.hx + (w.z - e.z) * e.hz;
				if (d > nose && (!best || d > best.d)) best = {
					d,
					w,
					u,
					m
				};
			});
		});
		if (!best) return null;
		const c = along(best.u.track, best.u.mp);
		let hx = best.w.x - c.x;
		let hz = best.w.z - c.z;
		const l = Math.hypot(hx, hz) || 1;
		return {
			x: best.w.x,
			z: best.w.z,
			hx: hx / l,
			hz: hz / l,
			ahead: best.d
		};
	}
	function trainSpan() {
		const train = yard.placed.filter((u) => u.attached);
		const loco = train.find((u) => u.id === "loco");
		if (!loco) return null;
		const lw = along(loco.track, loco.mp);
		let end = loco;
		let far = -1;
		train.forEach((u) => {
			const w = along(u.track, u.mp);
			const d = Math.hypot(w.x - lw.x, w.z - lw.z);
			if (d > far) {
				far = d;
				end = u;
			}
		});
		const ew = along(end.track, end.mp);
		const tail = train[train.length - 1];
		const e = pose();
		const t = tailEnd(tail, tail === loco ? {
			x: lw.x + e.hx * 100,
			z: lw.z + e.hz * 100
		} : lw, drawn.filter((u) => !u.attached), turnouts);
		return {
			mx: (lw.x + ew.x) / 2,
			mz: (lw.z + ew.z) / 2,
			span: far + (end.len || 40) / 2 + (loco.len || 60) / 2,
			ex: t.x,
			ez: t.z,
			ax: t.ax,
			az: t.az,
			rise: tailLift(t.gap)
		};
	}
	function waybills() {
		return billOrder(legCars(yard.cars, yard.direction), yard.direction).map((c, i) => {
			const date = billedOn(c);
			return {
				seq: i + 1,
				number: String(c.number),
				road: c.road || "",
				kind: carName(c),
				from: `${nameOf$1(c.origin)}, ${stateOf(c.origin).toUpperCase()}`,
				to: `${nameOf$1(c.dest)} ${stateOf(c.dest)}`,
				consignee: c.destIndustry || "",
				date: `${date.long} 1949`,
				lading: `${ladingFor(c)} ${date.short}`,
				note: workNote(c) || "",
				delivered: c.status === "delivered"
			};
		});
	}
	function stationNote() {
		if (!atSt) return {
			station: "",
			lines: []
		};
		const st = STATIONS[atSt];
		const { pulls, spots } = stationWork(legCars(yard.cars, yard.direction), atSt);
		const group = (cars, industry, mp, verb) => {
			const by = /* @__PURE__ */ new Map();
			cars.forEach((c) => by.set(industry(c), [...by.get(industry(c)) || [], c]));
			return [...by].map(([name, list]) => {
				return `${verb} at ${name === "Leicester Junction interchange" ? "Interchange (T)" : name}${name === "Leicester Junction interchange" || mp(list[0]) == null ? "" : ` (MP ${mp(list[0]).toFixed(2)})`}: ${list.map((c) => c.id).join(", ")}`;
			});
		};
		const through = spots.some((c) => c.destIndustry === "End of the line") ? [`Take through to the end of the line: ${spots.filter((c) => c.destIndustry === END_OF_LINE).map((c) => c.id).join(", ")}`] : [];
		const lines = [
			...group(spots.filter((c) => c.destIndustry !== END_OF_LINE), (c) => c.destIndustry || st.industry, (c) => c.destMp, "Set out"),
			...group(pulls, (c) => c.originIndustry || "the station", (c) => c.originMp, "Pick up"),
			...through
		];
		return {
			station: st.name,
			industry: "",
			lines
		};
	}
	var rulesEdition = () => 2;
	function rank(trips) {
		return rankForTrips(Array.isArray(trips) ? trips : []);
	}
	exports.abandon = abandon;
	exports.askPassenger = askPassenger;
	exports.askSeasons = askSeasons;
	exports.blowWhistle = blowWhistle;
	exports.boxState = boxState;
	exports.crew = crew;
	exports.currentLeg = currentLeg;
	exports.cutPicked = cutPicked;
	exports.drawList = drawList;
	exports.endMaps = endMaps;
	exports.init = init;
	exports.lineAhead = lineAhead;
	exports.mainLine = mainLine;
	exports.nextLeg = nextLeg;
	exports.orderBook = orderBook;
	exports.orderSheet = orderSheet;
	exports.pickCoupler = pickCoupler;
	exports.pickedAt = pickedAt;
	exports.pointView = pointView;
	exports.poses = poses;
	exports.rank = rank;
	exports.rulebook = rulebook;
	exports.rulesEdition = rulesEdition;
	exports.scorecard = scorecard;
	exports.setRate = setRate;
	exports.sideLines = sideLines;
	exports.sounds = sounds;
	exports.startScore = startScore;
	exports.stationMaps = stationMaps;
	exports.stationNote = stationNote;
	exports.stations = stations;
	exports.step = step;
	exports.switchAhead = switchAhead;
	exports.testWork = testWork;
	exports.throwAhead = throwAhead;
	exports.timetable = timetable;
	exports.trainSpan = trainSpan;
	exports.tripDay = tripDay;
	exports.tripReport = tripReport;
	exports.turnoutStates = turnoutStates;
	exports.waybills = waybills;
	return exports;
})({});
