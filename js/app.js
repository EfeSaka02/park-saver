// This app.js file entry point of the app: Connects user actions clicks to functions

import { showView, renderSpotList, renderDetails } from "./ui.js"; // We imported Showview function from ui.js file to show the screen with ui.js And rednerSpotList for rendering the list and renderDetails for the screen rendering
import { getPosition } from "./location.js"; // it gets the coordinates from getPosition function in location file so I imported
import { addSpot, getAllSpots, getSpot, deleteSpot } from "./db.js"; // it saves a record in the database and it saves with addSpot function so I imported db file. getAllSpots reads the records and these spots for the database

// I'm writing navigation to controls the screens

async function openHistory() {
  // this function opens the history screen and loads the saved list I mean parking spots
  showView("history"); // shows the history screen
  const spots = await getAllSpots(); // brings the all history records of park spots so when the coming to all spots this await uses
  renderSpotList(spots, openDetails); // orders the all parking spots list on the screen and when the user chose a spot spot's id sends to openDetails function
}

async function openDetails(id) {
  // Opens the detail screen for the parking record with the given Id
  const spot = await getSpot(id); // and brings the this id that chosen by user so await uses for that
  if (!spot) return; // if there is no spot function finish
  renderDetails(spot, removeSpot); // shows the spots details in the details screen
  showView("details"); // shows the detail screen
}

async function removeSpot(id) {
  // deletes the spot's id that choses by the user and asks the user to connfirm to delete the spot if the user pressed the cancel button it'll return false if not function will be finishing

  if (!confirm("Delete this parking spot?")) return; // that's the confirm message to delete the spot

  await deleteSpot(id); // deletes the park spots from the database and waits until the completed the process so we used await

  await openHistory(); // opens again when completed the deleting process
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  // finds all menu buttons in the HTML that have class nav-btn
  btn.addEventListener("click", () => {
    // adds the pressable each button
    if (btn.dataset.view === "history")
      openHistory(); // if the pressed button is history button it'll open history screen and all parking spots load to the history screen
    else showView(btn.dataset.view); // if not history that pressed button so it directly displays the screen specified in the button's data-view value
  });
});

document.getElementById("back-btn").addEventListener("click", openHistory); // in the HTML user pressed the back button it shows the history screen

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    // this function runs only when the user clicked the button
    const view = btn.dataset.view; // it gets the data-view of the button that clicked by the user
    showView(View); // opens the screen that chose by user
    if (view === "history") {
      // for the history screen if the user opened the history screen this condition runs
      const spots = await getAllSpots(); // brings the all records of the parking spots from database in db file
      renderSpotList(spots, (id) => console.log("selected:", id)); // opens the recording that user clicked so it matches the id and returns console.log message selected:
    }
  });
});

// It finds the back button on the details screen

document.getElementById("back-btn").addEventListener("click", () => {
  // when the user clicked the button goes back to the history screen
  showView("history");
});

// It saves the parking spot
const parkBtn = document.getElementById("park-btn"); // the main button
const statusText = document.getElementById("status"); // message area
const noteInput = document.getElementById("note"); // note field
const photoInput = document.getElementById("photo"); // photo field
const timerSelect = document.getElementById("timer"); // parking time list

parkBtn.addEventListener("click", async () => {
  // when user clicked the park button this function will be run
  parkBtn.disabled = true; // it blocks to press the park button while in the process
  statusText.textContent = "Getting your location..."; // it shows the message while the application is taking the location
  let position = null; // in initially the position is null because it didn't take the location yet

  try {
    // we use try catch for the errors if there is an error the application shows the error and it doesn't collapse
    position = await getPosition(); // it waits until the location coordinates has been taken
  } catch (error) {
    // if we can't take the location and there is an error about it this catch runs and shows the error

    console.warn("Location failed:", error.message);
  }

  const minutes = Number(timerSelect.value);

  const now = Date.now();

  try {
    // we used again try catch block again for the trying to add a record to the database if there is an error while adding new records to database catch block will be running
    await addSpot({
      // it creates the parking spot's informations and it waits until the adding proccess is finished
      lat: position?.lat ?? null, // if there is no position in lat I mean there is no record in lat so it returns null or undefined if there is a record in lat and location has been taken so it saves the latitude's value
      lng: position?.lng ?? null, // the same things in here if there is a longitude value it saves the longitude's value but if there is no records it returns null
      accuracy: position?.accuracy ?? null,
      note: noteInput.value.trim(), // it deletes the initial's and end's spaces of the note
      photo: photoInput.files[0] ?? null, // if the user didn't choose a photo it returns null but if the user chose the photo so it saves the photo
      savedAt: now, // and it means save of the parking spot time
      expiresAt: minutes ? now + minutes * 60 * 1000 : null, // it calculates the end time if the user has been selected the duration if not it returns null
    });

    statusText.textContent = position
      ? "Parking spot saved" // if it found the location it shows the this message
      : "Saved without location."; // if it couln't find the location this message will be return

    noteInput.value = ""; // it clears the not spaces

    photoInput.value = ""; // after the record it removes the photos from the form

    timerSelect.value = ""; // it resets process selection after recording
  } catch (error) {
    // if there is an database problem this catch block will be running
    status.textContent = "Could not save. Please try again."; // and it shows this message

    console.error(error); // also it writes the Console section of the developer tools
  }

  parkBtn.disabled = false; // after the all the process has been done this button will be active again
});

// Offline support

if ("serviceWorker" in navigator) {
  // checks the navigator supports the service worker feature or not support
  navigator.serviceWorker
    .register("./sw.js") // saves the service worker file and request to run from navigator
    .catch((error) => console.error("SW failed:", error)); // if there's an error write the console in navigator
}

const offlineBanner = document.getElementById("offline-banner"); // finds the offline banner id in HTML that's the offline message

function updateOnlineStatus() {
  // displays or hides the warning message based on the status of the internet connection
  offlineBanner.hidden = navigator.onLine; // if navigator.online this means device is online and error message dissappear
}

window.addEventListener("online", updateOnlineStatus); // updates the status when the connection is back
window.addEventListener("offline", updateOnlineStatus); // same thing this time for offline mode
updateOnlineStatus(); // checks the connection status when the page opens once
