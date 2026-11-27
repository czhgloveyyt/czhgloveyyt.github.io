const updateAnniversaryDay = (() => {
  // The five milestone dates are derived from the elapsed days in the reference.
  const milestones = [
    ["和彤彤", "2024-08-27"],
    ["第一次亲亲", "2025-01-31"],
    ["第一次约会", "2025-01-18"],
    ["第一次抱抱", "2024-12-28"],
    ["第一次拉手手", "2024-11-18"],
    ["第一次比心", "2024-09-14"]
  ];
  const elapsedDay = 86_400_000;
  const starts = milestones.map(([, date]) => Date.parse(date));
  const weekday = new Intl.DateTimeFormat("zh-CN", { weekday: "long", timeZone: "UTC" });
  const calendar = document.querySelector("#calendar-dialog");
  const card = calendar.querySelector("#anniversary-detail");
  const name = card.querySelector(".anniversary-name");
  const count = card.querySelector("strong");
  const time = card.querySelector("time");
  const tabList = calendar.querySelector(".anniversary-tabs");
  let selected = 0;
  let today;

  const tabs = milestones.map(([label], index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "anniversary-tab";
    tab.id = "anniversary-tab-" + index;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", card.id);
    const title = document.createElement("span");
    title.className = "anniversary-tab-name";
    title.textContent = label;
    const amount = document.createElement("strong");
    const unit = document.createElement("span");
    unit.className = "anniversary-unit";
    unit.textContent = "天";
    tab.append(title, amount, unit);
    tab.addEventListener("click", () => select(index));
    tabList.append(tab);
    return { tab, amount };
  });

  function daysSince(index) {
    return Math.max(0, (today - starts[index]) / elapsedDay);
  }

  function select(index) {
    selected = index;
    const [label, date] = milestones[index];
    const start = new Date(starts[index]);
    name.textContent = label + "已经";
    count.textContent = daysSince(index);
    time.dateTime = date;
    time.textContent = "起始日 " + start.getUTCFullYear() + "年" + (start.getUTCMonth() + 1) + "月" + start.getUTCDate() + "日 " + weekday.format(start);
    card.setAttribute("aria-labelledby", tabs[index].tab.id);

    tabs.forEach(({ tab }, tabIndex) => {
      tab.setAttribute("aria-selected", String(tabIndex === index));
      tab.tabIndex = tabIndex === index ? 0 : -1;
    });
  }

  tabList.addEventListener("keydown", event => {
    let index = selected;
    if (event.key === "ArrowUp") index = (selected + tabs.length - 1) % tabs.length;
    else if (event.key === "ArrowDown") index = (selected + 1) % tabs.length;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = tabs.length - 1;
    else return;
    event.preventDefault();
    select(index);
    tabs[index].tab.focus();
  });

  return day => {
    today = day;
    tabs.forEach(({ amount }, index) => { amount.textContent = daysSince(index); });
    select(selected);
  };
})();
