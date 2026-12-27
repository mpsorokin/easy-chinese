// Every reading story, in order. Each ../data/<id>.ts is one story; its text is in
// <id>.lines.ts next to it (storyLines.ts).
import type { ReadingStory } from '@/entities/story/model/storyTypes.ts';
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
import { theStudentWhoIsntAStudent } from '../data/the-student-who-isnt-a-student.ts';
import { theCoffeeNobodyWants } from '../data/the-coffee-nobody-wants.ts';
import { theWrongChineseNotebook } from '../data/the-wrong-chinese-notebook.ts';
import { aStrangerAtMyDoor } from '../data/a-stranger-at-my-door.ts';
import { room204DoesntExist } from '../data/room-204-doesnt-exist.ts';
import { thePerfectPlanForABadDay } from '../data/the-perfect-plan-for-a-bad-day.ts';
import { fiveMinutesLateOrOneHourEarly } from '../data/five-minutes-late-or-one-hour-early.ts';
import { theAppleChallenge } from '../data/the-apple-challenge.ts';
import { theElevatorThatGoesNowhere } from '../data/the-elevator-that-goes-nowhere.ts';
import { aDayWithoutMyPhone } from '../data/a-day-without-my-phone.ts';
import { theInvitationICantAccept } from '../data/the-invitation-i-cant-accept.ts';
import { theGiftWithTheWrongName } from '../data/the-gift-with-the-wrong-name.ts';
import { myTeachersSecretChallenge } from '../data/my-teachers-secret-challenge.ts';
import { theTrainTicketSurprise } from '../data/the-train-ticket-surprise.ts';
import { theWeekIChangedMyLife } from '../data/the-week-i-changed-my-life.ts';
import { movingToANewHome } from '../data/moving-to-a-new-home.ts';
import { myPhoneIsBroken } from '../data/my-phone-is-broken.ts';
import { iDontWantToCookToday } from '../data/i-dont-want-to-cook-today.ts';
import { aSundayWithoutPlans } from '../data/a-sunday-without-plans.ts';
import { iWantToBuyAUsedCar } from '../data/i-want-to-buy-a-used-car.ts';
import { exploringAChineseSupermarket } from '../data/exploring-a-chinese-supermarket.ts';
import { myFirstHighSpeedTrainRide } from '../data/my-first-high-speed-train-ride.ts';
import { dinnerWithMyChineseFriend } from '../data/dinner-with-my-chinese-friend.ts';
import { findingAnApartmentInShanghai } from '../data/finding-an-apartment-in-shanghai.ts';
import { buyingANewPhoneInChina } from '../data/buying-a-new-phone-in-china.ts';
import { orderingAtAChineseCafe } from '../data/ordering-at-a-chinese-cafe.ts';
import { shoppingAtAChineseSupermarket } from '../data/shopping-at-a-chinese-supermarket.ts';

export const readingStories: readonly ReadingStory[] = [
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
  theStudentWhoIsntAStudent,
  theCoffeeNobodyWants,
  theWrongChineseNotebook,
  aStrangerAtMyDoor,
  room204DoesntExist,
  thePerfectPlanForABadDay,
  fiveMinutesLateOrOneHourEarly,
  theAppleChallenge,
  theElevatorThatGoesNowhere,
  aDayWithoutMyPhone,
  theInvitationICantAccept,
  theGiftWithTheWrongName,
  myTeachersSecretChallenge,
  theTrainTicketSurprise,
  theWeekIChangedMyLife,
  movingToANewHome,
  myPhoneIsBroken,
  iDontWantToCookToday,
  aSundayWithoutPlans,
  iWantToBuyAUsedCar,
  exploringAChineseSupermarket,
  myFirstHighSpeedTrainRide,
  dinnerWithMyChineseFriend,
  findingAnApartmentInShanghai,
  buyingANewPhoneInChina,
  orderingAtAChineseCafe,
  shoppingAtAChineseSupermarket,
];
