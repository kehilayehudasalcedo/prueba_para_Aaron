# REST Countries API with Color Theme Switcher
## Project Overview
This web application displays real information about countries around the world. Users can see all countries on the main page, search for any country by typing its name, filter countries by geographic region, click on a country card to open a detail view, navigate through border countries, and switch between light mode and dark mode. The project was built using semantic HTML, responsive CSS, and plain JavaScript.

### Live Demo and Repository
Live Demo URL: https://kehilayehudasalcedo.github.io/Project_M414/
GitHub Repository URL: https://github.com/kehilayehudasalcedo/Project_M414

### Features Implemented
1.	View all countries on the homepage sorted alphabetically with flag, population, region, and capital.
2.	Real-time search input to find countries by name without reloading the page.
3.	Region filter dropdown for Africa, America, Asia, Europe, and Oceania.
4.	Separate detail view showing native name, population, region, sub region, capital, top level domain, currencies, languages, and clickable border country buttons.
5.	Light and dark theme switcher that saves the user preference in localStorage.
6.	Responsive layout for mobile and desktop screens with clear hover and focus states for keyboard accessibility.
### Technologies Used
HTML5 for semantic structure and ARIA accessibility labels.
CSS3 using custom properties, Flexbox, and CSS Grid for responsive layouts.
JavaScript ES6 using Fetch API, async and await, DOM manipulation, and localStorage
### How to Run Locally
1.	Download or clone the repository files to your computer.
2.	Open the project folder in Visual Studio Code.
3.	Right click on index.html and select Open with Live Server.
## Reflexions
During my development process, I built the project step by step using three separate files: index.html for semantic structure and accessibility labels, styles.css for responsive layouts and theme colors, and script.js for interactive logic. I started by creating the main header, the search input, the region filter, and a responsive CSS Grid that adapts from four columns on desktop screens to one column on mobile phones. Next, I added the detail view, border country buttons, and a dark mode toggle saved with localStorage.
The biggest challenge I faced was connecting JavaScript to the REST Countries API. When testing with Live Server, the browser blocked the older version of the API due to CORS security rules and deprecation errors. After receiving the version five endpoint and Bearer token from my instructor, I also had to allow localhost and 127.0.0.1 in the API key settings and handle nested response data.
To solve these issues, I updated the fetchCountries function in script.js to send the required Authorization Bearer header and wrote a normalizeCountries helper function to safely read country fields without breaking when data is missing. I also included a try and catch block with an automatic backup JSON source from GitHub so the page stays functional if the main server fails.
For potential improvements, I would hide the API token using a secure backend proxy instead of placing it in client side code, add a loading spinner animation while data downloads, and allow users to sort countries by population size.



