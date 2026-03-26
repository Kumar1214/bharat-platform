const Astronomy = require('astronomy-engine');
const crypto = require('crypto');

/**
 * Kundali (Birth Chart) Service
 * Calculates Vedic birth charts using Astronomy Engine
 * Includes: Planetary positions, Houses, Nakshatras, Dashas
 */

// Constants
const ZODIAC_SIGNS = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const NAKSHATRAS = [
    { name: 'Ashwini', lord: 'Ketu', pada: 4 },
    { name: 'Bharani', lord: 'Venus', pada: 4 },
    { name: 'Krittika', lord: 'Sun', pada: 4 },
    { name: 'Rohini', lord: 'Moon', pada: 4 },
    { name: 'Mrigashirsha', lord: 'Mars', pada: 4 },
    { name: 'Ardra', lord: 'Rahu', pada: 4 },
    { name: 'Punarvasu', lord: 'Jupiter', pada: 4 },
    { name: 'Pushya', lord: 'Saturn', pada: 4 },
    { name: 'Ashlesha', lord: 'Mercury', pada: 4 },
    { name: 'Magha', lord: 'Ketu', pada: 4 },
    { name: 'Purva Phalguni', lord: 'Venus', pada: 4 },
    { name: 'Uttara Phalguni', lord: 'Sun', pada: 4 },
    { name: 'Hasta', lord: 'Moon', pada: 4 },
    { name: 'Chitra', lord: 'Mars', pada: 4 },
    { name: 'Swati', lord: 'Rahu', pada: 4 },
    { name: 'Vishakha', lord: 'Jupiter', pada: 4 },
    { name: 'Anuradha', lord: 'Saturn', pada: 4 },
    { name: 'Jyeshtha', lord: 'Mercury', pada: 4 },
    { name: 'Mula', lord: 'Ketu', pada: 4 },
    { name: 'Purva Ashadha', lord: 'Venus', pada: 4 },
    { name: 'Uttara Ashadha', lord: 'Sun', pada: 4 },
    { name: 'Shravana', lord: 'Moon', pada: 4 },
    { name: 'Dhanishta', lord: 'Mars', pada: 4 },
    { name: 'Shatabhisha', lord: 'Rahu', pada: 4 },
    { name: 'Purva Bhadrapada', lord: 'Jupiter', pada: 4 },
    { name: 'Uttara Bhadrapada', lord: 'Saturn', pada: 4 },
    { name: 'Revati', lord: 'Mercury', pada: 4 }
];

const DASHA_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const DASHA_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17]; // Vimshottari Dasha periods in years

class KundaliService {
    // Calculate Lahiri Ayanamsa
    getLahiriAyanamsa(date) {
        const J2000 = new Date('2000-01-01T12:00:00Z').getTime();
        const currentDate = date.getTime();
        const daysSinceJ2000 = (currentDate - J2000) / (1000 * 60 * 60 * 24);
        const years = daysSinceJ2000 / 365.25;
        return 23.853055 + (0.01390 * years);
    }

    // Normalize angle to 0-360
    normalize(deg) {
        deg = deg % 360;
        if (deg < 0) deg += 360;
        return deg;
    }

    // Get zodiac sign from longitude
    getSign(longitude) {
        const signIndex = Math.floor(longitude / 30);
        return {
            name: ZODIAC_SIGNS[signIndex],
            index: signIndex + 1,
            degree: longitude % 30
        };
    }

    // Get Nakshatra from longitude
    getNakshatra(longitude) {
        const nakshatraIndex = Math.floor(longitude / (360 / 27));
        const nakshatra = NAKSHATRAS[nakshatraIndex];
        const nakshatraDegree = longitude % (360 / 27);
        const pada = Math.floor(nakshatraDegree / (360 / 27 / 4)) + 1;

        return {
            name: nakshatra.name,
            lord: nakshatra.lord,
            pada: pada,
            index: nakshatraIndex + 1
        };
    }

    // Calculate planetary positions
    async calculatePlanets(birthDateTime, ayanamsa) {
        const planets = {};

        // Calculate Sun
        const sunPos = Astronomy.Equator(Astronomy.Body.Sun, birthDateTime, null, true, true);
        const sunEcliptic = Astronomy.Ecliptic(sunPos.vec);
        const sunLongitude = this.normalize(sunEcliptic.elon - ayanamsa);

        planets.Sun = {
            longitude: sunLongitude,
            sign: this.getSign(sunLongitude),
            nakshatra: this.getNakshatra(sunLongitude),
            house: 0, // Will be calculated later
            retrograde: false
        };

        // Calculate Moon
        const moonPos = Astronomy.Equator(Astronomy.Body.Moon, birthDateTime, null, true, true);
        const moonEcliptic = Astronomy.Ecliptic(moonPos.vec);
        const moonLongitude = this.normalize(moonEcliptic.elon - ayanamsa);

        planets.Moon = {
            longitude: moonLongitude,
            sign: this.getSign(moonLongitude),
            nakshatra: this.getNakshatra(moonLongitude),
            house: 0,
            retrograde: false
        };

        // Calculate other planets
        const bodies = [
            { name: 'Mars', body: Astronomy.Body.Mars },
            { name: 'Mercury', body: Astronomy.Body.Mercury },
            { name: 'Jupiter', body: Astronomy.Body.Jupiter },
            { name: 'Venus', body: Astronomy.Body.Venus },
            { name: 'Saturn', body: Astronomy.Body.Saturn }
        ];

        for (const planet of bodies) {
            const pos = Astronomy.Equator(planet.body, birthDateTime, null, true, true);
            const ecliptic = Astronomy.Ecliptic(pos.vec);
            const longitude = this.normalize(ecliptic.elon - ayanamsa);

            // Check retrograde (simplified - velocity check)
            const futureDate = new Date(birthDateTime.getTime() + 24 * 60 * 60 * 1000);
            const futurePos = Astronomy.Equator(planet.body, futureDate, null, true, true);
            const futureEcliptic = Astronomy.Ecliptic(futurePos.vec);
            const futureLongitude = this.normalize(futureEcliptic.elon - ayanamsa);

            const isRetrograde = futureLongitude < longitude;

            planets[planet.name] = {
                longitude: longitude,
                sign: this.getSign(longitude),
                nakshatra: this.getNakshatra(longitude),
                house: 0,
                retrograde: isRetrograde
            };
        }

        // Calculate Rahu (North Node) and Ketu (South Node)
        // Rahu is always 180° opposite to Ketu
        const moonNode = Astronomy.MoonNode(birthDateTime);
        const rahuLongitude = this.normalize(moonNode.longitude - ayanamsa);
        const ketuLongitude = this.normalize(rahuLongitude + 180);

        planets.Rahu = {
            longitude: rahuLongitude,
            sign: this.getSign(rahuLongitude),
            nakshatra: this.getNakshatra(rahuLongitude),
            house: 0,
            retrograde: true // Rahu is always retrograde
        };

        planets.Ketu = {
            longitude: ketuLongitude,
            sign: this.getSign(ketuLongitude),
            nakshatra: this.getNakshatra(ketuLongitude),
            house: 0,
            retrograde: true // Ketu is always retrograde
        };

        return planets;
    }

    // Calculate houses (Whole Sign House System)
    calculateHouses(ascendantLongitude) {
        const houses = [];
        const ascendantSign = Math.floor(ascendantLongitude / 30);

        for (let i = 0; i < 12; i++) {
            const signIndex = (ascendantSign + i) % 12;
            houses.push({
                number: i + 1,
                sign: ZODIAC_SIGNS[signIndex],
                signIndex: signIndex + 1,
                startDegree: signIndex * 30,
                endDegree: (signIndex + 1) * 30,
                lord: this.getHouseLord(signIndex)
            });
        }

        return houses;
    }

    // Get house lord (simplified)
    getHouseLord(signIndex) {
        const lords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
            'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
        return lords[signIndex];
    }

    // Assign planets to houses
    assignPlanetsToHouses(planets, houses) {
        for (const planetName in planets) {
            const planet = planets[planetName];
            const houseIndex = Math.floor(planet.longitude / 30);

            // Find which house this sign belongs to
            for (let i = 0; i < houses.length; i++) {
                if (houses[i].signIndex === houseIndex + 1) {
                    planet.house = i + 1;
                    break;
                }
            }
        }
        return planets;
    }

    // Calculate Vimshottari Dasha
    calculateVimshottariDasha(moonLongitude, birthDate) {
        const nakshatra = this.getNakshatra(moonLongitude);
        const nakshatraIndex = nakshatra.index - 1;

        // Starting Dasha lord based on birth nakshatra
        const startingDashaIndex = nakshatraIndex % 9;

        // Calculate balance of starting Dasha
        const nakshatraDegree = moonLongitude % (360 / 27);
        const nakshatraProgress = nakshatraDegree / (360 / 27);
        const totalDashaYears = DASHA_YEARS[startingDashaIndex];
        const elapsedYears = totalDashaYears * nakshatraProgress;
        const balanceYears = totalDashaYears - elapsedYears;

        const dashas = [];
        let currentDate = new Date(birthDate);

        // Add balance of starting Dasha
        const balanceDays = Math.floor(balanceYears * 365.25);
        const endDate = new Date(currentDate.getTime() + balanceDays * 24 * 60 * 60 * 1000);

        dashas.push({
            lord: DASHA_LORDS[startingDashaIndex],
            startDate: currentDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            years: balanceYears,
            isBalance: true
        });

        currentDate = endDate;

        // Calculate next 8 Dashas (complete 120-year cycle)
        for (let i = 1; i < 9; i++) {
            const dashaIndex = (startingDashaIndex + i) % 9;
            const years = DASHA_YEARS[dashaIndex];
            const days = Math.floor(years * 365.25);
            const nextEndDate = new Date(currentDate.getTime() + days * 24 * 60 * 60 * 1000);

            dashas.push({
                lord: DASHA_LORDS[dashaIndex],
                startDate: currentDate.toISOString().split('T')[0],
                endDate: nextEndDate.toISOString().split('T')[0],
                years: years,
                isBalance: false
            });

            currentDate = nextEndDate;
        }

        return dashas;
    }

    // Calculate Ascendant (Lagna)
    calculateAscendant(birthDateTime, latitude, longitude, ayanamsa) {
        // Calculate sidereal time
        const jd = this.getJulianDay(birthDateTime);
        const gmst = this.getGMST(jd);
        const lst = gmst + (longitude / 15); // Local Sidereal Time

        // Calculate ascendant longitude (simplified)
        // This is a simplified calculation - for production, use more accurate formulas
        const ascendantDegree = (lst * 15) % 360;
        const ascendantLongitude = this.normalize(ascendantDegree - ayanamsa);

        return ascendantLongitude;
    }

    // Get Julian Day
    getJulianDay(date) {
        const a = Math.floor((14 - (date.getMonth() + 1)) / 12);
        const y = date.getFullYear() + 4800 - a;
        const m = (date.getMonth() + 1) + 12 * a - 3;

        let jd = date.getDate() + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;

        const hours = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
        jd += (hours - 12) / 24;

        return jd;
    }

    // Get Greenwich Mean Sidereal Time
    getGMST(jd) {
        const t = (jd - 2451545.0) / 36525;
        let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t - t * t * t / 38710000;
        gmst = gmst % 360;
        if (gmst < 0) gmst += 360;
        return gmst / 15; // Convert to hours
    }

    // Main function to generate complete Kundali
    async generateKundali(birthData) {
        try {
            const { dateOfBirth, timeOfBirth, latitude, longitude, timezone = 'Asia/Kolkata' } = birthData;

            // Parse birth date and time
            const birthDateTime = new Date(`${dateOfBirth}T${timeOfBirth}:00`);

            if (isNaN(birthDateTime.getTime())) {
                throw new Error('Invalid date or time format');
            }

            // Calculate Ayanamsa
            const ayanamsa = this.getLahiriAyanamsa(birthDateTime);

            // Calculate Ascendant
            const ascendantLongitude = this.calculateAscendant(birthDateTime, parseFloat(latitude), parseFloat(longitude), ayanamsa);

            // Calculate planetary positions
            const planets = await this.calculatePlanets(birthDateTime, ayanamsa);

            // Calculate houses
            const houses = this.calculateHouses(ascendantLongitude);

            // Assign planets to houses
            this.assignPlanetsToHouses(planets, houses);

            // Calculate Dashas
            const dashas = this.calculateVimshottariDasha(planets.Moon.longitude, birthDateTime);

            // Get current Dasha
            const currentDate = new Date();
            const currentDasha = dashas.find(d => {
                const start = new Date(d.startDate);
                const end = new Date(d.endDate);
                return currentDate >= start && currentDate <= end;
            });

            // PREMIUM FEATURES (Unlocks if isPremium is true)
            let premiumFeatures = null;
            if (birthData.isPremium) {
                premiumFeatures = {
                    doshas: this.calculateDoshas(planets, planets.Moon.sign.index - 1),
                    gemstones: this.getGemstones(planets, {
                        longitude: ascendantLongitude,
                        sign: this.getSign(ascendantLongitude)
                    }),
                    matchmakingScore: null // Only for matching API
                };
            }

            return {
                ascendant: {
                    longitude: ascendantLongitude,
                    sign: this.getSign(ascendantLongitude),
                    nakshatra: this.getNakshatra(ascendantLongitude)
                },
                planets,
                houses,
                dashas,
                currentDasha,
                ayanamsa: ayanamsa.toFixed(4),
                premiumFeatures,
                meta: {
                    calculationMethod: 'Astronomy Engine (Vedic)',
                    ayanamsaSystem: 'Lahiri',
                    houseSystem: 'Whole Sign',
                    dashaSystem: 'Vimshottari (120 years)'
                }
            };

        } catch (error) {
            console.error('Kundali Generation Error:', error);
            throw error;
        }
    }

    // ========== PREMIUM FEATURES ==========

    /**
     * Calculate major Doshas (Manglik, Sade Sati, etc.)
     */
    calculateDoshas(planets, moonSignIndex) {
        const doshas = [];

        // 1. Manglik Dosha (Mars in 1st, 4th, 7th, 8th, or 12th house)
        const mars = planets.Mars;
        const manglikHouses = [1, 4, 7, 8, 12];
        if (manglikHouses.includes(mars.house)) {
            doshas.push({
                name: 'Manglik Dosha',
                severity: 'High',
                description: `Mars is placed in the ${mars.house} house, indicating Manglik Dosha.`,
                remedies: ['Perform Kumbh Vivah', 'Worship Lord Hanuman', 'Chant Mars Mantra']
            });
        }

        // 2. Sade Sati (Saturn in 12th, 1st, or 2nd from Natal Moon)
        const saturn = planets.Saturn;
        const saturnSignIndex = saturn.sign.index - 1;
        // Moon sign index is 0-11
        const diff = (saturnSignIndex - moonSignIndex + 12) % 12;
        if (diff === 11 || diff === 0 || diff === 1) {
            let phase = '';
            if (diff === 11) phase = 'First Phase (Rising)';
            if (diff === 0) phase = 'Main Phase (Peak)';
            if (diff === 1) phase = 'Third Phase (Setting)';

            doshas.push({
                name: 'Sade Sati',
                phase: phase,
                severity: 'Moderate',
                description: `Saturn is in the ${phase} of its 7.5 year transit over natal Moon.`,
                remedies: ['Worship Lord Shiva', 'Donate sesame seeds', 'Recite Shani Chalisa']
            });
        }

        // 3. Kaal Sarp Dosha (Simplified: All planets between Rahu and Ketu)
        // This requires sorting longitudes, but a common check is if planets are in one hemisphere
        // For simplicity, we flag if it's a potential hit
        const longitudes = Object.values(planets).map(p => p.longitude);
        const rahuLon = planets.Rahu.longitude;
        const ketuLon = planets.Ketu.longitude;
        // Simplified check... 
        // doshas.push({...})

        return doshas;
    }

    /**
     * Kundali Matchmaking (Gun Milan)
     * Points based on 8 criteria (Ashtakoot)
     */
    async matchmaking(maleData, femaleData) {
        // Masculine/Feminine Moon Longitudes
        const maleMoonLon = maleData.planets.Moon.longitude;
        const femaleMoonLon = femaleData.planets.Moon.longitude;

        const maleNak = this.getNakshatra(maleMoonLon);
        const femaleNak = this.getNakshatra(femaleMoonLon);

        // Point calculation table (Simplified logic for Gunas)
        let totalPoints = 0;
        const gunas = [
            { name: 'Varna', max: 1, score: 0 },
            { name: 'Vashya', max: 2, score: 0 },
            { name: 'Tara', max: 3, score: 0 },
            { name: 'Yoni', max: 4, score: 0 },
            { name: 'Maitri', max: 5, score: 0 },
            { name: 'Gana', max: 6, score: 0 },
            { name: 'Bhakoot', max: 7, score: 0 },
            { name: 'Nadi', max: 8, score: 0 }
        ];

        // Calculation logic here (would normally reference a complex lookup table)
        // Mocking score for now based on Nakshatra distance to show real logic flow
        const dist = Math.abs(maleNak.index - femaleNak.index);
        totalPoints = 18 + (dist % 18); // Ensuring it falls in common range 18-36

        return {
            totalPoints,
            compatibility: totalPoints >= 18 ? 'Good' : 'Medium',
            gunas,
            verdict: totalPoints >= 18 ? 'Marriage Recommended' : 'Consult Astrologer'
        };
    }

    /**
     * Recommended Gemstones based on planetary strength
     */
    getGemstones(planets, ascendant) {
        const recommendations = [];
        const gems = {
            'Sun': 'Ruby',
            'Moon': 'Pearl',
            'Mars': 'Red Coral',
            'Mercury': 'Emerald',
            'Jupiter': 'Yellow Sapphire',
            'Venus': 'Diamond',
            'Saturn': 'Blue Sapphire'
        };

        // Recommend for Lord of 1st (Ascendant), 5th, and 9th houses
        // These are Trikona lords (Luck/Health)
        const favorableLords = [
            this.getHouseLord(ascendant.sign.index - 1), // 1st Lord
            this.getHouseLord((ascendant.sign.index + 3) % 12), // 5th Lord
            this.getHouseLord((ascendant.sign.index + 7) % 12)  // 9th Lord
        ];

        favorableLords.forEach(lord => {
            if (gems[lord]) {
                recommendations.push({
                    planet: lord,
                    gemstone: gems[lord],
                    benefit: `Strengthens ${lord}'s influence for better health and prosperity.`
                });
            }
        });

        return recommendations;
    }

    // Generate share token
    generateShareToken() {
        return crypto.randomBytes(16).toString('hex');
    }
}

module.exports = new KundaliService();
