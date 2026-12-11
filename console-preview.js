const tabList = document.querySelector(".preview-tabs");
const tabs = Array.from(tabList.querySelectorAll("[role=tab]"));
const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));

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
