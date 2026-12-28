(function () {
  'use strict';

  function setCookie(name, value, exdays) {
    var expires = '';
    if (typeof exdays === 'number') {
      var date = new Date();
      date.setDate(date.getDate() + exdays);
      expires = '; expires=' + date.toUTCString();
    }
    document.cookie =
      encodeURIComponent(name) +
      '=' +
      encodeURIComponent(String(value)) +
      expires +
      '; path=/; SameSite=Lax';
  }

  function getCookie(name) {
    var target = encodeURIComponent(name) + '=';
    var parts = document.cookie ? document.cookie.split(';') : [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (part.indexOf(target) === 0) {
        return decodeURIComponent(part.slice(target.length));
      }
    }
    return '';
  }

  var song = document.getElementsByTagName('audio')[0];
  if (!song) {
    return;
  }

  var saved = parseFloat(getCookie('timePlayed'));
  if (!isNaN(saved) && saved > 0) {
    song.addEventListener(
      'loadedmetadata',
      function () {
        if (saved < song.duration) {
          song.currentTime = saved;
        }
      },
      { once: true }
    );
  }

  setInterval(function () {
    if (!song.paused && isFinite(song.currentTime)) {
      setCookie('timePlayed', song.currentTime, 1);
    }
  }, 1000);
})();