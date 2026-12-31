// This ui file knows the changing the screen

const views = {
  save: document.getElementById("view-save"), // That's the save screen when user choose save screen this object will be active with HTML and Css makes the save screen visible
  history: document.getElementById("view-history"), // Same things in here HTML makes the active history screen when user choose this screen and Css makes thhe history screenn visible
  details: document.getElementById("view-details"), // and same things in here
};

const navButtons = document.querySelectorAll(".nav-btn"); // That navButtons store these screen buttons like save history and details

export function showView(name) {
  if (!views[name]) return; // if the screen name is not save history or details do nothing
  Object.values(views).forEach((view) => {
    // go through all three screens one by one and remove the active in css
    view.classList.remove("active");
  });

  views[name].classList.add("active"); // Adding only active I mean if the user in save screen it shows only save screen so it shows user's currently screen

  const navTarget = name === "details" ? "history" : name; // user chose which button it'll make the visible button

  navButtons.forEach((btn) => {
    // It updates the button's view If the user choose save button it makes the save button active if not it won't make active to Save button I mean what user touched button it'll be active
    btn.classList.toggle("active", btn.dataset.view === navTarget);
  });
}

// Right now I'm writing history list

const spotList = document.getElementById("spot-list");
let photoUrls = []; // that's the memory box actually it stores the photos in temporary cache

export function renderSpotList(spots, onSelect) {
  // These park recording coming from spots database in db file and onSelect runs the function when user choose a record

  photoUrls.forEach((url) => URL.revokeObjectURL(url)); // Disposes of the temporary photo addreses created in the previous drawing and frees up the memory used by the browser
  photoUrls = []; // start a new list it clears the old addresses list
  spotList.replaceChildren(); // it deletes the existing list items

  if (spots.length === 0) {
    // if there is no recording park data in database this condition runs
    const empty = document.createElement("li"); // it creates the new list with <li>
    empty.textContent = "No saved spots yet."; // it shows this message
    spotList.append(empty); // adds the message to the list
    return; // we finish the function in here because there is no record
  }

  spots.forEach((spot) => {
    // creates the seperate row in the list for each recording the park spots
    const item = document.createElement("li"); // it creates the new list like the empty list I mean we do the same thing
    const button = document.createElement("button"); // we create a button for clicking
    button.className = "spot-item";

    if (spot.photo) {
      // if the user added parking photo this condition runs
      const img = document.createElement("img"); // creates the <img> for the photo
      const url = URL.createObjectURL(spot.photo); // temporary address for the file
      photoUrls.push(url); // it stores the address for being cleared from memory when the list is refreshed
      img.src = url; // provides the temporarry address as the source for the photo element
      img.alt = "Parking photo";
      button.append(img); // adds the image into the button for making the clickable
    }

    const text = document.createElement("span"); // it creates the <span> for holding note and date together
    const title = document.createElement("strong"); // it shows the note with bold line
    title.textContent = spot.note || "No note"; // if there is a note it shows the note if not no note message returns
    const date = document.createElement("small");
    date.textContent = new Date(spot.savedAt).toLocaleString("en-GB"); // it makes the readable for reading the date like date/month/year

    text.append(title, date); // it adds the note and date inside the <span>
    button.append(text); // adds the note and date inside the button
    button.addEventListener("click", () => onSelect(spot.id)); // when the user clicked the parking recording button it sends the id to onSelect funnction
    item.append(button); // adds the button inside the list row
    spotList.append(item); // adds the lis row inside the <ul> list
  });
}

// Right now I'm writing details screen

const detailsContent = document.getElementById("details-content"); // finds the details-content id in HTML
let detailsPhotoUrl = null; // stores the temporary address created for the photo

function createText(tag, text) {
  // creates the HTML element and writes text into it
  const element = document.createElement(tag); // creates the HTML element of the specified type for example if the tag is p it creates a <p>

  element.textContent = text; // places the text inside the element as plain text and so it won't run like HTML code

  return element; // gives the element for using again
}

export function renderDetails(spot, onDelete) {
  // spot is the parking spot and onDelete deletes when the user pressed the button

  detailsContent.replaceChildren(); // removes the previous data's details

  if (detailsPhotoUrl) URL.revokeObjectURL(detailsPhotoUrl); // and this cleans of the previous URL in memory

  detailsPhotoUrl = null; // there's no photo so it's null

  if (spot.photo) {
    // if there's an photo in park spot this condition runs

    detailsPhotoUrl = URL.createObjectURL(spot.photo); // creates the temporary address to show the photo's file

    const img = document.createElement("img"); // creates the <img> label to show the image

    img.src = detailsPhotoUrl; // provides the photo's temporary address like image source

    img.alt = "Parking photo"; // text message for the photos

    img.className = "details-photo"; // for the CSS it specifies class

    detailsContent.append(img); // adds the photo to details screen
  }

  detailsContent.append(
    // adds the park note and recording time to details screen
    createText("p", `Note: ${spot.note || "No note"}`), // if there's a note it shows the note if not it shows the no note message

    createText("p", `Saved: ${new Date(spot.savedAt).toLocaleString("en-GB")}`) // it shows the recording time like day month year
  );

  if (spot.expiresAt) {
    // runs this condition when user chose saved park's finish time
    const end = new Date(spot.expiresAt).toLocaleString("en-GB"); // it converts the time like day month year
    detailsContent.append(createText("p", `Parking ends: ${end}`)); // adds the parking ends time to details screen
  }

  if (spot.lat != null && spot.lng != null) {
    // displays the locations section if both latitude and longitude ara available
    detailsContent.append(
      createText(
        "p",
        `Location: ${spot.lat.toFixed(5)}, ${spot.lng.toFixed(5)}`
      )
    ); // displays latitude and longitude with five decimal places

    const link = createText("a", "Open in maps"); // creates a link element labeled Open in maps

    link.href = `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lng}`; // directs the this address

    link.target = "_blank"; // Allows the link to open in a new tab

    link.rel = "noopener"; // blocks the control of the new tab's page

    detailsContent.append(link); // adds the map's link to details screen
  } else {
    detailsContent.append(createText("p", "Location was not available.")); // if there's no latitude and longitude this message runs
  }

  const deleteBtn = createText("button", "Delete spot"); // creates the button that name is Delete spot

  deleteBtn.className = "delete-btn"; // adding the button for the Css

  deleteBtn.addEventListener("click", () => onDelete(spot.id)); // sends the onDelete function for the park record that user wanted to delete when the user pressed the deleteBtn it'll send to onDelete function

  detailsContent.append(deleteBtn); // adds the delete button to details screen
}
