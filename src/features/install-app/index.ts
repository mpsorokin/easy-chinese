// Public API of features/install-app.
export {
  keepStorageWhenInstalled,
  isIos,
  isInstalled,
  listenForInstallOffer,
} from './model/installOffer.ts';
export { default as InstallCard } from './ui/InstallCard.tsx';
