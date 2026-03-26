const {
    Body,
    Observer,
    Equator,
    Ecliptic,
    Horizon,
    SunPosition,
    SearchMoonPhase,
    SearchRiseSet,
    SearchHourAngle,
    EclipticLongitude,
    SearchMaxElongation,
    SearchPeakMagnitude,
    PairDistance,
    SearchRelativeLongitude
} = require('astronomy-engine');

class AstrologyService {
    async calculatePanchang(date, latitude, longitude) {
        const obsDate = new Date(date);
        const observer = new Observer(latitude, longitude, 0);

        // Calculate Sun and Moon longitudes
        const sunPos = SunPosition(obsDate);
        const sunLon = sunPos.elon;
        const moonLon = EclipticLongitude(Body.Moon, obsDate);

        // Vedic Panchang Calculations
        const tithiValue = (moonLon - sunLon + 360) % 360;
        const tithiNum = Math.floor(tithiValue / 12) + 1;

        const nakshatraValue = moonLon;
        const nakshatraNum = Math.floor(nakshatraValue / (360 / 27)) + 1;

        const yogaValue = (sunLon + moonLon) % 360;
        const yogaNum = Math.floor(yogaValue / (360 / 27)) + 1;

        const karanaNum = Math.floor(tithiValue / 6) + 1;

        // Names for Panchang elements
        const tithiNames = [
            "Prathama", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
            "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima/Amavasya"
        ];

        const nakshatras = [
            "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
            "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
            "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
        ];

        const yogas = [
            "Vishkumbha", "Priti", "Ayushman", "Saubhagya", "Sobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda",
            "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva",
            "Siddha", "Sadhya", "Subha", "Sukla", "Brahma", "Indra", "Vaidhriti"
        ];

        // Sunrise and Sunset
        const sunrise = SearchRiseSet(Body.Sun, observer, 1, obsDate, 1); // 1 = rise
        const sunset = SearchRiseSet(Body.Sun, observer, -1, obsDate, 1); // -1 = set

        // Abhijit Muhurat (approx 24 mins before and after solar noon)
        // Solar noon is when the Sun's hour angle is 0
        const noonEvent = SearchHourAngle(Body.Sun, observer, 0, obsDate);
        const noon = noonEvent ? noonEvent.time : null;

        let abhijitStart = "N/A";
        let abhijitEnd = "N/A";

        if (noon && noon.date) {
            const abhijitStartTime = new Date(noon.date.getTime() - 24 * 60 * 1000);
            const abhijitEndTime = new Date(noon.date.getTime() + 24 * 60 * 1000);
            abhijitStart = abhijitStartTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
            abhijitEnd = abhijitEndTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        }

        // --- Improved Accuracy: End-Time Calculations ---
        const formatTime = (t) => {
            if (!t) return "Throughout the day";
            const d = t instanceof Date ? t : t.date;
            return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        };

        // Tithi End
        const nextTithiTarget = (Math.floor(tithiValue / 12) + 1) * 12;
        const tithiEnd = this.searchBoundary((d) => {
            const s = SunPosition(d).elon;
            const m = EclipticLongitude(Body.Moon, d);
            return (m - s + 360) % 360;
        }, tithiValue, nextTithiTarget, obsDate);

        // Nakshatra End
        const nextNakTarget = (Math.floor(nakshatraValue / (360 / 27)) + 1) * (360 / 27);
        const nakEnd = this.searchBoundary((d) => EclipticLongitude(Body.Moon, d), nakshatraValue, nextNakTarget, obsDate);

        // Yoga End
        const nextYogaTarget = (Math.floor(yogaValue / (360 / 27)) + 1) * (360 / 27);
        const yogaEnd = this.searchBoundary((d) => (SunPosition(d).elon + EclipticLongitude(Body.Moon, d)) % 360, yogaValue, nextYogaTarget, obsDate);

        // Karana End
        const nextKaranaTarget = (Math.floor(tithiValue / 6) + 1) * 6;
        const karanaEnd = this.searchBoundary((d) => {
            const s = SunPosition(d).elon;
            const m = EclipticLongitude(Body.Moon, d);
            return (m - s + 360) % 360;
        }, tithiValue, nextKaranaTarget, obsDate);

        return {
            date: date,
            tithi: {
                name: tithiNames[(tithiNum - 1) % 15] + (tithiNum > 15 ? ' (Krishna Paksha)' : ' (Shukla Paksha)'),
                number: tithiNum,
                endTime: formatTime(tithiEnd)
            },
            nakshatra: {
                name: nakshatras[(nakshatraNum - 1) % 27],
                number: nakshatraNum,
                endTime: formatTime(nakEnd)
            },
            yoga: {
                name: yogas[(yogaNum - 1) % 27],
                number: yogaNum,
                endTime: formatTime(yogaEnd)
            },
            karana: {
                number: karanaNum,
                name: "Standard Karana",
                endTime: formatTime(karanaEnd)
            },
            sunrise: sunrise ? sunrise.date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : "N/A",
            sunset: sunset ? sunset.date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : "N/A",
            auspicious: {
                abhijitMuhuarta: `${abhijitStart} - ${abhijitEnd}`
            },
            inauspicious: {
                rahuKalam: "Consult local calendar",
                yamaganda: "Consult local calendar"
            }
        };
    }

    searchBoundary(func, initialValue, target, dateStart, maxDays = 1.5) {
        let low = dateStart.getTime();
        let high = low + maxDays * 24 * 60 * 60 * 1000;

        for (let i = 0; i < 20; i++) {
            let mid = (low + high) / 2;
            let val = func(new Date(mid));

            // Handle 360 wrap around
            if (target >= 360 && val < 180) val += 360;
            if (initialValue > 300 && val < 60) val += 360;

            if (val < target) low = mid;
            else high = mid;
        }
        return new Date(high);
    }

    async calculateKundali(birthData) {
        const { date, time, latitude, longitude } = birthData;
        const birthDate = new Date(`${date}T${time}`);
        const observer = new Observer(latitude, longitude, 0);

        // Calculate positions of major planets
        const planets = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
        const positions = planets.map(p => {
            const lon = p === 'Sun' ? SunPosition(birthDate).elon : EclipticLongitude(Body[p], birthDate);
            return {
                planet: p,
                longitude: lon % 360,
                zodiac: this.getZodiacSign(lon)
            };
        });

        return {
            birthData,
            planets: positions,
            ascendant: this.calculateAscendant(birthDate, observer),
            timestamp: new Date().toISOString()
        };
    }

    getZodiacSign(longitude) {
        const signs = [
            'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
            'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
        ];
        const index = Math.floor((longitude % 360) / 30);
        return signs[index];
    }

    calculateAscendant(date, observer) {
        const sunPos = SunPosition(date);
        const lon = sunPos.elon;
        return {
            sign: this.getZodiacSign(lon + 90),
            degree: (lon + 90) % 30
        };
    }

    async getHoroscope(sign) {
        const predictions = {
            'Aries': 'A bold move will bring unexpected benefits today.',
            'Taurus': 'Patience is your best friend in financial dealings.',
            'Gemini': 'Communication solves a long-standing misunderstanding.',
            'Cancer': 'Emotional clarity comes through quiet reflection.',
            'Leo': 'Your leadership inspires those around you.',
            'Virgo': 'Attention to detail prevents a minor setback.',
            'Libra': 'Balance in relationships brings harmony.',
            'Scorpio': 'Trust your intuition in complex situations.',
            'Sagittarius': 'Adventure calls, but preparation is key.',
            'Capricorn': 'Steady progress leads to significant achievement.',
            'Aquarius': 'Innovative ideas find a receptive audience.',
            'Pisces': 'Creativity flows best in a peaceful environment.'
        };

        return {
            sign,
            prediction: predictions[sign] || 'Global cosmic energies suggest a day of growth.',
            date: new Date().toISOString().split('T')[0]
        };
    }
}

module.exports = new AstrologyService();
