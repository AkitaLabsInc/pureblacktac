const themeStorageKey = "pureblacktac-site-theme";
const site = document.documentElement;

try {
  if (localStorage.getItem(themeStorageKey) === "light") {
    site.dataset.theme = "light";
  }
} catch {
  // The default theme is available when browser storage is blocked.
}

document.addEventListener("DOMContentLoaded", () => {
  const tabList = document.querySelector(".preview-tabs");
  const tabs = Array.from(tabList.querySelectorAll("[role=tab]"));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));

  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = themeToggle.querySelector(".theme-label");
  const themeSymbol = themeToggle.querySelector(".theme-symbol");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const darkThemeColor = themeColor.content;
  const screenshots = panels.map(panel => {
    const image = panel.querySelector("img");
    return {
      image,
      fullSize: panel.querySelector('figcaption a[target="_blank"]'),
      light: image.dataset.lightSrc,
      dark: image.getAttribute("src"),
    };
  });

  function setSiteTheme(theme) {
    site.dataset.theme = theme;
    themeColor.content = theme === "light" ? themeColor.dataset.lightColor : darkThemeColor;
    const nextTheme = theme === "dark" ? "light" : "dark";
    themeSymbol.textContent = theme === "dark" ? "☀︎" : "☾";
    themeLabel.textContent = nextTheme === "light" ? "Light mode" : "Dark mode";
    themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);

    screenshots.forEach(({ image, fullSize, light, dark }) => {
      const source = theme === "dark" ? dark : light;
      if (image.getAttribute("src") !== source) {
        image.src = source;
        fullSize.href = source;
      }
    });
  }

  themeToggle.addEventListener("click", () => {
    const theme = site.dataset.theme === "dark" ? "light" : "dark";
    setSiteTheme(theme);
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch {
      // Keep the selected theme for this visit if it cannot be saved.
    }
  });

  setSiteTheme(site.dataset.theme || "dark");
  themeToggle.hidden = false;

  function selectTab(index) {
    tabs.forEach((tab, current) => {
      const selected = current === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[current].hidden = !selected;
    });
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;
    tab.addEventListener("click", () => selectTab(index));
    tab.addEventListener("keydown", event => {
      const destinations = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const target = destinations[event.key];
      selectTab(target);
      tabs[target].focus();
    });
  });

  selectTab(0);
  tabList.hidden = false;
});
