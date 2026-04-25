let currentSong = new Audio();
let songs;
let currFolder;

//Time Convert
function convertToMMSS(seconds) {
  const totalSeconds = Math.floor(seconds); // FIX for decimal seconds
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

//Takes songs from our directory manually without backend

async function getSongs(folder) {
  currFolder = folder;
  let a = await fetch(`http://127.0.0.1:3000/Songs/${folder}`);

  let response = await a.text();

  let div = document.createElement("div");
  div.innerHTML = response;

  let as = div.getElementsByTagName("a");
  songs = [];

  for (let i = 0; i < as.length; i++) {
    const element = as[i];
    if (element.href.endsWith(".mp3")) {
      songs.push(element.href.split(`5C${folder}%5C`)[1]);
    } //5CSongs%5C
  }

  //add them to the UI
  let songUL = document
    .querySelector(".songlist")
    .getElementsByTagName("ul")[0];

  songUL.innerHTML = "";

  for (const song of songs) {
    songUL.innerHTML =
      songUL.innerHTML +
      ` <li>
                <img class="invert" src="img/music.svg" alt="">
                <div class="info">
                  <div>
${song.replaceAll("%20", " ")}</div>
                  <div>Song Artist</div>
                </div>
                <div class="playnow">
                  <span>Play Now</span>
                  <img class="invert" src="img/play.svg" alt="">
                </div>

 </li>`;
  }

  //Attach Event Listener
  Array.from(
    document.querySelector(".songlist").getElementsByTagName("li"),
  ).forEach((e) => {
    e.addEventListener("click", (element) => {
      // console.log(e.querySelector(".info").firstElementChild.innerHTML)

      playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
    });
  });

  return songs;
}

const playMusic = (track, pause = false) => {
  currentSong.src = `/Songs/${currFolder}/` + track;

  if (!pause) {
    currentSong.play();
    play.src = "img/pause.svg";
  }

  document.querySelector(".songinfo").innerHTML = decodeURI(track);
  document.querySelector(".songtime").innerHTML = "00:00/00:00";
};

async function displayAlbums() {
  let a = await fetch(`http://127.0.0.1:3000/Songs/`);

  let response = await a.text();

  let div = document.createElement("div");
  div.innerHTML = response;

  let anchors = div.getElementsByTagName("a");

  ///remaining
}

async function main() {
  //get list of all songs
  await getSongs("ncs");
  // console.log(songs);

  playMusic(songs[0], true);

  //Attach event listner next and previous

  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "img/pause.svg";
    } else {
      currentSong.pause();
      play.src = "img/play.svg";
    }
  });

  //timeUpdate

  currentSong.addEventListener("timeupdate", () => {
    // console.log(currentSong.currentTime, currentSong.duration);

    document.querySelector(".songtime").innerHTML =
      `${convertToMMSS(currentSong.currentTime)} / ${convertToMMSS(currentSong.duration)}`;

    //seekbar
    document.querySelector(".circle").style.left =
      (currentSong.currentTime / currentSong.duration) * 100 + "%";
  });

  //Add event listener to seekbar
  document.querySelector(".seekbar").addEventListener("click", (e) => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";

    currentSong.currentTime = (currentSong.duration * percent) / 100;
  });

  //Add Hamburger Event Listener

  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  //Close the Left part

  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-100%";
  });

  //Prevous and Next Button

  document.querySelector("#previous").addEventListener("click", () => {
    currentSong.pause();
    // console.log("Previous");

    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);

    if (index - 1 >= 0) {
      playMusic(songs[index - 1]);
    }
  });

  document.querySelector("#next").addEventListener("click", () => {
    currentSong.pause();
    // console.log("Next");

    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);

    if (index + 1 < songs.length) {
      playMusic(songs[index + 1]);
    }
  });

  //Add volumn

  document
    .querySelector(".range")
    .getElementsByTagName("input")[0]
    .addEventListener("change", (e) => {
      // console.log("Setting volume to "+e.target.value + "/100");
      currentSong.volume = parseInt(e.target.value) / 100;
    });

  //Load the playlist whenever card is clicked
  Array.from(document.getElementsByClassName("card")).forEach((e) => {
    //console.log(e)
    e.addEventListener("click", async (item) => {
      songs = await getSongs(`${item.currentTarget.dataset.folder}`);
      //play first song of playlist
      playMusic(songs[0]);
    });
  });

  //Display All the albums on the page
  displayAlbums();

  //Add Event Listner to mute the track

  document.querySelector(".volume > img").addEventListener("click", (e) => {
    // console.log(e.target);

    if (e.target.src.includes("img/volumn.svg")) {
      e.target.src = e.target.src.replace("img/volumn.svg", "img/mute.svg");
      currentSong.muted = true;
      document.querySelector(".range").getElementsByTagName("input")[0].value =
        0;
    } else {
      e.target.src = e.target.src.replace("img/mute.svg", "img/volumn.svg");
      currentSong.muted = false;
      document.querySelector(".range").getElementsByTagName("input")[0].value =
        10;
    }
  });

  //Play the Song
  // var audio = new Audio(songs[1]);
  //audio.play();
}

main();
