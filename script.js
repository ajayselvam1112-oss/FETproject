
const form = document.getElementById("itemForm");
const listBox = document.getElementById("itemList");
const emptyMsg = document.getElementById("emptyMsg");
const searchBox = document.getElementById("search");
const filterBox = document.getElementById("filter");


let items = [];
try {
  items = JSON.parse(localStorage.getItem("lostFoundItems")) || [];
} catch (e) {
  items = [];
}

function saveItems() {
  try {
    localStorage.setItem("lostFoundItems", JSON.stringify(items));
  } catch (e) {
    
  }
}

// Set today's date as the default in the date box
document.getElementById("date").value = new Date().toISOString().slice(0, 10);
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const newItem = {
    id: Date.now(), 
    type: form.elements["type"].value, // "lost" or "found"
    name: document.getElementById("name").value.trim(),
    category: document.getElementById("category").value,
    place: document.getElementById("place").value,
    date: document.getElementById("date").value,
    desc: document.getElementById("desc").value.trim(),
    contact: document.getElementById("contact").value.trim(),
    returned: false
  };

  items.unshift(newItem); // put the newest item at the top
  saveItems();
  form.reset();
  document.getElementById("date").value = new Date().toISOString().slice(0, 10);
  showItems();
});

// ---------- 4. Show items on the page ----------
function showItems() {
  const text = searchBox.value.toLowerCase();
  const filter = filterBox.value;

  // keep only the items that match the search and the filter
  const visible = items.filter(function (item) {
    const matchesText = (item.name + " " + item.place + " " + item.desc + " " + item.category)
      .toLowerCase()
      .includes(text);

    let matchesFilter = true;
    if (filter === "returned") matchesFilter = item.returned;
    else if (filter !== "all") matchesFilter = item.type === filter && !item.returned;

    return matchesText && matchesFilter;
  });

  listBox.innerHTML = ""; // clear the old list

  visible.forEach(function (item) {
    const card = document.createElement("div");
    card.className = "card " + (item.returned ? "returned" : item.type);

    const label = item.returned ? "Returned" : item.type === "lost" ? "Lost" : "Found";

    // textContent is used for user text so nobody can inject HTML
    const title = document.createElement("h3");
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = label;
    title.appendChild(badge);
    title.appendChild(document.createTextNode(item.name));

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = item.category + " | " + item.place + " | " + item.date;

    const desc = document.createElement("p");
    desc.textContent = item.desc || "No extra details given.";

    const contact = document.createElement("p");
    contact.className = "contact";
    contact.textContent = "Contact: " + item.contact;

    const actions = document.createElement("div");
    actions.className = "actions";

    const doneBtn = document.createElement("button");
    doneBtn.className = "btn-small";
    doneBtn.textContent = item.returned ? "Mark as not returned" : "Mark as returned";
    doneBtn.addEventListener("click", function () {
      item.returned = !item.returned;
      saveItems();
      showItems();
    });

    const delBtn = document.createElement("button");
    delBtn.className = "btn-small btn-delete";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", function () {
      if (confirm("Delete this post?")) {
        items = items.filter(function (i) { return i.id !== item.id; });
        saveItems();
        showItems();
      }
    });

    actions.appendChild(doneBtn);
    actions.appendChild(delBtn);

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(desc);
    card.appendChild(contact);
    card.appendChild(actions);
    listBox.appendChild(card);
  });

  emptyMsg.hidden = visible.length > 0;
  updateCounts();
}
function updateCounts() {
  document.getElementById("countLost").textContent =
    items.filter(function (i) { return i.type === "lost" && !i.returned; }).length;
  document.getElementById("countFound").textContent =
    items.filter(function (i) { return i.type === "found" && !i.returned; }).length;
  document.getElementById("countReturned").textContent =
    items.filter(function (i) { return i.returned; }).length;
}


searchBox.addEventListener("input", showItems);
filterBox.addEventListener("change", showItems);

showItems(); // show everything when the page first opens