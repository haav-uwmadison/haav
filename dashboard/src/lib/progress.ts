// Photos for the "Progress" gallery on the home page, in the order shown. Files live in public/progress/.
// The first one is shown full width, the rest in two columns cropped to 4:3. `width` and `height` are the file's pixel size;
// `focus` (a CSS object-position, e.g. "50% 70%") moves the crop for a photo whose subject isn't centred.
export type ProgressPhoto = { src: string; alt: string; caption: string; width: number; height: number; focus?: string };

export const PROGRESS: readonly ProgressPhoto[] = [
  {
    src: "/progress/hull-out-of-mold.jpg",
    alt: "The untrimmed fiberglass hull on the floor, the red-taped printed mold beside it, and a smiling team member behind",
    caption: "December: our fiberglass hull, out of the mold, with the 3D printed mold beside it.",
    width: 1600,
    height: 1600,
  },
  {
    src: "/progress/vacuum-bagging.jpg",
    alt: "The mold covered in a clear plastic vacuum bag sealed with yellow tape around the table edge, with a vacuum hose attached",
    caption: "The layup under vacuum for four hours.",
    width: 800,
    height: 800,
  },
  {
    src: "/progress/thermal-camera.jpg",
    alt: "A hand holding a FLIR thermal camera whose screen shows the bagged layup glowing warm",
    caption: "Checking the curing layup with a thermal camera.",
    width: 800,
    height: 800,
  },
  {
    src: "/progress/layup-prep.jpg",
    alt: "Four team members standing around the red-taped mold on a table inside a booth, two of them in white coveralls",
    caption: "Patrick getting the team ready for the layup at the Physical Sciences Lab.",
    width: 768,
    height: 768,
  },
  {
    src: "/progress/printed-mold.jpg",
    alt: "Three 3D printed hull mold sections, white and grey with diagonal internal bracing, lined up end to end on a table",
    caption: "The hull mold, 3D printed in PLA sections.",
    width: 768,
    height: 768,
  },
  {
    src: "/progress/layup-test.jpg",
    alt: "A flat fiberglass test panel on a plastic-covered table, with TotalBoat mixing cups and blue spreaders beside it",
    caption: "Layup test panels to choose our layer schedule.",
    width: 768,
    height: 768,
  },
  {
    src: "/progress/model-boat-floats.jpg",
    alt: "Two team members watching the model boat float in the Marine Robotics Lab pool",
    caption: "The model boat floats! Testing in the pool at the UW–Madison Marine Robotics Lab.",
    width: 1600,
    height: 975,
  },
  {
    src: "/progress/model-boat-build.jpg",
    alt: "A team member wiring electronics for the model boat at a workbench",
    caption: "Building and wiring the model boat.",
    width: 768,
    height: 1024,
  },
  {
    src: "/progress/hull-cad-session.jpg",
    alt: "Two team members working on the hull and rudder CAD at library computers",
    caption: "Peyton and Patrick working on hull and rudder CAD designs.",
    width: 1024,
    height: 768,
  },
  {
    src: "/progress/top-cover-cad.jpg",
    alt: "CAD model of the boat's top cover, with a rectangular opening in the deck",
    caption: "Our top cover in CAD.",
    width: 1600,
    height: 1072,
  },
  {
    src: "/progress/motor-mount-cad.jpg",
    alt: "CAD model of the motor held in an adjustable mount with slotted side plates",
    caption: "Our motor and motor mount in CAD.",
    width: 1350,
    height: 896,
  },
];
