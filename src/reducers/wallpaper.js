var wps = Number(localStorage.getItem("wps")) || 0;
var locked = localStorage.getItem("locked");
var customBg = localStorage.getItem("customBg") || "";

const walls = [
  "default/img0.jpg",
  "dark/img0.jpg",
  "ThemeA/img0.jpg",
  "ThemeA/img1.jpg",
  "ThemeA/img2.jpg",
  "ThemeA/img3.jpg",
  "ThemeB/img0.jpg",
  "ThemeB/img1.jpg",
  "ThemeB/img2.jpg",
  "ThemeB/img3.jpg",
  "ThemeC/img0.jpg",
  "ThemeC/img1.jpg",
  "ThemeC/img2.jpg",
  "ThemeC/img3.jpg",
  "ThemeD/img0.jpg",
  "ThemeD/img1.jpg",
  "ThemeD/img2.jpg",
  "ThemeD/img3.jpg",
];

const themes = ["default", "dark", "ThemeA", "ThemeB", "ThemeD", "ThemeC"];

const defState = {
  themes: themes,
  walls: walls,
  wps: wps,
  src: customBg || walls[wps] || walls[0],
  customBg: customBg,
  locked: !(locked == "false"),
  booted: false || import.meta.env.MODE == "development",
  act: "",
  dir: 0,
};

const wallReducer = (state = defState, action) => {
  switch (action.type) {
    case "WALLUNLOCK":
      localStorage.setItem("locked", false);
      return {
        ...state,
        locked: false,
        dir: 0,
      };
    case "WALLNEXT":
      var twps = (Number(state.wps) + 1) % walls.length;
      localStorage.removeItem("customBg");
      localStorage.setItem("wps", twps);
      return {
        ...state,
        wps: twps,
        src: walls[twps],
        customBg: "",
      };
    case "WALLALOCK":
      return {
        ...state,
        locked: true,
        dir: -1,
      };
    case "WALLBOOTED":
      return {
        ...state,
        booted: true,
        dir: 0,
        act: "",
      };
    case "WALLRESTART":
      return {
        ...state,
        booted: false,
        dir: -1,
        locked: true,
        act: "restart",
      };
    case "WALLSHUTDN":
      return {
        ...state,
        booted: false,
        dir: -1,
        locked: true,
        act: "shutdn",
      };
    case "WALLSET":
      var isIndex = !Number.isNaN(parseInt(action.payload)),
        nextWps = 0,
        src = "";

      localStorage.removeItem("customBg");
      if (isIndex) {
        nextWps = Number(action.payload);
        if (nextWps < 0 || nextWps >= walls.length) nextWps = 0;
        localStorage.setItem("wps", nextWps);
        src = walls[nextWps] ? walls[nextWps] : walls[0];
      } else {
        const idx = walls.findIndex((item) => item === action.payload);
        nextWps = idx >= 0 ? idx : 0;
        localStorage.setItem("wps", nextWps);
        src = action.payload;
      }

      return {
        ...state,
        wps: nextWps,
        src: src,
        customBg: "",
      };
    case "WALLCUSTOM":
      var customUrl = (action.payload || "").trim();
      if (customUrl) {
        try {
          localStorage.setItem("customBg", customUrl);
        } catch (err) {
          // Quota exceeded for very large data URLs; keep in memory for this session
        }
      } else {
        localStorage.removeItem("customBg");
      }
      return {
        ...state,
        customBg: customUrl,
        src: customUrl || walls[state.wps] || walls[0],
      };
    default:
      return state;
  }
};

export default wallReducer;
