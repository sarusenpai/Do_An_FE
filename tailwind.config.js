// /** @type {import('tailwindcss').Config} */
// import daisyui from "daisyui";
// const flowbite = require("flowbite-react/tailwind");
// module.exports = {
//   content: ["./src/**/*.{html,js,jsx}", flowbite.content()],
//   theme: {
//     extend: {
//       height: {
//         48: "48rem",
//       },
//       width: {
//         110: "28rem",
//       },
//     },
//   },
//   plugins: [daisyui],
// };
/** @type {import('tailwindcss').Config} */

import daisyui from "daisyui";
export default {
  content: ["./src/**/*.{html,js,jsx}"],
  theme: {
    extend: {
      height: {
        48: "48rem",
      },
      width: {
        110: "28rem",
      },
    },
  },
  plugins: [daisyui],
};
