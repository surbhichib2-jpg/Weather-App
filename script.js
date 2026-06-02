const apiKey = "6c8ce7d6a8981e1f22657c193942032f";


// DOM ELEMENTS

const cityInput =
document.getElementById("city");

const weather =
document.getElementById("weather");

const forecast =
document.getElementById("forecast");

const loader =
document.getElementById("loader");

const historyDiv =
document.getElementById("history");

const themeBtn =
document.getElementById("themeBtn");




// LOAD HISTORY + THEME

window.onload = ()=>{

loadHistory();

createClouds();

createParticles();

if(

localStorage.getItem(
"theme"
)==="dark"

){

document.body.classList.add(
"dark-mode"
);

themeBtn.innerHTML=
"☀ Light Mode";

}

};




// ENTER KEY SEARCH

cityInput.addEventListener(

"keypress",

function(e){

if(e.key==="Enter"){

getWeather();

}

}

);




// THEME TOGGLE

themeBtn.addEventListener(

"click",

()=>{

document.body.classList.toggle(
"dark-mode"
);

const dark =

document.body.classList.contains(
"dark-mode"
);

localStorage.setItem(

"theme",

dark
?
"dark"
:
"light"

);

themeBtn.innerHTML =

dark

?

"☀ Light Mode"

:

"🌙 Dark Mode";

}

);




// LOADER FUNCTIONS

function showLoader(){

loader.style.display=
"block";

}

function hideLoader(){

loader.style.display=
"none";

}




// SEARCH WEATHER

async function getWeather(){

const cityName =
cityInput.value.trim();

if(cityName===""){

alert(
"Please enter city name"
);

return;

}

showLoader();

try{

const response =
await fetch(

`https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${apiKey}`

);

const data =
await response.json();

hideLoader();

if(data.cod != 200){

weather.innerHTML =
"<h2>City Not Found</h2>";

forecast.innerHTML="";

return;

}

displayWeather(data);

getAQI(

data.coord.lat,

data.coord.lon

);

getAQI(

lat,

lon

);

changeBackground(
data.weather[0].main
);

saveHistory(
cityName
);

getForecast(
cityName
);

}

catch(error){

hideLoader();

console.log(error);

}

}




// CURRENT LOCATION

function getLocation(){

if(!navigator.geolocation){

alert(
"Geolocation not supported"
);

return;

}

navigator.geolocation.getCurrentPosition(

(position)=>{

const lat =
position.coords.latitude;

const lon =
position.coords.longitude;

getWeatherByCoords(
lat,
lon
);

}

);

}




// WEATHER USING COORDINATES

async function getWeatherByCoords(
lat,
lon
){

showLoader();

try{

const response =
await fetch(

`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`

);

const data =
await response.json();


// REVERSE LOCATION

const locationResponse =
await fetch(

`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`

);

const locationData =
await locationResponse.json();


if(
locationData.length>0
){

data.customLocation =

locationData[0].name;

}

hideLoader();

displayWeather(
data
);

getAQI(
lat,
lon
);

changeBackground(
data.weather[0].main
);

getForecast(
data.name
);

}

catch(error){

hideLoader();

console.log(
error
);

}

}




// DISPLAY WEATHER

function displayWeather(data){

const icon =

`https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

weather.innerHTML =

`

<img src="${icon}">

<h2>

${

data.customLocation

?

data.customLocation

:

data.name

},

${data.sys.country}

</h2>

<h1>

${Math.round(
data.main.temp
)}°C

</h1>

<h3>

${data.weather[0].description}

</h3>

<p>

🌡 Feels Like:

${Math.round(
data.main.feels_like
)}°C

</p>

<p>

💧 Humidity:

${data.main.humidity}%

</p>

<p>

🌬 Wind:

${data.wind.speed}

km/h

</p>

<p>

👀 Visibility:

${data.visibility/1000}

km

</p>

`;

}




// FORECAST

async function getForecast(city){

try{

const response =
await fetch(

`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`

);

const data =
await response.json();

displayForecast(
data
);
displayHourly(data);

}

catch(error){

console.log(error);

}

}

async function getAQI(lat,lon){

try{

const response=
await fetch(

`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`

);

const data=
await response.json();

displayAQI(data);

}

catch(error){

console.log(error);

}

}




function displayForecast(data){

let html="";

const days =

data.list.filter(

item=>

item.dt_txt.includes(
"12:00:00"
)

);

days.slice(0,5)

.forEach(day=>{

const weekday =

new Date(
day.dt_txt
)

.toLocaleDateString(
"en-US",
{
weekday:"short"
}
);

const icon=

`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

html +=

`

<div class="forecast-card">

<h4>

${weekday}

</h4>

<img src="${icon}">

<p>

${Math.round(
day.main.temp
)}°C

</p>

</div>

`;

});

forecast.innerHTML=
html;

}

function displayHourly(data){

let html="";

data.list
.slice(0,8)

.forEach(hour=>{

const time=

new Date(
hour.dt_txt
)

.toLocaleTimeString(
[],
{
hour:"numeric"
}
);

const icon=

`https://openweathermap.org/img/wn/${hour.weather[0].icon}@2x.png`;

html+=`

<div class="hour-card">

<p>

${time}

</p>

<img src="${icon}">

<p>

${Math.round(
hour.main.temp
)}°C

</p>

</div>

`;

});

document
.getElementById(
"hourlyForecast"
)

.innerHTML=html;

}

function displayAQI(data){

const aqi=

data.list[0].main.aqi;

const status=[

"",
"Good 🟢",
"Fair 🟡",
"Moderate 🟠",
"Poor 🔴",
"Very Poor ⚫"

];

document
.getElementById(
"aqiCard"
)

.innerHTML=

`

<h3>

Air Quality

</h3>

<h2>

AQI:

${aqi}

</h2>

<p>

${status[aqi]}

</p>

`;

}



// BACKGROUND CHANGE

function changeBackground(
weatherType
){

document.body.className="";

effects.innerHTML="";

weatherType=
weatherType.toLowerCase();

createParticles();

if(
weatherType.includes(
"clear"
)
){

document.body.classList.add(
"sunny"
);

createClouds();

}



else if(
weatherType.includes(
"cloud"
)
){

document.body.classList.add(
"cloudy"
);

createClouds();

createClouds();

}



else if(
weatherType.includes(
"rain"
)
){

document.body.classList.add(
"rainy"
);

createRain();

createClouds();

}



else if(
weatherType.includes(
"thunder"
)
){

document.body.classList.add(
"thunder"
);

createRain();

createClouds();

document.body.classList.add(
"flash"
);

}



else{

document.body.classList.add(
"night"
);

}

}




// SEARCH HISTORY

function saveHistory(city){

let history =

JSON.parse(

localStorage.getItem(
"history"
)

)||[];

history.unshift(
city
);

history=
[...new Set(history)]
.slice(0,5);

localStorage.setItem(

"history",

JSON.stringify(
history
)

);

loadHistory();

}



function loadHistory(){

const history =

JSON.parse(

localStorage.getItem(
"history"
)

)||[];

historyDiv.innerHTML =

history.map(

city =>

`

<button onclick="

cityInput.value='${city}';

getWeather();

">

${city}

</button>

`

).join("");

}const effects =

document.getElementById(
"effects"
);



function createRain(){

effects.innerHTML="";

for(

let i=0;

i<180;

i++

){

const drop=

document.createElement(
"div"
);

drop.className=
"rain-drop";

drop.style.left=

Math.random()*100

+"vw";

drop.style.animationDuration=

Math.random()*1+0.5

+"s";

effects.appendChild(
drop
);

}

}



function createClouds(){

effects.innerHTML="";

for(

let i=0;

i<6;

i++

){

const cloud=

document.createElement(
"div"
);

cloud.className=
"cloud";

cloud.innerHTML="☁";

cloud.style.top=

Math.random()*50

+"vh";

cloud.style.animationDuration=

15+

Math.random()*10

+"s";

effects.appendChild(
cloud
);

}

}

const cloudLayer1 =
document.getElementById(
"cloudLayer1"
);

const cloudLayer2 =
document.getElementById(
"cloudLayer2"
);

const particles =
document.getElementById(
"particles"
);



function createClouds(){

cloudLayer1.innerHTML="";
cloudLayer2.innerHTML="";

for(let i=0;i<8;i++){

const cloud =
document.createElement(
"div"
);

cloud.className=
"cloud";

cloud.style.width=

100+
Math.random()*200

+"px";

cloud.style.height=

60+
Math.random()*80

+"px";

cloud.style.top=

Math.random()*70

+"vh";

cloud.style.left=

Math.random()*100

+"vw";

cloud.style.animationDuration=

25+
Math.random()*20

+"s";

cloudLayer1.appendChild(
cloud
);

}



for(let i=0;i<6;i++){

const cloud =
document.createElement(
"div"
);

cloud.className=
"cloud";

cloud.style.width=

150+
Math.random()*220

+"px";

cloud.style.height=

80+
Math.random()*90

+"px";

cloud.style.top=

Math.random()*70

+"vh";

cloud.style.left=

Math.random()*100

+"vw";

cloud.style.opacity=.25;

cloud.style.animationDuration=

40+
Math.random()*25

+"s";

cloudLayer2.appendChild(
cloud
);

}

}



function createParticles(){

particles.innerHTML="";

for(let i=0;i<40;i++){

const p =
document.createElement(
"div"
);

p.className=
"particle";

p.style.left=

Math.random()*100

+"vw";

p.style.animationDuration=

4+
Math.random()*8

+"s";

p.style.animationDelay=

Math.random()*5

+"s";

particles.appendChild(
p);

}

}