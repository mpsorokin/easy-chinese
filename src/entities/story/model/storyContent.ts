// Every reading story, in order. Each file of ../data is one story.
// Keep the word boundaries in the teaching material so compounds, names and
// punctuation stay consistent across devices.
import type { StorySource } from '@/entities/story/model/storyTypes.ts';
import { whatTimeShallWeMeet } from '../data/what-time-shall-we-meet.ts';
import { canMyBrotherCook } from '../data/can-my-brother-cook.ts';
import { eveningAfterWork } from '../data/evening-after-work.ts';
import { findingTheLibrary } from '../data/finding-the-library.ts';
import { whoseTextbook } from '../data/whose-textbook.ts';
import { myNewClassmate } from '../data/my-new-classmate.ts';
import { myNewFriend } from '../data/my-new-friend.ts';
import { sundayWithMyFamily } from '../data/sunday-with-my-family.ts';
import { dinnerTomorrow } from '../data/dinner-tomorrow.ts';
import { anExpensivePhone } from '../data/an-expensive-phone.ts';
import { todayAtTheSupermarket } from '../data/today-at-the-supermarket.ts';
import { letsGoToTheSupermarket } from '../data/lets-go-to-the-supermarket.ts';
import { whereAreMyKeys } from '../data/where-are-my-keys.ts';
import { itStartedRaining } from '../data/it-started-raining.ts';
import { atTheLibrary } from '../data/at-the-library.ts';
import { myDay } from '../data/my-day.ts';
import { myTripToTheSupermarket } from '../data/my-trip-to-the-supermarket.ts';
import { whereIsMyPhone } from '../data/where-is-my-phone.ts';
import { atTheCoffeeShop } from '../data/at-the-coffee-shop.ts';
import { littleKitten } from '../data/little-kitten.ts';
import { whyILearnChinese } from '../data/why-i-learn-chinese.ts';
import { aRainyMorning } from '../data/a-rainy-morning.ts';
import { firstTimeInBeijing } from '../data/first-time-in-beijing.ts';
import { aNewFriendInShanghai } from '../data/a-new-friend-in-shanghai.ts';
import { aTripToThailand } from '../data/a-trip-to-thailand.ts';
import { aWeekInDaNang } from '../data/a-week-in-da-nang.ts';
import { aMonthInPhuket } from '../data/a-month-in-phuket.ts';
import { aWeekInPattaya } from '../data/a-week-in-pattaya.ts';
import { myNewHomeInBangkok } from '../data/my-new-home-in-bangkok.ts';
import { myDailyLife } from '../data/my-daily-life.ts';

export const STORY_SOURCES: readonly StorySource[] = [
  whatTimeShallWeMeet,
  canMyBrotherCook,
  eveningAfterWork,
  findingTheLibrary,
  whoseTextbook,
  myNewClassmate,
  myNewFriend,
  sundayWithMyFamily,
  dinnerTomorrow,
  anExpensivePhone,
  todayAtTheSupermarket,
  letsGoToTheSupermarket,
  whereAreMyKeys,
  itStartedRaining,
  atTheLibrary,
  myDay,
  myTripToTheSupermarket,
  whereIsMyPhone,
  atTheCoffeeShop,
  littleKitten,
  whyILearnChinese,
  aRainyMorning,
  firstTimeInBeijing,
  aNewFriendInShanghai,
  aTripToThailand,
  aWeekInDaNang,
  aMonthInPhuket,
  aWeekInPattaya,
  myNewHomeInBangkok,
  myDailyLife,
];
