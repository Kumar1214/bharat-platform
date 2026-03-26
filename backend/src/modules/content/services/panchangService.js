const Astronomy = require('astronomy-engine');

/**
 * Service to fetch daily Panchang data using Astronomy Engine.
 * Calculates Vedic attributes (Tithi, Nakshatra, Yoga, Karana) based on Lahiri Ayanamsa.
 */

// Constants
const TITHIS = [
    'Shukla Pratipada', 'Shukla Dwitiya', 'Shukla Tritiya', 'Shukla Chaturthi', 'Shukla Panchami',
    'Shukla Shashthi', 'Shukla Saptami', 'Shukla Ashtami', 'Shukla Navami', 'Shukla Dashami',
    'Shukla Ekadashi', 'Shukla Dwadashi', 'Shukla Trayodashi', 'Shukla Chaturdashi', 'Purnima',
    'Krishna Pratipada', 'Krishna Dwitiya', 'Krishna Tritiya', 'Krishna Chaturthi', 'Krishna Panchami',
    'Krishna Shashthi', 'Krishna Saptami', 'Krishna Ashtami', 'Krishna Navami', 'Krishna Dashami',
    'Krishna Ekadashi', 'Krishna Dwadashi', 'Krishna Trayodashi', 'Krishna Chaturdashi', 'Amavasya'
];

const NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
    'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

const YOGAS = [
    'Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda',
    'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva',
    'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'
];

const KARANAS = [
    'Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', // Mobile (Chara)
    'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna' // Fixed (Sthira)
];

// Day Segments (1-8) for Rahu Kalam (Sun-Sat)
const RAHU_SEGMENTS = [8, 2, 7, 5, 6, 4, 3];
// Day Segments (1-8) for Yamaganda (Sun-Sat)
const YAMAGANDA_SEGMENTS = [5, 4, 3, 2, 1, 7, 6];

// Lahiri Ayanamsa Calculation
function getLahiriAyanamsa(date) {
    const J2000 = new Date('2000-01-01T12:00:00Z').getTime();
    const currentDate = date.getTime();
    const daysSinceJ2000 = (currentDate - J2000) / (1000 * 60 * 60 * 24);
    const years = daysSinceJ2000 / 365.25;
    return 23.853055 + (0.01390 * years);
}

// Normalize angle to 0-360
function normalize(deg) {
    deg = deg % 360;
    if (deg < 0) deg += 360;
    return deg;
}

const getDailyPanchang = async (dateStr, lat, lon) => {
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) throw new Error('Invalid date');

        const observer = new Astronomy.Observer(parseFloat(lat), parseFloat(lon), 0);

        // 1. Calculate Sunrise/Sunset
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const riseEvent = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startOfDay, 1);
        const setEvent = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, startOfDay, 1);

        const sunriseDate = riseEvent ? riseEvent.date : date;
        const sunsetDate = setEvent ? setEvent.date : date;

        // 2. Calculate Positions at Sunrise
        const ayanamsa = getLahiriAyanamsa(sunriseDate);
        const sunPos = Astronomy.Equator(Astronomy.Body.Sun, sunriseDate, observer, true, true);
        const moonPos = Astronomy.Equator(Astronomy.Body.Moon, sunriseDate, observer, true, true);
        const sunEcliptic = Astronomy.Ecliptic(sunPos.vec);
        const moonEcliptic = Astronomy.Ecliptic(moonPos.vec);
        const sunLong = normalize(sunEcliptic.elon - ayanamsa);
        const moonLong = normalize(moonEcliptic.elon - ayanamsa);

        // 3. Calculate Panchang Elements
        const diff = normalize(moonLong - sunLong);
        const tithiIndex = Math.floor(diff / 12);
        const tithiName = TITHIS[tithiIndex % 30];

        const nakshatraIndex = Math.floor(moonLong / (360 / 27));
        const nakshatraName = NAKSHATRAS[nakshatraIndex % 27];

        const sum = normalize(moonLong + sunLong);
        const yogaIndex = Math.floor(sum / (360 / 27));
        const yogaName = YOGAS[yogaIndex % 27];

        const tithiProgress = diff / 12;
        const karanaIndexVal = Math.floor(tithiProgress * 2);
        let karanaName = '';
        if (karanaIndexVal === 0) karanaName = 'Kimstughna';
        else if (karanaIndexVal >= 57) {
            if (karanaIndexVal === 57) karanaName = 'Shakuni';
            if (karanaIndexVal === 58) karanaName = 'Chatushpada';
            if (karanaIndexVal === 59) karanaName = 'Naga';
        } else {
            karanaName = KARANAS[(karanaIndexVal - 1) % 7];
        }

        // 4. Calculate Timings (Abhijit, Rahu, Yamaganda)
        const dayDuration = sunsetDate.getTime() - sunriseDate.getTime();
        const segmentDuration = dayDuration / 8; // For Rahu/Yama (Ashtamsa)
        const dayOfWeek = sunriseDate.getDay(); // 0-Sun to 6-Sat

        // Abhijit (Midday +/- 24 mins)
        const solarNoon = new Date((sunriseDate.getTime() + sunsetDate.getTime()) / 2);
        const abhijitStart = new Date(solarNoon.getTime() - 24 * 60 * 1000);
        const abhijitEnd = new Date(solarNoon.getTime() + 24 * 60 * 1000);

        // Rahu Kalam
        const rahuStart = new Date(sunriseDate.getTime() + (RAHU_SEGMENTS[dayOfWeek] - 1) * segmentDuration);
        const rahuEnd = new Date(rahuStart.getTime() + segmentDuration);

        // Yamaganda
        const yamaStart = new Date(sunriseDate.getTime() + (YAMAGANDA_SEGMENTS[dayOfWeek] - 1) * segmentDuration);
        const yamaEnd = new Date(yamaStart.getTime() + segmentDuration);

        // Formatting
        // We provide 'iso' for machines and 'text' for backward compatibility (in IST)
        const options = { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' };
        const fmt = (d) => d.toLocaleTimeString('en-IN', options);

        return {
            date: dateStr,
            location: { latitude: parseFloat(lat), longitude: parseFloat(lon) },
            tithi: {
                name: tithiName,
                index: tithiIndex + 1
            },
            nakshatra: {
                name: nakshatraName,
                index: nakshatraIndex + 1
            },
            yoga: {
                name: yogaName,
                index: yogaIndex + 1
            },
            karana: {
                name: karanaName
            },
            sunrise: fmt(sunriseDate),
            sunset: fmt(sunsetDate),
            sunrise_iso: sunriseDate.toISOString(),
            sunset_iso: sunsetDate.toISOString(),
            ayanamsa: ayanamsa.toFixed(4),
            auspicious: {
                abhijitMuhuarta: `${fmt(abhijitStart)} - ${fmt(abhijitEnd)}`,
                abhijit_iso: { start: abhijitStart.toISOString(), end: abhijitEnd.toISOString() }
            },
            inauspicious: {
                rahuKalam: `${fmt(rahuStart)} - ${fmt(rahuEnd)}`,
                rahuKalam_iso: { start: rahuStart.toISOString(), end: rahuEnd.toISOString() },
                yamaganda: `${fmt(yamaStart)} - ${fmt(yamaEnd)}`,
                yamaganda_iso: { start: yamaStart.toISOString(), end: yamaEnd.toISOString() }
            },
            meta: {
                calculation_method: 'Internal Engine (Astronomy-Engine)',
                type: 'Nirayana (Lahiri)'
            }
        };

    } catch (error) {
        console.error('Panchang Calculation Error:', error);
        throw error;
    }
};

module.exports = {
    getDailyPanchang
};
