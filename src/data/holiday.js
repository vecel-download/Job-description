'use strict';

/**
 * Single source of truth for the Christmas holiday content.
 * It is used by the dashboard API (/api/info) and by the DOCX/ZIP generator,
 * so the website and the downloadable document always stay in sync.
 */
const HOLIDAY = {
  name: 'Christmas Day',
  localName: '圣诞节',
  year: 2026,
  date: '2026-12-25',
  weekday: 'Friday',
  season: 'Winter (Northern Hemisphere) / Advent and Christmastide',
  category: 'Public holiday - religious and cultural festival',
  observedIn: 'More than 160 countries and regions worldwide',
  alsoKnownAs: ['Nativity', 'Noel', 'Yule', 'Weihnachten', 'Navidad'],
  summary:
    'Christmas Day is celebrated every year on 25 December to commemorate the birth of Jesus Christ. ' +
    'It has grown into a global mid-winter festival built around family, generosity, food, music and light.',
  origin:
    'The name Christmas comes from the Old English "Cristes Maesse" (the Mass of Christ). The first recorded ' +
    'celebration on 25 December dates back to 336 AD in Rome. The date was widely adopted because it aligned ' +
    'with existing mid-winter and solstice festivals such as Saturnalia and Sol Invictus, which made the new ' +
    'festival easy to absorb into everyday life.',
  keyFacts: [
    { label: 'Date', value: 'Friday, 25 December 2026' },
    { label: 'Weekday', value: 'Friday (three-day weekend with 26-27 December)' },
    { label: 'Festive season', value: 'Advent begins Sunday, 29 November 2026' },
    { label: 'Season', value: 'Winter (Northern Hemisphere)' },
    { label: 'Also known as', value: 'Nativity, Noel, Yule, Weihnachten, Navidad' },
    { label: 'Public holiday in', value: '160+ countries and regions' },
    { label: 'Following holiday', value: 'Boxing Day, Saturday 26 December 2026' }
  ],
  symbols: [
    'Evergreen Christmas tree',
    'Star of Bethlehem',
    'Santa Claus and reindeer',
    'Mistletoe and holly',
    'Advent candles and wreaths',
    'Candy canes and stockings',
    'Nativity scene',
    'Bells and carols'
  ],
  traditions: [
    'Decorating a Christmas tree with lights, baubles and a star on top',
    'Exchanging gifts on Christmas Eve or Christmas morning',
    'Attending a midnight mass or a Christmas church service',
    'Singing carols such as "Silent Night", "Jingle Bells" and "O Holy Night"',
    'Sharing a family Christmas dinner, often with roast turkey or goose',
    'Opening an Advent calendar through the four weeks before Christmas',
    'Hanging stockings and sharing stories of Santa Claus',
    'Boxing Day visits and charity events on 26 December'
  ],
  officeNotice: [
    'Christmas Day 2026 falls on a Friday, so most teams get a three-day weekend from 25 to 27 December.',
    'Support and back-office teams run a reduced holiday schedule; please raise urgent requests before 24 December.',
    'The office is officially closed on 25 December 2026. Remote cover is available for critical incidents only.'
  ],
  greetings: [
    'Merry Christmas and a Happy New Year!',
    'Wishing you a warm, peaceful and joyful festive season.'
  ]
};

const DOC_BASE_NAME = 'christmas-holiday-2026';

const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

module.exports = { HOLIDAY, DOC_BASE_NAME, DOCX_MIME };
