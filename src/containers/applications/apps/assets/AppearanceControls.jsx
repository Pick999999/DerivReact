import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  APP_FONTS,
  applyAppearance,
  setThemeMode,
} from "../../../../actions";
import { resolveWallpaperUrl } from "../../../background";

const FONT_SIZE_PRESETS = [12, 14, 16, 18, 20];

const BUILT_IN_WALLS = [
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

export const AppearanceControls = () => {
  const dispatch = useDispatch();
  const person = useSelector((state) => state.setting.person);
  const wall = useSelector((state) => state.wallpaper);

  const theme = person.theme === "dark" ? "dark" : "light";
  const font = person.font && APP_FONTS[person.font] ? person.font : "system";
  const fontSize = Math.min(22, Math.max(11, Number(person.fontSize) || 14));
  const walls = wall.walls && wall.walls.length ? wall.walls : BUILT_IN_WALLS;

  const [bgUrlInput, setBgUrlInput] = useState(
    wall.customBg && /^https?:\/\//i.test(wall.customBg) ? wall.customBg : "",
  );
  const [bgStatus, setBgStatus] = useState("");
  const fileInputRef = useRef(null);

  const handleFontChange = (nextFont) => {
    const nextPerson = { ...person, font: nextFont };
    applyAppearance(nextPerson);
    dispatch({
      type: "STNGSETV",
      payload: { path: "person.font", value: nextFont },
    });
  };

  const handleFontSizeChange = (nextSize) => {
    const clamped = Math.min(22, Math.max(11, Number(nextSize) || 14));
    const nextPerson = { ...person, fontSize: clamped };
    applyAppearance(nextPerson);
    dispatch({
      type: "STNGSETV",
      payload: { path: "person.fontSize", value: clamped },
    });
  };

  const handleWallSelect = (src) => {
    setBgStatus("");
    dispatch({ type: "WALLSET", payload: src });
  };

  const handleApplyBgUrl = (e) => {
    e.preventDefault();
    const url = bgUrlInput.trim();
    if (!url) {
      setBgStatus("Please enter an image URL.");
      return;
    }
    if (!/^(https?:\/\/|data:image\/|\/)/i.test(url)) {
      setBgStatus("URL must start with https://, http://, or /");
      return;
    }
    dispatch({ type: "WALLCUSTOM", payload: url });
    setBgStatus("Custom background applied.");
  };

  const handleUploadBg = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setBgStatus("Please choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      dispatch({ type: "WALLCUSTOM", payload: dataUrl });
      if (dataUrl.length > 3.5 * 1024 * 1024) {
        setBgStatus(
          "Image applied for this session (file is large so it may not persist after refresh).",
        );
      } else {
        setBgStatus(`Background updated: ${file.name}`);
      }
      setBgUrlInput("");
    };
    reader.onerror = () => {
      setBgStatus("Could not read image file.");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleResetBg = () => {
    const fallback = theme === "dark" ? "dark/img0.jpg" : "default/img0.jpg";
    setBgUrlInput("");
    setBgStatus("Reset to default background.");
    dispatch({ type: "WALLSET", payload: fallback });
  };

  return (
    <div className="appearancePanel">
      {/* Live Preview Header */}
      <div className="appearancePreviewCard">
        <img
          className="previewWall"
          src={resolveWallpaperUrl(wall.src)}
          alt="Current wallpaper preview"
        />
        <div className="previewInfo">
          <h3>Appearance</h3>
          <p className="tile_desc">
            Theme, font family, font size, and background image are saved
            automatically and applied immediately.
          </p>
          <div className="previewBadges">
            <span className="appBadge">
              {theme === "dark" ? "Dark Mode" : "Bright Mode"}
            </span>
            <span className="appBadge">{APP_FONTS[font].label}</span>
            <span className="appBadge">{fontSize}px</span>
          </div>
        </div>
      </div>

      {/* Theme Selector */}
      <div className="controlTile">
        <span className="settingsIcon"></span>
        <div className="controlContent">
          <p className="controlTitle">Theme (Bright / Dark)</p>
          <p className="tile_desc">
            Choose between bright light mode and dark mode.
          </p>
          <div className="themeSwitchRow">
            <button
              type="button"
              className={`themeOption ${theme === "light" ? "active" : ""}`}
              onClick={() => setThemeMode("light")}
            >
              <span className="themeSwatch lightSwatch" />
              <span>
                <strong>Bright</strong>
                <small>Light mode</small>
              </span>
            </button>
            <button
              type="button"
              className={`themeOption ${theme === "dark" ? "active" : ""}`}
              onClick={() => setThemeMode("dark")}
            >
              <span className="themeSwatch darkSwatch" />
              <span>
                <strong>Dark</strong>
                <small>Dark mode</small>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Font Family */}
      <div className="controlTile">
        <span className="settingsIcon"></span>
        <div className="controlContent">
          <div className="controlRowBetween">
            <div>
              <p className="controlTitle">Font Family</p>
              <p className="tile_desc">
                Select display font for menus, windows, and apps.
              </p>
            </div>
            <select
              className="settingSelect"
              value={font}
              onChange={(e) => handleFontChange(e.target.value)}
            >
              {Object.entries(APP_FONTS).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div
            className="fontSampleBox"
            style={{ fontFamily: APP_FONTS[font].stack, fontSize: `${fontSize}px` }}
          >
            ตัวอย่างข้อความภาษาไทย / DerivReact Sample — 123,456.78
          </div>
        </div>
      </div>

      {/* Font Size */}
      <div className="controlTile">
        <span className="settingsIcon"></span>
        <div className="controlContent">
          <div className="controlRowBetween">
            <div>
              <p className="controlTitle">Font Size</p>
              <p className="tile_desc">
                Adjust global text size across the workspace ({fontSize}px).
              </p>
            </div>
            <div className="sizeBadgeRow">
              <span className="appBadge">{fontSize}px</span>
              <button
                type="button"
                className="ghostBtn"
                onClick={() => handleFontSizeChange(14)}
              >
                Reset
              </button>
            </div>
          </div>
          <div className="sliderRow">
            <span className="sliderLabel">11</span>
            <input
              type="range"
              min={11}
              max={22}
              step={1}
              value={fontSize}
              onChange={(e) => handleFontSizeChange(e.target.value)}
              className="sizeSlider"
            />
            <span className="sliderLabel">22</span>
          </div>
          <div className="presetRow">
            {FONT_SIZE_PRESETS.map((sz) => (
              <button
                key={sz}
                type="button"
                className={`presetBtn ${fontSize === sz ? "active" : ""}`}
                onClick={() => handleFontSizeChange(sz)}
              >
                {sz}px
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Background Image */}
      <div className="controlTile">
        <span className="settingsIcon"></span>
        <div className="controlContent">
          <div className="controlRowBetween">
            <div>
              <p className="controlTitle">Background Image</p>
              <p className="tile_desc">
                Pick a built-in wallpaper, paste an image URL, or upload your
                own image.
              </p>
            </div>
            <div className="bgActionBtns">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUploadBg}
              />
              <button
                type="button"
                className="primaryBtn"
                onClick={() =>
                  fileInputRef.current && fileInputRef.current.click()
                }
              >
                Upload Image
              </button>
              <button
                type="button"
                className="ghostBtn"
                onClick={handleResetBg}
              >
                Reset
              </button>
            </div>
          </div>

          <form className="bgUrlForm" onSubmit={handleApplyBgUrl}>
            <input
              type="text"
              className="bgUrlInput"
              placeholder="https://example.com/wallpaper.jpg"
              value={bgUrlInput}
              onChange={(e) => setBgUrlInput(e.target.value)}
            />
            <button type="submit" className="primaryBtn">
              Apply URL
            </button>
          </form>

          {bgStatus && <p className="bgStatusText">{bgStatus}</p>}

          <div className="wallGallery">
            {walls.map((w) => {
              const isSelected = !wall.customBg && wall.src === w;
              return (
                <button
                  key={w}
                  type="button"
                  className={`wallThumb ${isSelected ? "selected" : ""}`}
                  onClick={() => handleWallSelect(w)}
                  title={w}
                >
                  <img src={`img/wallpaper/${w}`} alt={w} loading="lazy" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppearanceControls;
