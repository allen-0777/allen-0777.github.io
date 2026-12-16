/* 看過狀態只存在這台瀏覽器。鍵名跟 lessons.js 開頭的說明一致。 */
(function () {
  var DATA = window.WOWSCLY_LEARN;
  var STORAGE_KEY = "wowscly-learn-seen";
  var app = document.getElementById("learn-app");
  if (!app || !DATA || !DATA.categories) return;

  var seen = loadSeen();
  var ICONS = {
    starter: '<path d="M12 21V11"/><path d="M12 13c-2.2-2.4-5.5-2.6-6.5-6 2.8.2 4.8 2 6.5 6Z"/><path d="M12 13c2.2-2.4 5.5-2.6 6.5-6-2.8.2-4.8 2-6.5 6Z"/>',
    editing: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v14M16 5v14M3.5 9h4.5M3.5 12.5h4.5M3.5 16h4.5M16 9h4.5M16 12.5h4.5M16 16h4.5"/>',
    automation: '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="12" cy="17.5" r="2.2"/><path d="M8.2 7h7.6M7.4 8.8 10.6 15.6M16.6 8.8 13.4 15.6"/>',
    social: '<path d="M5 6.5h14v8.5H9l-4 3.2V6.5Z"/>',
    security: '<path d="M12 3.5 19 6.2v5.6c0 4.2-2.8 6.6-7 8.2-4.2-1.6-7-4-7-8.2V6.2L12 3.5Z"/>',
    downloads: '<path d="M12 4v10"/><path d="m8 10 4 4 4-4"/><path d="M5 19.5h14"/>'
  };

  window.addEventListener("hashchange", function () { render(); });
  window.addEventListener("storage", function (event) {
    if (event.key !== STORAGE_KEY) return;
    seen = loadSeen();
    syncSeenButtons();
    paintProgress();
  });

  render();

  function loadSeen() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter(function (id) { return typeof id === "string"; }));
    } catch (error) {
      return new Set();
    }
  }

  function saveSeen() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(seen)));
    } catch (error) {
      /* 隱私模式寫不進去時，這次瀏覽仍可切換，只是重新整理會忘掉。 */
    }
  }

  function currentCategory() {
    var id = (location.hash || "").replace(/^#/, "");
    for (var i = 0; i < DATA.categories.length; i += 1) {
      if (DATA.categories[i].id === id) return DATA.categories[i];
    }
    return DATA.categories[0];
  }

  function itemsOf(category) {
    var list = [];
    category.groups.forEach(function (group) {
      group.items.forEach(function (item) { list.push(item); });
    });
    return list;
  }

  function seenIn(category) {
    return itemsOf(category).filter(function (item) { return seen.has(item.id); }).length;
  }

  function safeUrl(url) {
    if (!url || typeof url !== "string") return "";
    var trimmed = url.trim();
    if (trimmed.charAt(0) === "/" && trimmed.charAt(1) !== "/") return trimmed;
    if (/^https:\/\//i.test(trimmed)) return trimmed;
    return "";
  }

  function render() {
    var category = currentCategory();
    document.title = category.name + " · 學習中心 | WOWSCLY";
    app.replaceChildren(sidebar(category), main(category));
    paintProgress();
    revealActiveChip();
  }

  function revealActiveChip() {
    var chip = app.querySelector(".chip[aria-current='page']");
    var scroller = chip && chip.closest(".chips");
    if (!chip || !scroller) return;
    var target = chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2;
    scroller.scrollLeft = Math.max(0, target);
  }

  function sidebar(category) {
    var nav = el("nav", { class: "sidebar", "aria-labelledby": "learn-cats" });
    var card = el("div", { class: "side-card" });
    card.appendChild(el("p", { class: "side-label", id: "learn-cats", text: "分類" }));
    var list = el("ul", { class: "side-list" });
    DATA.categories.forEach(function (item) {
      list.appendChild(el("li", null, [categoryLink(item, "cat-link", item.id === category.id)]));
    });
    card.appendChild(list);
    nav.appendChild(card);
    return nav;
  }

  function main(category) {
    var wrap = el("div", { class: "main" });
    var chipNav = el("nav", { "aria-label": "分類標籤" });
    var chips = el("ul", { class: "chips" });
    DATA.categories.forEach(function (item) {
      chips.appendChild(el("li", null, [categoryLink(item, "chip", item.id === category.id)]));
    });
    chipNav.appendChild(chips);
    wrap.appendChild(chipNav);

    var title = el("h1", { class: "category-title", text: category.name });
    title.tabIndex = -1;
    wrap.appendChild(title);

    var introRow = el("div", { class: "intro-row" });
    introRow.appendChild(el("p", { class: "intro", text: category.intro }));
    if (category.layout !== "steps") introRow.appendChild(progressNode());
    wrap.appendChild(introRow);

    if (!category.groups.length) {
      wrap.appendChild(el("p", { class: "intro", text: "這個分類還沒有課程。" }));
    } else if (category.layout === "steps") wrap.appendChild(stepsPanel(category));
    else wrap.appendChild(groupsPanel(category));
    return wrap;
  }

  function categoryLink(item, className, active) {
    var link = el("a", {
      class: className,
      href: "#" + item.id
    });
    if (active) link.setAttribute("aria-current", "page");
    if (className === "cat-link") {
      link.appendChild(iconSvg(item.id));
      link.appendChild(el("span", { class: "cat-name", text: item.name }));
      link.appendChild(el("span", { class: "cat-count", text: String(itemsOf(item).length) }));
    } else {
      link.textContent = item.name;
    }
    return link;
  }

  function stepsPanel(category) {
    var panel = el("section", { class: "panel", "aria-label": category.groups[0].title });
    var head = el("div", { class: "panel-head" });
    head.appendChild(el("h2", { text: category.groups[0].title }));
    head.appendChild(progressNode());
    panel.appendChild(head);
    var step = 1;
    category.groups.forEach(function (group) {
      group.items.forEach(function (item) {
        panel.appendChild(row(item, stepLabel(step)));
        step += 1;
      });
    });
    return panel;
  }

  function groupsPanel(category) {
    var panel = el("div", { class: "panel" });
    category.groups.forEach(function (group) {
      var section = el("section", { class: "group" });
      var heading = el("h2", { class: "group-title" });
      heading.appendChild(document.createTextNode(group.title));
      heading.appendChild(el("span", { class: "group-count", text: "（" + group.items.length + "）" }));
      section.appendChild(heading);
      group.items.forEach(function (item) {
        section.appendChild(row(item, null));
      });
      panel.appendChild(section);
    });
    return panel;
  }

  function row(item, stepText) {
    var article = el("article", { class: "row" });
    article.appendChild(stepText ? el("span", { class: "step-no", text: stepText }) : badge(item));
    var body = el("div", { class: "row-body" });
    var title = el("h3", { class: "item-title" });
    var href = safeUrl(item.url);
    if (href) {
      var link = el("a", { class: "item-link", href: href, text: item.title });
      if (/^https:\/\//i.test(href)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      title.appendChild(link);
    } else {
      title.appendChild(el("span", { text: item.title }));
      title.appendChild(el("span", { class: "tag tag-soon", text: "準備中" }));
    }
    if (item.isNew) title.appendChild(el("span", { class: "tag tag-new", text: "NEW" }));
    body.appendChild(title);
    body.appendChild(el("p", { class: "summary", text: item.summary }));
    article.appendChild(body);
    article.appendChild(seenButton(item));
    return article;
  }

  function badge(item) {
    var video = item.type === "video";
    return el("span", { class: video ? "badge video" : "badge", text: video ? "影片" : "文章" });
  }

  function seenButton(item) {
    var button = el("button", { class: "seen", type: "button" });
    button.dataset.id = item.id;
    button.dataset.title = item.title;
    paintSeenButton(button, seen.has(item.id));
    button.addEventListener("click", function () {
      if (seen.has(item.id)) seen.delete(item.id);
      else seen.add(item.id);
      saveSeen();
      paintSeenButton(button, seen.has(item.id));
      paintProgress();
    });
    return button;
  }

  function paintSeenButton(button, on) {
    var label = on ? "看過" : "未看";
    button.classList.toggle("is-seen", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
    button.setAttribute("aria-label", (on ? "標成未看：" : "標成看過：") + (button.dataset.title || ""));
    button.replaceChildren();
    if (on) {
      button.appendChild(el("span", { class: "mark", "aria-hidden": "true", text: "✓" }));
    }
    button.appendChild(document.createTextNode(label));
  }

  function syncSeenButtons() {
    app.querySelectorAll(".seen").forEach(function (button) {
      paintSeenButton(button, seen.has(button.dataset.id));
    });
  }

  function progressNode() {
    return el("p", { class: "progress", "data-progress": "1" });
  }

  function paintProgress() {
    var category = currentCategory();
    var total = itemsOf(category).length;
    var done = seenIn(category);
    app.querySelectorAll("[data-progress]").forEach(function (node) {
      node.replaceChildren();
      if (category.layout === "steps") {
        node.appendChild(document.createTextNode("照順序看最順 · 已看 "));
      } else {
        node.appendChild(document.createTextNode("共 " + total + " 則 · 已看 "));
      }
      node.appendChild(el("strong", { class: "count", text: done + "/" + total }));
      node.appendChild(document.createTextNode(" · 有連結的點標題打開"));
    });
  }

  function stepLabel(n) {
    return "STEP " + n;
  }

  function iconSvg(id) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "cat-icon");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.innerHTML = ICONS[id] || '<circle cx="12" cy="12" r="7"/>';
    return svg;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (key === "class") node.className = attrs[key];
        else if (key === "text") node.textContent = attrs[key];
        else if (attrs[key] != null) node.setAttribute(key, attrs[key]);
      });
    }
    (children || []).forEach(function (child) {
      if (child) node.appendChild(child);
    });
    return node;
  }
})();
