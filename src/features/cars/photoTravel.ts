// ---------------------------------------------------------------------
// Can a car's photo travel from its card to the car's page? Only in
// browsers with view transitions, and only when the device allows
// motion. Everywhere else the page simply opens.
// ---------------------------------------------------------------------
import { motionAllowed } from "@/lib/lightMotion";

export function photoCanTravel(): boolean {
  return "startViewTransition" in document && motionAllowed();
}

// The car whose photo was last sent travelling, so its page knows not to
// uncover the photo a second time.
let travellingCarId = "";

export function sendPhotoTravelling(carId: string, photo: HTMLElement) {
  photo.style.viewTransitionName = "car-photo";
  travellingCarId = carId;
}

export function photoHasTravelled(carId: string): boolean {
  return travellingCarId === carId;
}
