// The cover art of every reading story and folder. A story without its own cover shows
// the shopping picture.
import classmates from '@/shared/art/lesson/lesson-3/classmates.webp';
import family from '@/shared/art/lesson/level/family.webp';
import dinner from '@/shared/art/lesson/exercises/dinner.webp';
import phone from '@/shared/art/lesson/exercises/smartphone.webp';
import groceries from '@/shared/art/lesson/exercises/groceries.webp';
import shopping from '@/shared/art/lesson/level/shopping.webp';
import hskZero from '@/shared/art/reading/hsk-0.webp';
import hskZeroPlus from '@/shared/art/reading/hsk-0-plus.webp';
import hskOne from '@/shared/art/reading/hsk-1.webp';
import longText from '@/shared/art/reading/long-text.webp';
import shanghai from '@/shared/art/reading/a-new-friend-in-shanghai.webp';
import thailand from '@/shared/art/reading/a-trip-to-thailand.webp';
import daNang from '@/shared/art/reading/a-week-in-da-nang.webp';
import phuket from '@/shared/art/reading/a-month-in-phuket.webp';
import pattaya from '@/shared/art/reading/a-week-in-pattaya.webp';
import bangkok from '@/shared/art/reading/my-new-home-in-bangkok.webp';
import dailyLife from '@/shared/art/reading/my-daily-life.webp';
import moving from '@/shared/art/reading/moving-to-a-new-home.webp';
import brokenPhone from '@/shared/art/reading/my-phone-is-broken.webp';
import foodDelivery from '@/shared/art/reading/i-dont-want-to-cook-today.webp';
import sunday from '@/shared/art/reading/a-sunday-without-plans.webp';
import usedCar from '@/shared/art/reading/i-want-to-buy-a-used-car.webp';
import chineseSupermarket from '@/shared/art/reading/exploring-a-chinese-supermarket.webp';
import highSpeedTrain from '@/shared/art/reading/my-first-high-speed-train-ride.webp';
import familyDinner from '@/shared/art/reading/dinner-with-my-chinese-friend.webp';
import shanghaiApartment from '@/shared/art/reading/finding-an-apartment-in-shanghai.webp';
import phones from '@/shared/art/reading/buying-a-new-phone-in-china.webp';
import shanghaiMorning from '@/shared/art/reading/a-morning-in-shanghai.webp';
import sichuanRestaurant from '@/shared/art/reading/ordering-at-a-chinese-restaurant.webp';
import chongqingEvening from '@/shared/art/reading/an-evening-in-chongqing.webp';
import myDog from '@/shared/art/reading/my-dog.webp';
import summersAtGrandmas from '@/shared/art/reading/summers-at-grandmas.webp';
import livingInChina from '@/shared/art/reading/i-want-to-live-in-china.webp';
import baliScooter from '@/shared/art/reading/riding-a-scooter-in-bali.webp';
import monkeyGlasses from '@/shared/art/reading/a-monkey-took-my-glasses.webp';
import baturSunrise from '@/shared/art/reading/sunrise-at-four-in-the-morning.webp';
import riceFields from '@/shared/art/reading/a-little-house-in-the-rice-fields.webp';
import firstYogaClass from '@/shared/art/reading/my-first-yoga-class.webp';
import silentDay from '@/shared/art/reading/the-silent-day-in-bali.webp';
import balineseCooking from '@/shared/art/reading/learning-to-cook-balinese-food.webp';
import crossingInHanoi from '@/shared/art/reading/how-do-i-cross-the-road.webp';
import eggCoffee from '@/shared/art/reading/what-is-egg-coffee.webp';
import nightTrain from '@/shared/art/reading/the-night-train-to-da-nang.webp';
import marketBargaining from '@/shared/art/reading/bargaining-at-the-market.webp';
import dragonBridge from '@/shared/art/reading/the-dragon-bridge-in-da-nang.webp';
import goldenBridge from '@/shared/art/reading/the-golden-bridge-in-the-clouds.webp';
import keys from '@/shared/art/reading/where-are-my-keys.webp';
import umbrella from '@/shared/art/reading/it-started-raining.webp';
import books from '@/shared/art/reading/at-the-library.webp';
import meetingCover from '@/shared/art/reading/what-time-shall-we-meet.webp';
import cookingCover from '@/shared/art/reading/can-my-brother-cook.webp';
import eveningCover from '@/shared/art/reading/evening-after-work.webp';
import libraryCover from '@/shared/art/reading/finding-the-library.webp';
import textbookCover from '@/shared/art/reading/whose-textbook.webp';
import classmateCover from '@/shared/art/reading/my-new-classmate.webp';
import readingCover1 from '@/shared/art/reading/my-day.webp';
import readingCover2 from '@/shared/art/reading/my-trip-to-the-supermarket.webp';
import readingCover3 from '@/shared/art/reading/where-is-my-phone.webp';
import readingCover4 from '@/shared/art/reading/at-the-coffee-shop.webp';
import readingCover5 from '@/shared/art/reading/little-kitten.webp';
import readingCover6 from '@/shared/art/reading/why-i-learn-chinese.webp';
import readingCover7 from '@/shared/art/reading/a-rainy-morning.webp';
import readingCover8 from '@/shared/art/reading/first-time-in-beijing.webp';
import teacherCover from '@/shared/art/lesson/exercises/teacher.webp';
import teaCup from '@/shared/art/lesson/level/politeness.webp';
import notebook from '@/shared/art/lesson/exercises/name-card.webp';
import greeting from '@/shared/art/lesson/level/people.webp';
import signpost from '@/shared/art/lesson/level/where.webp';
import rain from '@/shared/art/lesson/level/clothes.webp';
import alarmClock from '@/shared/art/lesson/level/alarm-clock.webp';
import apple from '@/shared/art/lesson/level/animals.webp';
import telephone from '@/shared/art/lesson/lesson-3/telephone.webp';
import letter from '@/shared/art/lesson/lesson-3/letter.webp';
import speaking from '@/shared/art/lesson/level/speaking.webp';
import train from '@/shared/art/lesson/exercises/travel.webp';
import plan from '@/shared/art/lesson/level/activities.webp';
import pavilion from '@/shared/art/home/pavilion.webp';

const covers = new Map([
  ['what-time-shall-we-meet', meetingCover],
  ['can-my-brother-cook', cookingCover],
  ['evening-after-work', eveningCover],
  ['finding-the-library', libraryCover],
  ['whose-textbook', textbookCover],
  ['my-new-classmate', classmateCover],
  ['my-new-friend', classmates],
  ['sunday-with-my-family', family],
  ['dinner-tomorrow', dinner],
  ['an-expensive-phone', phone],
  ['today-at-the-supermarket', groceries],
  ['lets-go-to-the-supermarket', shopping],
  ['where-are-my-keys', keys],
  ['it-started-raining', umbrella],
  ['at-the-library', books],
  ['my-day', readingCover1],
  ['my-trip-to-the-supermarket', readingCover2],
  ['where-is-my-phone', readingCover3],
  ['at-the-coffee-shop', readingCover4],
  ['little-kitten', readingCover5],
  ['why-i-learn-chinese', readingCover6],
  ['a-rainy-morning', readingCover7],
  ['first-time-in-beijing', readingCover8],
  ['a-new-friend-in-shanghai', shanghai],
  ['a-trip-to-thailand', thailand],
  ['a-week-in-da-nang', daNang],
  ['a-month-in-phuket', phuket],
  ['a-week-in-pattaya', pattaya],
  ['my-new-home-in-bangkok', bangkok],
  ['my-daily-life', dailyLife],
  ['moving-to-a-new-home', moving],
  ['my-phone-is-broken', brokenPhone],
  ['i-dont-want-to-cook-today', foodDelivery],
  ['a-sunday-without-plans', sunday],
  ['i-want-to-buy-a-used-car', usedCar],
  ['exploring-a-chinese-supermarket', chineseSupermarket],
  ['my-first-high-speed-train-ride', highSpeedTrain],
  ['dinner-with-my-chinese-friend', familyDinner],
  ['finding-an-apartment-in-shanghai', shanghaiApartment],
  ['buying-a-new-phone-in-china', phones],
  ['a-morning-in-shanghai', shanghaiMorning],
  ['ordering-at-a-chinese-restaurant', sichuanRestaurant],
  ['an-evening-in-chongqing', chongqingEvening],
  ['my-dog', myDog],
  ['summers-at-grandmas', summersAtGrandmas],
  ['i-want-to-live-in-china', livingInChina],
  ['riding-a-scooter-in-bali', baliScooter],
  ['a-monkey-took-my-glasses', monkeyGlasses],
  ['sunrise-at-four-in-the-morning', baturSunrise],
  ['a-little-house-in-the-rice-fields', riceFields],
  ['my-first-yoga-class', firstYogaClass],
  ['the-silent-day-in-bali', silentDay],
  ['learning-to-cook-balinese-food', balineseCooking],
  ['how-do-i-cross-the-road', crossingInHanoi],
  ['what-is-egg-coffee', eggCoffee],
  ['the-night-train-to-da-nang', nightTrain],
  ['bargaining-at-the-market', marketBargaining],
  ['the-dragon-bridge-in-da-nang', dragonBridge],
  ['the-golden-bridge-in-the-clouds', goldenBridge],
  ['the-student-who-isnt-a-student', teacherCover],
  ['the-coffee-nobody-wants', teaCup],
  ['the-wrong-chinese-notebook', notebook],
  ['a-stranger-at-my-door', greeting],
  ['room-204-doesnt-exist', signpost],
  ['the-perfect-plan-for-a-bad-day', rain],
  ['five-minutes-late-or-one-hour-early', alarmClock],
  ['the-apple-challenge', apple],
  ['the-elevator-that-goes-nowhere', pavilion],
  ['a-day-without-my-phone', telephone],
  ['the-invitation-i-cant-accept', letter],
  ['the-gift-with-the-wrong-name', shopping],
  ['my-teachers-secret-challenge', speaking],
  ['the-train-ticket-surprise', train],
  ['the-week-i-changed-my-life', plan],
]);

// Long texts use the same IDs as their recordings: <story>.webp, <story>-01.webp, …
const longTextCovers = import.meta.glob<string>(
  '/src/shared/art/reading/long-text/*.webp',
  { eager: true, query: '?url', import: 'default' },
);

export const storyCover = (id: string) =>
  longTextCovers[`/src/shared/art/reading/long-text/${id}.webp`] ??
  covers.get(id) ??
  shopping;

export const folderCovers = {
  hskZero,
  hskZeroPlus,
  hskOne,
  longText,
};
