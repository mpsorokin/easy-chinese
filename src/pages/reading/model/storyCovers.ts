// The cover art of every reading story and folder. A story without its own cover shows
// the shopping picture.
import classmates from '@/shared/art/lesson/lesson-3/classmates.webp';
import family from '@/shared/art/lesson/level/family.webp';
import dinner from '@/shared/art/lesson/exercises/dinner.webp';
import phone from '@/shared/art/lesson/exercises/smartphone.webp';
import computer from '@/shared/art/lesson/exercises/computer.webp';
import groceries from '@/shared/art/lesson/exercises/groceries.webp';
import shopping from '@/shared/art/lesson/level/shopping.webp';
import home from '@/shared/art/lesson/level/home.webp';
import hskZero from '@/shared/art/reading/hsk-0.webp';
import hskOne from '@/shared/art/reading/hsk-1.webp';
import shanghai from '@/shared/art/reading/a-new-friend-in-shanghai.webp';
import thailand from '@/shared/art/reading/a-trip-to-thailand.webp';
import daNang from '@/shared/art/reading/a-week-in-da-nang.webp';
import phuket from '@/shared/art/reading/a-month-in-phuket.webp';
import pattaya from '@/shared/art/reading/a-week-in-pattaya.webp';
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
  ['my-new-home-in-bangkok', home],
  ['my-daily-life', computer],
]);

export const storyCover = (id: string) => covers.get(id) ?? shopping;

export const folderCovers = { hskZero, hskOne };
