document.addEventListener("DOMContentLoaded", () => {
  const api = "api_key=4cf786f1296045a1b3832e0027e7208d";
  const base_url = "https://api.themoviedb.org/3";
  const banner_url = "https://image.tmdb.org/t/p/original";
  const img_url = "https://image.tmdb.org/t/p/w300";

  const requests = {
    fetchTrending: `${base_url}/trending/all/week?${api}&language=en-US`,
    fetchMovieManiaOriginals: `${base_url}/discover/tv?${api}&with_networks=213`,
    fetchActionMovies: `${base_url}/discover/movie?${api}&with_genres=28`,
    fetchComedyMovies: `${base_url}/discover/movie?${api}&with_genres=35`,
    fetchHorrorMovies: `${base_url}/discover/movie?${api}&with_genres=27`,
    fetchRomanceMovies: `${base_url}/discover/movie?${api}&with_genres=10749`,
    fetchDocumentaries: `${base_url}/discover/movie?${api}&with_genres=99`,
  };

  // Utility function
  function truncate(str, n) {
    return str?.length > n ? str.substr(0, n - 1) + "..." : str;
  }

  // Create Movie Rows
  function createRow(data, titleText, containerId = "headrow") {
    const container = document.getElementById(containerId);
    if (!container) return;

    const row = document.createElement("div");
    row.className = "row";

    const title = document.createElement("h2");
    title.className = "row__title";
    title.innerText = titleText;

    const row_posters = document.createElement("div");
    row_posters.className = "row__posters";

    row.appendChild(title);
    row.appendChild(row_posters);
    container.appendChild(row);

    data.results.forEach((movie) => {
      const poster = document.createElement("img");
      poster.className = "row__posterLarge";
      poster.src = img_url + (movie.poster_path || movie.backdrop_path);
      poster.alt = movie.name || movie.title || "Movie";
      poster.addEventListener("click", () => openMovieDetailPage(movie));
      row_posters.appendChild(poster);
    });
  }

  // Search Functionality
  const searchBtn = document.getElementById("searchBtn");
  const searchInput = document.getElementById("searchInput");

  if (searchBtn && searchInput) {
    searchBtn.addEventListener("click", () => {
      const query = searchInput.value.trim();
      if (!query) return;

      fetch(`${base_url}/search/movie?${api}&query=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
          const container = document.getElementById("searchResultsContainer");
          container.innerHTML = "";
          createRow(data, `Search Results for "${query}"`, "searchResultsContainer");
        })
        .catch(err => console.error(err));
    });

    // Press Enter to search
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") searchBtn.click();
    });
  }

  // Initialize Banner & Movie Rows
  fetch(requests.fetchMovieManiaOriginals)
    .then(res => res.json())
    .then(data => {
      const setMovie = data.results[Math.floor(Math.random() * data.results.length)];
      const banner = document.getElementById("banner");
      const banner__title = document.getElementById("banner__title");
      const banner__desc = document.getElementById("banner__description");

      if (banner) banner.style.backgroundImage = `url(${banner_url}${setMovie?.backdrop_path || ""})`;
      if (banner__title) banner__title.innerText = setMovie?.name || setMovie?.title || "Unknown Title";
      if (banner__desc) banner__desc.innerText = truncate(setMovie?.overview, 150);
    }).catch(err => console.error(err));

  fetch(requests.fetchMovieManiaOriginals).then(res => res.json()).then(data => createRow(data, "MovieMania Originals"));
  fetch(requests.fetchTrending).then(res => res.json()).then(data => createRow(data, "Trending"));
  fetch(requests.fetchActionMovies).then(res => res.json()).then(data => createRow(data, "Action Movies"));
  fetch(requests.fetchComedyMovies).then(res => res.json()).then(data => createRow(data, "Comedy Movies"));
  fetch(requests.fetchHorrorMovies).then(res => res.json()).then(data => createRow(data, "Horror Movies"));
  fetch(requests.fetchRomanceMovies).then(res => res.json()).then(data => createRow(data, "Romance Movies"));
  fetch(requests.fetchDocumentaries).then(res => res.json()).then(data => createRow(data, "Documentaries")).catch(err => console.error(err));
});
