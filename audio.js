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

  function initAudioControl() {
    var song = document.getElementById('audioplayer') || document.getElementsByTagName('audio')[0];
    var btn = document.querySelector('[data-audio-toggle]');
    if (!song || !btn) {
      return;
    }

    song.volume = 0.2;

    function syncUI() {
      var playing = !song.paused && !song.ended;
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('aria-label', playing ? 'Pausar som ambiente' : 'Reproduzir som ambiente');
      btn.classList.toggle('is-playing', playing);
    }

    var saved = parseFloat(getCookie('timePlayed'));
    if (!isNaN(saved) && saved > 0) {
      song.addEventListener(
        'loadedmetadata',
        function () {
          if (isFinite(song.duration) && saved < song.duration) {
            song.currentTime = saved;
          }
        },
        { once: true }
      );
    }

    btn.addEventListener('click', function () {
      if (song.paused) {
        var playPromise = song.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {
            syncUI();
          });
        }
      } else {
        song.pause();
      }
    });

    song.addEventListener('play', syncUI);
    song.addEventListener('pause', syncUI);
    song.addEventListener('ended', syncUI);

    window.setInterval(function () {
      if (!song.paused && isFinite(song.currentTime)) {
        setCookie('timePlayed', song.currentTime, 1);
      }
    }, 1000);

    syncUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAudioControl);
  } else {
    initAudioControl();
  }
})();