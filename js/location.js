// This location.js gets the current position of the phone

export function getPosition() {
  // if the location is successfully retrieved it provides latitude longitude an accuracy information
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      // if the browser doesn't supported it'll return a error message
      reject(new Error("Geolocation is not supported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      // it asks the device for the position once
      (position) => {
        // if there is no denied runs on success and runs resolve
        resolve({
          lat: position.coords.latitude, // lat is north-south coordinate
          lng: position.coords.longitude, // lng is east-west coordinate
          accuracy: position.coords.accuracy, // gives the estimated margin of error for the location measurement in meters
        });
      },
      (error) => reject(error), // if there is a denied, unvailable or too slow so runs reject
      {
        enableHighAccuracy: true, // it attemps to obtain a more preccise location so this may involve the use of gps
        timeout: 10000,
        maximumAge: 0, // doesn't use the previously cached location
      }
    );
  });
}
