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
import hskZeroPlus from '@/shared/art/home/classes.webp';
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
import briefcase from '@/shared/art/lesson/lesson-3/briefcase.webp';
import deskClock from '@/shared/art/lesson/lesson-3/desk-clock.webp';
import milk from '@/shared/art/lesson/exercises/milk.webp';
import farewell from '@/shared/art/lesson/exercises/farewell.webp';
import calligraphy from '@/shared/art/lesson/exercises/calligraphy.webp';
import quantity from '@/shared/art/lesson/level/quantity.webp';
import feelings from '@/shared/art/lesson/level/feelings.webp';
import introductions from '@/shared/art/lesson/level/introductions.webp';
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
  ['my-new-home-in-bangkok', home],
  ['my-daily-life', computer],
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
  // A long text and its chapters.
  ['ordering-at-a-chinese-cafe', readingCover4],
  ['ordering-at-a-chinese-cafe-01', speaking],
  ['ordering-at-a-chinese-cafe-02', introductions],
  ['ordering-at-a-chinese-cafe-03', readingCover4],
  ['ordering-at-a-chinese-cafe-04', teaCup],
  ['ordering-at-a-chinese-cafe-05', shopping],
  ['ordering-at-a-chinese-cafe-06', phone],
  ['ordering-at-a-chinese-cafe-07', quantity],
  ['ordering-at-a-chinese-cafe-08', milk],
  ['ordering-at-a-chinese-cafe-09', briefcase],
  ['ordering-at-a-chinese-cafe-10', telephone],
  ['ordering-at-a-chinese-cafe-11', signpost],
  ['ordering-at-a-chinese-cafe-12', greeting],
  ['ordering-at-a-chinese-cafe-13', deskClock],
  ['ordering-at-a-chinese-cafe-14', calligraphy],
  ['ordering-at-a-chinese-cafe-15', feelings],
  ['ordering-at-a-chinese-cafe-16', farewell],
  ['ordering-at-a-chinese-cafe-17', shanghai],
  ['ordering-at-a-chinese-cafe-18', readingCover6],
  ['ordering-at-a-chinese-cafe-19', notebook],
]);

export const storyCover = (id: string) => covers.get(id) ?? shopping;

export const folderCovers = {
  hskZero,
  hskZeroPlus,
  hskOne,
  longText: speaking,
};
