(function() {
  const mobileInput = document.getElementById("mobileSearchCity");

  if (mobileInput) {
    mobileInput.addEventListener("keyup", function (event) {
      if (event.key === "Enter") {
        var cityInputValue = mobileInput.value;
        if (cityInputValue != "") {
          // fetchWeather is globally defined in script.js
          if (typeof fetchWeather === "function") {
            fetchWeather(cityInputValue);
          }
        }
      }
    });
  }
})();