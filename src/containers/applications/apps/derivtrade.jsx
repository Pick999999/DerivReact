import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { ToolBar } from "../../../utils/general";
import snapshot from "./assets/derivtradeSnapshot.json";
import "./assets/derivtrade.scss";

const API_ENDPOINT = "api/list_derivtrade.php";

const formatSize = (bytes) => {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const formatDate = (ts) => {
  if (!ts) return "—";
  const d = new Date(ts * 1000);
  return d.toLocaleDateString("th-TH", {
    year: "2-digit",
    month: "short",
    day: "numeric",
  });
};

const fileBadge = (ext = "") => {
  const e = ext.toLowerCase();
  if (e === "html" || e === "htm") return { label: "HTML", cls: "ext-html" };
  if (e === "php") return { label: "PHP", cls: "ext-php" };
  if (e === "js") return { label: "JS", cls: "ext-js" };
  if (e === "css") return { label: "CSS", cls: "ext-css" };
  if (e === "json") return { label: "JSON", cls: "ext-json" };
  if (e === "md" || e === "txt") return { label: e.toUpperCase(), cls: "ext-doc" };
  return { label: e.toUpperCase() || "FILE", cls: "ext-other" };
};

export const DerivTrade = () => {
  const wnapp = useSelector((state) => state.apps.derivtrade);

  const [currentPath, setCurrentPath] = useState("");
  const [items, setItems] = useState(snapshot.items || []);
  const [folderUrl, setFolderUrl] = useState(
    snapshot.folderUrl || "https://lovetoshopmall.com/Derivtrade2026/",
  );
  const [hasIndex, setHasIndex] = useState(Boolean(snapshot.hasIndex));
  const [loading, setLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([""]);
  const [histIdx, setHistIdx] = useState(0);

  const loadFolder = useCallback(async (path) => {
    setLoading(true);
    setErrorMsg("");
    setSelected(null);
    try {
      const qs = path ? `?path=${encodeURIComponent(path)}` : "";
      const res = await fetch(`${API_ENDPOINT}${qs}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setItems(Array.isArray(data.items) ? data.items : []);
      setFolderUrl(data.folderUrl || "https://lovetoshopmall.com/Derivtrade2026/");
      setHasIndex(Boolean(data.hasIndex));
      setUsingFallback(false);
    } catch (err) {
      if (!path) {
        setItems(snapshot.items || []);
        setFolderUrl(
          snapshot.folderUrl || "https://lovetoshopmall.com/Derivtrade2026/",
        );
        setHasIndex(Boolean(snapshot.hasIndex));
        setUsingFallback(true);
      } else {
        setErrorMsg("Unable to load subfolder from server.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (wnapp && !wnapp.hide) {
      loadFolder(currentPath);
    }
  }, [wnapp && wnapp.hide, currentPath, loadFolder]);

  const navigateTo = (nextPath, pushHistory = true) => {
    setCurrentPath(nextPath);
    setSearch("");
    if (pushHistory) {
      const nextHist = history.slice(0, histIdx + 1);
      if (nextHist[nextHist.length - 1] !== nextPath) {
        nextHist.push(nextPath);
      }
      setHistory(nextHist);
      setHistIdx(nextHist.length - 1);
    }
  };

  const goBack = () => {
    if (histIdx <= 0) return;
    const nextIdx = histIdx - 1;
    setHistIdx(nextIdx);
    navigateTo(history[nextIdx], false);
  };

  const goForward = () => {
    if (histIdx >= history.length - 1) return;
    const nextIdx = histIdx + 1;
    setHistIdx(nextIdx);
    navigateTo(history[nextIdx], false);
  };

  const goUp = () => {
    if (!currentPath) return;
    const parts = currentPath.split("/").filter(Boolean);
    parts.pop();
    navigateTo(parts.join("/"));
  };

  const openExternal = (url) => {
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleOpenItem = (item) => {
    if (!item) return;
    if (item.type === "folder") {
      navigateTo(item.path);
    } else {
      openExternal(item.url);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q));
  }, [items, search]);

  const folderCount = useMemo(
    () => filteredItems.filter((x) => x.type === "folder").length,
    [filteredItems],
  );
  const fileCount = useMemo(
    () => filteredItems.filter((x) => x.type === "file").length,
    [filteredItems],
  );

  const breadcrumbs = useMemo(() => {
    const parts = currentPath ? currentPath.split("/").filter(Boolean) : [];
    const list = [{ label: "DerivTrade2026", path: "" }];
    let acc = "";
    for (const p of parts) {
      acc = acc ? `${acc}/${p}` : p;
      list.push({ label: p, path: acc });
    }
    return list;
  }, [currentPath]);

  const topLevelFolders = useMemo(
    () => (snapshot.items || []).filter((x) => x.type === "folder"),
    [],
  );

  if (!wnapp) return null;

  return (
    <div
      className="msfiles floatTab dpShad derivTradeApp"
      data-size={wnapp.size}
      data-max={wnapp.max}
      style={{
        ...(wnapp.size === "cstm" ? wnapp.dim : null),
        zIndex: wnapp.z,
      }}
      data-hide={wnapp.hide}
      id={wnapp.icon + "App"}
    >
      <ToolBar
        app={wnapp.action}
        icon={wnapp.icon}
        size={wnapp.size}
        name="DerivTrade2026"
      />
      <div className="windowScreen flex flex-col">
        {/* Toolbar */}
        <div className="dtToolbar">
          <div className="dtNavBtns">
            <button
              type="button"
              className="dtIconBtn"
              onClick={goBack}
              disabled={histIdx <= 0}
              title="Back"
            >
              ←
            </button>
            <button
              type="button"
              className="dtIconBtn"
              onClick={goForward}
              disabled={histIdx >= history.length - 1}
              title="Forward"
            >
              →
            </button>
            <button
              type="button"
              className="dtIconBtn"
              onClick={goUp}
              disabled={!currentPath}
              title="Up"
            >
              ↑
            </button>
            <button
              type="button"
              className="dtIconBtn"
              onClick={() => loadFolder(currentPath)}
              title="Refresh"
            >
              ↻
            </button>
          </div>

          <div className="dtBreadcrumb">
            <img src="img/icon/win/folder-sm.png" alt="" width={16} height={16} />
            {breadcrumbs.map((b, i) => (
              <React.Fragment key={b.path || "root"}>
                {i > 0 && <span className="dtSep">›</span>}
                <button
                  type="button"
                  className={`dtCrumbBtn ${i === breadcrumbs.length - 1 ? "active" : ""}`}
                  onClick={() => navigateTo(b.path)}
                >
                  {b.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          <div className="dtActions">
            <input
              type="text"
              className="dtSearch"
              placeholder="Search in folder..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              type="button"
              className={`dtIconBtn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Grid view"
            >
              ⊞
            </button>
            <button
              type="button"
              className={`dtIconBtn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
              title="List view"
            >
              ☰
            </button>
            <button
              type="button"
              className="dtOpenLiveBtn"
              onClick={() =>
                openExternal(selected ? selected.url : folderUrl)
              }
              title="Open live website in new tab"
            >
              {selected
                ? `Open ${selected.type === "folder" ? "Folder" : "File"} ↗`
                : "Open Live ↗"}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="dtBody">
          {/* Sidebar */}
          <aside className="dtSidebar win11Scroll">
            <button
              type="button"
              className={`dtSideItem ${currentPath === "" ? "active" : ""}`}
              onClick={() => navigateTo("")}
            >
              <img src="img/icon/explorer.png" alt="" width={16} height={16} />
              <span>DerivTrade2026</span>
            </button>
            <div className="dtSideLabel">Subfolders</div>
            {topLevelFolders.map((f) => {
              const isActive =
                currentPath === f.path || currentPath.startsWith(`${f.path}/`);
              return (
                <button
                  key={f.path}
                  type="button"
                  className={`dtSideItem ${isActive ? "active" : ""}`}
                  onClick={() => navigateTo(f.path)}
                  title={f.name}
                >
                  <img
                    src="img/icon/win/folder-sm.png"
                    alt=""
                    width={16}
                    height={16}
                  />
                  <span className="truncate">{f.name}</span>
                </button>
              );
            })}
          </aside>

          {/* Main View */}
          <section className="dtMain win11Scroll">
            {usingFallback && (
              <div className="dtBanner">
                Showing saved snapshot (live API unreachable from this origin).
              </div>
            )}
            {errorMsg && <div className="dtBanner dtError">{errorMsg}</div>}
            {loading ? (
              <div className="dtEmpty">Loading folder contents...</div>
            ) : filteredItems.length === 0 ? (
              <div className="dtEmpty">
                No matching subfolders or files found.
              </div>
            ) : viewMode === "grid" ? (
              <div className="dtGrid">
                {filteredItems.map((item) => {
                  const isSel = selected && selected.path === item.path;
                  const badge =
                    item.type === "file" ? fileBadge(item.ext) : null;
                  return (
                    <div
                      key={item.path}
                      className={`dtCard ${isSel ? "selected" : ""}`}
                      onClick={() => setSelected(item)}
                      onDoubleClick={() => handleOpenItem(item)}
                      title={
                        item.type === "folder"
                          ? `Double-click to open folder: ${item.name}`
                          : `Double-click to open live URL: ${item.url}`
                      }
                    >
                      <div className="dtCardIcon">
                        {item.type === "folder" ? (
                          <img
                            src="img/icon/win/folder.png"
                            alt="folder"
                            width={48}
                            height={48}
                          />
                        ) : (
                          <div className={`dtFileTile ${badge.cls}`}>
                            {badge.label}
                          </div>
                        )}
                        {item.hasIndex && (
                          <span className="dtWebDot" title="Has index page">
                            WEB
                          </span>
                        )}
                      </div>
                      <div className="dtCardName">{item.name}</div>
                      <div className="dtCardMeta">
                        {item.type === "folder"
                          ? `${item.count ?? 0} items`
                          : formatSize(item.size)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="dtList">
                <div className="dtListHeader">
                  <span>Name</span>
                  <span>Type</span>
                  <span>Size / Items</span>
                  <span>Modified</span>
                  <span>Live URL</span>
                </div>
                {filteredItems.map((item) => {
                  const isSel = selected && selected.path === item.path;
                  const badge =
                    item.type === "file" ? fileBadge(item.ext) : null;
                  return (
                    <div
                      key={item.path}
                      className={`dtListRow ${isSel ? "selected" : ""}`}
                      onClick={() => setSelected(item)}
                      onDoubleClick={() => handleOpenItem(item)}
                    >
                      <span className="dtListName">
                        {item.type === "folder" ? (
                          <img
                            src="img/icon/win/folder-sm.png"
                            alt=""
                            width={18}
                            height={18}
                          />
                        ) : (
                          <span className={`dtMiniBadge ${badge.cls}`}>
                            {badge.label}
                          </span>
                        )}
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span>
                        {item.type === "folder"
                          ? "Folder"
                          : `.${item.ext || "file"}`}
                      </span>
                      <span>
                        {item.type === "folder"
                          ? `${item.count ?? 0} items`
                          : formatSize(item.size)}
                      </span>
                      <span>{formatDate(item.mtime)}</span>
                      <span>
                        <button
                          type="button"
                          className="dtRowLinkBtn"
                          onClick={(e) => {
                            e.stopPropagation();
                            openExternal(item.url);
                          }}
                        >
                          Open ↗
                        </button>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Status Bar */}
        <footer className="dtStatusBar">
          <span>
            {folderCount} folders · {fileCount} files
            {hasIndex ? " · has index page" : ""}
          </span>
          <span className="dtHint">
            Double-click folder to browse · Double-click file or click “Open ↗”
            to open live site
          </span>
        </footer>
      </div>
    </div>
  );
};
