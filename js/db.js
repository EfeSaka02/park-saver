// This db.js file saves reads and deletes parking spots using IndexedDb

// I'm writing the comments because I think it makes more clear and logical. I'm starting to explain with memory boxes, gates and conditions.

// First is memory boxes: It's memory boxes we define the database status like name version we have to define first of all because gates and conditions based on these definitions

const DB_NAME = "park-saver-db"; // name's the database
const DB_VERSION = 1; // we raise this number if the structure changes
const STORE = "spots"; // name of the table

let dbPromise = null; // keeps the open connection I used let because can change later

// Second is gates: we're writing funnctions in here for example this openDb function makes the process of openinng database
function openDB() {
  if (dbPromise) return dbPromise; // if it already opened reuse it

  dbPromise = new Promise((resolve, reject) => {
    // a promise is a result that will arrive later like resolve = success reject = failure
    const request = indexedDB.open(DB_NAME, DB_VERSION); // it asks the browser to open it so it request to open it

    request.onupgradeneeded = () => {
      const db = request.result; // the database object
      if (!db.objectStoreNames.contains(STORE)) {
        // if the table does not exist yet
        db.createObjectStore(STORE, {
          keyPath: "id", // every record is identified by id
          autoIncrement: true, // the database gives ids like 1,2,3
        });
      }
    };

    request.onsuccess = () => resolve(request.result); // if its success this means opened so return the database
    request.onerror = () => reject(request.error); // if we got an error it means not opened so reject return the error
  });

  return dbPromise; // gives the dbPromise to the caller which code line called so it gives the dbPromise to caller
}

// It's helper function it runs one operationn inside a transaction
function run(mode, action) {
  // mode is only reading or only read and writing and action what to do with the table I mean it's action
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        // first open and then work
        const tx = db.transaction(STORE, mode); // start a transaction on the table
        const request = action(tx.objectStore(STORE)); // do the operation on the table
        tx.oncomplete = () => resolve(request.result); // if it finished return the result
        tx.onerror = () => reject(tx.error); // if we got an error it means somethig wnet wrong so returns error
        tx.onabort = () => reject(tx.error); // transaction was cancelled
      })
  );
}

export function addSpot(spot) {
  // It saves the new park spot and return the id value of the new record
  return run("readwrite", (store) => store.add(spot));
}

export function getAllSpots() {
  // It returns all spots but newest first like in order
  return run("readonly", (store) => store.getAll()) // and it returns all spots with readonly it opens the readonly transactions and takes the all spot's records
    .then((spots) => spots.sort((a, b) => b.savedAt - a.savedAt));
}

export function getSpot(id) {
  // it returns one id that gave by user so this function makes that with readonly transactions and takes the id that  matched
  return run("readonly", (store) => store.get(id));
}

export function deleteSpot(id) {
  // it deletes the id that gave by user it makes that with readwrite because this function deletes the id so we can't use readonly in here because it can't take an action only reads but readwrite takes actions I mean it can deleting the data changes inn database it can delete the id
  return run("readwrite", (store) => store.delete(id));
}
