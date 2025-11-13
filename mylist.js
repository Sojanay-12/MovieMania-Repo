const img_url = "https://image.tmdb.org/t/p/w300";

// Display movies from "recentlyViewed" (or My List)
function displayMyList() {
  const myList = JSON.parse(localStorage.getItem("recentlyViewed")) || [];
  const container = document.getElementById("mylistContainer");
  if (!container) return;

  container.innerHTML = "";

  if (myList.length === 0) {
    container.innerHTML = "<p style='color:white; margin-left:20px;'>Your list is empty.</p>";
    return;
  }

  const row = document.createElement("div");
  row.className = "row";

  const row_posters = document.createElement("div");
  row_posters.className = "row__posters";

  row.appendChild(row_posters);
  container.appendChild(row);

  myList.forEach((movie, index) => {
    const movieContainer = document.createElement("div");
    movieContainer.style.cssText = "position: relative; display: inline-block; margin: 10px;";

    const poster = document.createElement("img");
    poster.className = "row__posterLarge";
    poster.src = img_url + (movie.poster_path || movie.backdrop_path);
    poster.alt = movie.name || movie.title || "Movie";
    poster.style.display = "block";
    poster.addEventListener("click", () => openMovieDetailPage(movie));

    const deleteButton = document.createElement("button");
    deleteButton.innerText = "Delete";
    deleteButton.style.cssText = `
      position: absolute;
      top: 5px;
      right: 5px;
      background-color: rgba(255,0,0,0.8);
      color: white;
      border: none;
      cursor: pointer;
      padding: 2px 5px;
      font-size: 12px;
    `;
    deleteButton.addEventListener("click", () => {
      myList.splice(index, 1);
      localStorage.setItem("recentlyViewed", JSON.stringify(myList));
      displayMyList();
    });

    movieContainer.appendChild(poster);
    movieContainer.appendChild(deleteButton);
    row_posters.appendChild(movieContainer);
  });
}

// Open Movie Details Page
function openMovieDetailPage(movie) {
  const base_url = "https://api.themoviedb.org/3";
  const api = "api_key=4cf786f1296045a1b3832e0027e7208d";
  const banner_url = "https://image.tmdb.org/t/p/original";
  const img_url = "https://image.tmdb.org/t/p/w300";

  const movieDetailPage = window.open("", "_blank");
  fetch(`${base_url}/movie/${movie.id}/videos?${api}`)
    .then(res => res.json())
    .then(data => {
      const trailer = data.results.find(video => video.type === "Trailer" && video.site === "YouTube");
      const trailerUrl = trailer ? `https://www.youtube.com/embed/${trailer.key}` : null;

      movieDetailPage.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${movie.name || movie.title}</title>
          <style>
            body { font-family: Arial, sans-serif; background-color: #000; color: #fff; text-align: center; margin:0; padding:0;}
            .movie-banner { width:100%; height:50vh; background-size:cover; background-position:center;}
            .movie-content { padding:20px;}
            .movie-poster { width:300px; margin:20px auto;}
            .movie-overview { max-width:800px; margin:0 auto; line-height:1.6;}
            .trailer { margin-top:20px;}
            iframe { width:100%; max-width:800px; height:450px; border:none;}
          </style>
        </head>
        <body>
          <div class="movie-banner" style="background-image:url('${banner_url}${movie.backdrop_path || movie.poster_path}')"></div>
          <div class="movie-content">
            <h1>${movie.name || movie.title}</h1>
            <img class="movie-poster" src="${img_url}${movie.poster_path}" alt="${movie.title}" />
            <p class="movie-overview">${movie.overview}</p>
            ${trailerUrl ? `<div class="trailer"><h2>Watch Trailer</h2><iframe src="${trailerUrl}" allowfullscreen></iframe></div>` : "<p>Trailer not available</p>"}
          </div>
        </body>
        </html>
      `);
    })
    .catch(err => {
      console.error("Error fetching trailer:", err);
      movieDetailPage.document.write("<p>Failed to load trailer.</p>");
    });
}

// Initialize
displayMyList();
