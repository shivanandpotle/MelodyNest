// A global variable for the currently playing song
let currentSong = new Audio();
// A global array to hold the list of songs for the current folder
let songs;
// A global variable for the current folder being played
let currFolder;

/**
 * Converts seconds to a "minutes:seconds" format.
 * @param {number} seconds - The total seconds to convert.
 * @returns {string} The formatted time string (e.g., "03:21").
 */
function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(remainingSeconds).padStart(2, "0");

  return `${formattedMinutes}:${formattedSeconds}`;
}

/**
 * Fetches songs from a specified folder and updates the playlist in the UI.
 * @param {string} folder - The path to the folder containing the songs.
 * @returns {Promise<string[]>} A promise that resolves to an array of song filenames.
 */
async function getSongs(folder) {
  currFolder = folder;
  let a = await fetch(`/${folder}/`);
  let response = await a.text();

  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  songs = [];
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      // *** FIX: Decode the song name before pushing it to the array ***
      // This ensures the array holds clean, readable names.
      songs.push(decodeURIComponent(element.href.split(`/${folder}/`)[1]));
    }
  }

  // Update the playlist in the UI
  let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
  songUL.innerHTML = "";
  for (const song of songs) {
    // Now we don't need to decode here as the 'song' variable is already clean
    songUL.innerHTML += `<li>
            <img class="invert" src="images/music.svg" alt="">
            <div class="info">
                <div>${song}</div>
                <div>Harry</div>
            </div>
            <div class="playNow">
                <span>Play Now</span>
                <img class="invert" src="images/play.svg" alt="Play Now">
            </div>
        </li>`;
  }

  // Attach an event listener to each song in the updated list
  Array.from(
    document.querySelector(".songList").getElementsByTagName("li")
  ).forEach((e) => {
    e.addEventListener("click", () => {
      playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
    });
  });

  return songs;
}

/**
 * Plays a selected music track.
 * @param {string} track - The filename of the song to play.
 * @param {boolean} [pause=false] - If true, loads the song but doesn't play it immediately.
 */
const playMusic = (track, pause = false) => {
  // The browser will automatically handle encoding the track name for the URL
  currentSong.src = `/${currFolder}/` + track;
  if (!pause) {
    currentSong.play();
    play.src = "images/pause.svg";
  }
  document.querySelector(".songinfo").innerHTML = track; // track is already decoded
  document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
};

async function main() {
  // Get references to the player control buttons
  const play = document.getElementById("play");
  const previous = document.getElementById("previous");
  const next = document.getElementById("next");

  // Load the songs from the initial folder
  await getSongs("songs/MarathiTadka");
  playMusic(songs[0], true);

  // Attach event listener to the main play/pause button
  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "images/pause.svg";
    } else {
      currentSong.pause();
      play.src = "images/play.svg";
    }
  });

  // Listen for the 'timeupdate' event to update the seekbar and time display
  currentSong.addEventListener("timeupdate", () => {
    if (currentSong.duration) {
      document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(
        currentSong.currentTime
      )} / ${secondsToMinutesSeconds(currentSong.duration)}`;
      document.querySelector(".circle").style.left =
        (currentSong.currentTime / currentSong.duration) * 100 + "%";
    }
  });

  // Add an event listener to the seekbar for seeking
  document.querySelector(".seekbar").addEventListener("click", (e) => {
    if (currentSong.duration) {
      let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
      document.querySelector(".circle").style.left = percent + "%";
      currentSong.currentTime = (currentSong.duration * percent) / 100;
    }
  });

  // Add event listener for the hamburger menu
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  // Add event listener for the close button
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%";
  });
  
  // Previous button event listener
  previous.addEventListener("click", () => {
    // *** FIX: Get the track name and decode it for comparison ***
    let currentTrack = decodeURIComponent(currentSong.src.substring(currentSong.src.lastIndexOf("/") + 1));
    let index = songs.indexOf(currentTrack);

    if (index !== -1) { // Check if the song was found
      let newIndex = (index - 1 + songs.length) % songs.length;
      playMusic(songs[newIndex]);
    }
  });

  // Next button event listener
  next.addEventListener("click", () => {
    let currentTrack = decodeURIComponent(currentSong.src.substring(currentSong.src.lastIndexOf("/") + 1));
    let index = songs.indexOf(currentTrack);

    if (index !== -1) { // Check if the song was found
      let newIndex = (index + 1) % songs.length;
      playMusic(songs[newIndex]);
    }
  });

  // Event listener for when a song ends to play the next one
  currentSong.addEventListener("ended", () => {
    next.click(); // Simply trigger the 'next' button's logic
  });

  // Load the playlist whenever an album card is clicked
  Array.from(document.getElementsByClassName("card")).forEach((e) => {
    e.addEventListener("click", async (item) => {
      let folder = item.currentTarget.dataset.folder;
      await getSongs(`songs/${folder}`);
      if (songs && songs.length > 0) {
        playMusic(songs[0]);
      }
    });
  });
}

main();